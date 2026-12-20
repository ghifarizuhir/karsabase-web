// Small, dependency-free Markdown helpers for the interactive product preview.
// Supports the subset used by karsabase notes/frontmatter in the demo files.

export interface FrontmatterResult {
  props: Record<string, string | string[]>;
  body: string;
  /** 0-based index of the first body line inside the original source. */
  lineOffset: number;
}

function unquote(raw: string): string {
  const t = raw.trim();
  if (t.length >= 2 && t.startsWith('"') && t.endsWith('"')) {
    return t.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  }
  if (t.length >= 2 && t.startsWith("'") && t.endsWith("'")) {
    return t.slice(1, -1).replace(/''/g, "'");
  }
  return t;
}

function parseFrontmatterValue(raw: string): string | string[] {
  const t = raw.trim();
  if (t.startsWith("[") && t.endsWith("]")) {
    try {
      const parsed: unknown = JSON.parse(t);
      if (Array.isArray(parsed)) return parsed.map((v) => String(v));
    } catch {
      // Fall through to a lenient comma split for hand-written lists.
    }
    const inner = t.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(",").map((part) => unquote(part));
  }
  return unquote(t);
}

export function splitFrontmatter(source: string): FrontmatterResult {
  const lines = source.split(/\r?\n/);
  if (lines.length < 3 || lines[0].trim() !== "---") {
    return { props: {}, body: source, lineOffset: 0 };
  }
  let close = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === "---") {
      close = i;
      break;
    }
  }
  if (close === -1) {
    return { props: {}, body: source, lineOffset: 0 };
  }

  const props: Record<string, string | string[]> = {};
  for (let i = 1; i < close; i++) {
    const match = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(lines[i]);
    if (!match) continue;
    props[match[1]] = parseFrontmatterValue(match[2]);
  }

  return {
    props,
    body: lines.slice(close + 1).join("\n"),
    lineOffset: close + 1,
  };
}

export function propString(
  props: Record<string, string | string[]>,
  key: string
): string {
  const value = props[key];
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export interface MdBlock {
  type: "heading" | "paragraph" | "bullet" | "numbered" | "todo" | "quote" | "code";
  text: string;
  /** 0-based line index inside the full Markdown source (frontmatter included). */
  line: number;
  level?: number;
  checked?: boolean;
  order?: number;
}

export function parseMarkdownLite(source: string): MdBlock[] {
  const lines = source.split(/\r?\n/);
  const { lineOffset } = splitFrontmatter(source);
  const blocks: MdBlock[] = [];
  let i = lineOffset;
  let inCode = false;
  let codeLines: string[] = [];
  let codeStart = 0;
  let numberedOrder = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const t = raw.trim();

    if (inCode) {
      if (t.startsWith("```")) {
        blocks.push({ type: "code", text: codeLines.join("\n"), line: codeStart });
        inCode = false;
        codeLines = [];
      } else {
        codeLines.push(raw);
      }
      i++;
      continue;
    }

    if (!t) {
      numberedOrder = 0;
      i++;
      continue;
    }

    if (t.startsWith("```")) {
      inCode = true;
      codeStart = i;
      codeLines = [];
      numberedOrder = 0;
      i++;
      continue;
    }

    const heading = /^(#{1,3})\s+(.*)$/.exec(t);
    if (heading) {
      blocks.push({
        type: "heading",
        level: heading[1].length,
        text: heading[2].trim(),
        line: i,
      });
      numberedOrder = 0;
      i++;
      continue;
    }

    const todo = /^[-*]\s+\[([ xX])\]\s+(.*)$/.exec(t);
    if (todo) {
      blocks.push({
        type: "todo",
        checked: todo[1].toLowerCase() === "x",
        text: todo[2],
        line: i,
      });
      numberedOrder = 0;
      i++;
      continue;
    }

    if (/^[-*]\s+/.test(t)) {
      blocks.push({
        type: "bullet",
        text: t.replace(/^[-*]\s+/, ""),
        line: i,
      });
      numberedOrder = 0;
      i++;
      continue;
    }

    const numbered = /^\d+[.)]\s+(.*)$/.exec(t);
    if (numbered) {
      numberedOrder += 1;
      blocks.push({
        type: "numbered",
        text: numbered[1],
        line: i,
        order: numberedOrder,
      });
      i++;
      continue;
    }

    if (t.startsWith("> ") || t === ">") {
      blocks.push({
        type: "quote",
        text: t.slice(2).trim(),
        line: i,
      });
      numberedOrder = 0;
      i++;
      continue;
    }

    let paragraph = t;
    const start = i;
    i++;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        /^#{1,3}\s/.test(next) ||
        /^[-*]\s/.test(next) ||
        /^\d+[.)]\s/.test(next) ||
        /^>\s?/.test(next) ||
        next.startsWith("```")
      ) {
        break;
      }
      paragraph += " " + next;
      i++;
    }
    blocks.push({ type: "paragraph", text: paragraph, line: start });
    numberedOrder = 0;
  }

  if (inCode) {
    blocks.push({ type: "code", text: codeLines.join("\n"), line: codeStart });
  }

  return blocks;
}

export interface InlineToken {
  kind: "text" | "code" | "bold" | "italic";
  text: string;
}

export function parseInlineLite(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: "text", text: text.slice(lastIndex, match.index) });
    }
    const part = match[0];
    if (part.startsWith("`")) {
      tokens.push({ kind: "code", text: part.slice(1, -1) });
    } else if (part.startsWith("**")) {
      tokens.push({ kind: "bold", text: part.slice(2, -2) });
    } else {
      tokens.push({ kind: "italic", text: part.slice(1, -1) });
    }
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) {
    tokens.push({ kind: "text", text: text.slice(lastIndex) });
  }
  return tokens;
}

/** Flips `- [ ]` ↔ `- [x]` on the given 0-based source line. */
export function toggleTodoLine(source: string, lineIndex: number): string {
  const lines = source.split(/\r?\n/);
  const line = lines[lineIndex];
  if (line === undefined) return source;
  lines[lineIndex] = line.replace(
    /^(\s*[-*]\s+\[)([ xX])(\])/,
    (_m, start: string, mark: string, end: string) =>
      `${start}${mark.toLowerCase() === "x" ? " " : "x"}${end}`
  );
  return lines.join("\n");
}
