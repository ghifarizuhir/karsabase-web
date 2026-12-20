// Renders Mermaid source to sanitized SVG strings using the real Mermaid library.
// Mirrors the rendering approach used by the karsabase desktop app (strict security,
// DOMPurify pass, pure-SVG text labels so diagrams stay crisp and self-contained).

const TOKYO_NIGHT = {
  bg: "#141620",
  surface: "#1f2335",
  surfaceAlt: "#262b40",
  clusterBg: "#181b28",
  fg: "#c8d3f5",
  muted: "#7b86ad",
  border: "#414c70",
  accent: "#7aa2f7",
  accent2: "#bb9af7",
  accent3: "#9ece6a",
  accent4: "#ff9e64",
  accent5: "#2ac3de",
  accent6: "#f7768e",
  line: "#6f80b3",
  noteBg: "#282230",
  noteBorder: "#e0af68",
} as const;

export const MERMAID_CANVAS_BG = TOKYO_NIGHT.bg;

export interface MermaidRenderResult {
  svg: string;
  width: number;
  height: number;
  diagramType: string;
}

const DIAGRAM_LABELS: Array<[RegExp, string]> = [
  [/^(?:flowchart|graph)\b/i, "Flowchart"],
  [/^sequenceDiagram\b/i, "Sequence"],
  [/^classDiagram\b/i, "Class"],
  [/^stateDiagram(?:-v2)?\b/i, "State"],
  [/^erDiagram\b/i, "ER"],
  [/^gantt\b/i, "Gantt"],
  [/^pie\b/i, "Pie"],
  [/^gitGraph\b/i, "Git Graph"],
  [/^mindmap\b/i, "Mindmap"],
  [/^timeline\b/i, "Timeline"],
  [/^journey\b/i, "Journey"],
  [/^quadrantChart\b/i, "Quadrant"],
  [/^kanban\b/i, "Kanban"],
  [/^architecture(?:-beta)?\b/i, "Architecture"],
  [/^block(?:-beta)?\b/i, "Block"],
  [/^sankey(?:-beta)?\b/i, "Sankey"],
  [/^xychart(?:-beta)?\b/i, "XY Chart"],
  [/^packet(?:-beta)?\b/i, "Packet"],
  [/^requirementDiagram\b/i, "Requirement"],
  [/^C4(?:Context|Container|Component|Dynamic|Deployment)\b/i, "C4"],
  [/^radar(?:-beta)?\b/i, "Radar"],
  [/^treemap(?:-beta)?\b/i, "Treemap"],
];

export function detectDiagramType(source: string): string {
  const lines = source.split(/\r?\n/);
  let i = 0;
  while (i < lines.length && lines[i].trim() === "") i++;

  // Skip optional YAML frontmatter.
  if (i < lines.length && lines[i].trim() === "---") {
    i++;
    while (i < lines.length && lines[i].trim() !== "---") i++;
    if (i < lines.length) i++;
  }

  // Skip comments and %%{init:...}%% directives.
  while (i < lines.length) {
    const t = lines[i].trim();
    if (!t || t.startsWith("%%")) {
      i++;
      continue;
    }
    break;
  }

  const head = lines[i]?.trim() ?? "";
  for (const [pattern, label] of DIAGRAM_LABELS) {
    if (pattern.test(head)) return label;
  }
  return "Diagram";
}

function buildThemeVariables(): Record<string, string | boolean> {
  const p = TOKYO_NIGHT;
  return {
    darkMode: true,
    background: p.bg,
    fontFamily: '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
    fontSize: "14px",
    primaryColor: p.surface,
    primaryTextColor: p.fg,
    primaryBorderColor: p.accent,
    secondaryColor: p.surfaceAlt,
    secondaryTextColor: p.fg,
    secondaryBorderColor: p.accent2,
    tertiaryColor: p.clusterBg,
    tertiaryTextColor: p.fg,
    tertiaryBorderColor: p.border,
    mainBkg: p.surface,
    nodeBkg: p.surface,
    nodeBorder: p.accent,
    nodeTextColor: p.fg,
    clusterBkg: p.clusterBg,
    clusterBorder: p.border,
    titleColor: p.fg,
    lineColor: p.line,
    textColor: p.fg,
    edgeLabelBackground: p.bg,
    actorBkg: p.surface,
    actorBorder: p.accent,
    actorTextColor: p.fg,
    actorLineColor: p.border,
    signalColor: p.line,
    signalTextColor: p.fg,
    labelBoxBkgColor: p.surfaceAlt,
    labelBoxBorderColor: p.border,
    labelTextColor: p.fg,
    loopTextColor: p.fg,
    noteBkgColor: p.noteBg,
    noteBorderColor: p.noteBorder,
    noteTextColor: p.fg,
    activationBkgColor: p.surfaceAlt,
    activationBorderColor: p.accent2,
    sequenceNumberColor: p.bg,
    labelColor: p.fg,
    altBackground: p.surfaceAlt,
    classText: p.fg,
    relationLabelColor: p.fg,
    relationLabelBackground: p.bg,
    attributeBackgroundColorOdd: p.surface,
    attributeBackgroundColorEven: p.clusterBg,
    pie1: p.accent,
    pie2: p.accent2,
    pie3: p.accent3,
    pie4: p.accent4,
    pie5: p.accent5,
    pie6: p.accent6,
    git0: p.accent,
    git1: p.accent2,
    git2: p.accent3,
    git3: p.accent4,
  };
}

type MermaidApi = typeof import("mermaid").default;
type PurifyApi = typeof import("dompurify").default;

let depsPromise: Promise<{ mermaid: MermaidApi; purify: PurifyApi }> | null = null;
let renderQueue: Promise<unknown> = Promise.resolve();
let renderSeq = 0;

function loadDeps() {
  if (!depsPromise) {
    depsPromise = Promise.all([import("mermaid"), import("dompurify")]).then(
      ([mermaidModule, purifyModule]) => ({
        mermaid: mermaidModule.default,
        purify: purifyModule.default,
      })
    );
  }
  return depsPromise;
}

function measureSvg(svgEl: SVGSVGElement): { width: number; height: number } {
  let width = 0;
  let height = 0;
  const viewBox = svgEl.getAttribute("viewBox");
  if (viewBox) {
    const parts = viewBox
      .trim()
      .split(/[\s,]+/)
      .map((n) => Number.parseFloat(n));
    if (parts.length === 4 && parts.every((n) => Number.isFinite(n))) {
      width = Math.max(1, Math.ceil(parts[2]));
      height = Math.max(1, Math.ceil(parts[3]));
    }
  }
  if (!width || !height) {
    const attrW = Number.parseFloat(svgEl.getAttribute("width") ?? "");
    const attrH = Number.parseFloat(svgEl.getAttribute("height") ?? "");
    if (Number.isFinite(attrW) && attrW > 0) width = Math.ceil(attrW);
    if (Number.isFinite(attrH) && attrH > 0) height = Math.ceil(attrH);
  }
  return { width: width || 640, height: height || 360 };
}

function cleanError(error: unknown): string {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "Failed to parse Mermaid diagram.";
  const firstLine = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);
  if (!firstLine) return "Invalid Mermaid syntax.";
  return firstLine.length > 160 ? `${firstLine.slice(0, 157)}...` : firstLine;
}

export function renderMermaid(source: string): Promise<MermaidRenderResult> {
  const trimmed = source.trim();
  const diagramType = detectDiagramType(trimmed);

  const job = async (): Promise<MermaidRenderResult> => {
    const { mermaid, purify } = await loadDeps();

    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      suppressErrorRendering: true,
      theme: "base",
      themeVariables: buildThemeVariables(),
      fontFamily: '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
      output: { cssVariables: false },
      flowchart: { useMaxWidth: false, curve: "rounded", htmlLabels: false },
      sequence: { useMaxWidth: false },
      state: { useMaxWidth: false },
      er: { useMaxWidth: false },
      gantt: { useMaxWidth: false },
      gitGraph: { useMaxWidth: false },
    } as Parameters<MermaidApi["initialize"]>[0]);

    const renderId = `ks-web-mmd-${++renderSeq}`;
    let rawSvg: string;
    try {
      const rendered = await mermaid.render(renderId, trimmed);
      rawSvg = rendered.svg;
    } catch (error) {
      throw new Error(cleanError(error));
    } finally {
      document.getElementById(`d${renderId}`)?.remove();
    }

    const sanitized = purify.sanitize(rawSvg, {
      USE_PROFILES: { svg: true, svgFilters: true },
      FORBID_TAGS: ["foreignObject", "script", "iframe", "object", "embed"],
    });

    const parser = new DOMParser();
    const doc = parser.parseFromString(sanitized, "image/svg+xml");
    const svgEl = doc.documentElement;
    if (!svgEl || svgEl.nodeName.toLowerCase() !== "svg") {
      throw new Error("Mermaid returned an unexpected SVG document.");
    }

    if (!svgEl.getAttribute("xmlns")) {
      svgEl.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    }
    const { width, height } = measureSvg(svgEl as unknown as SVGSVGElement);
    svgEl.setAttribute("width", String(width));
    svgEl.setAttribute("height", String(height));
    svgEl.removeAttribute("style");

    return {
      svg: new XMLSerializer().serializeToString(svgEl),
      width,
      height,
      diagramType,
    };
  };

  const resultPromise = renderQueue.then(job, job);
  renderQueue = resultPromise.then(
    () => undefined,
    () => undefined
  );
  return resultPromise;
}
