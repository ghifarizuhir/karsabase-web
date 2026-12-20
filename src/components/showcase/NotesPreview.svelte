<script lang="ts">
  import ShowcaseShell, { type ShellRow } from "./ShowcaseShell.svelte";
  import MermaidDemo from "./MermaidDemo.svelte";
  import ScIcon from "./ScIcon.svelte";

  interface Props {
    onNavigate?: (tab: "collections" | "notes" | "board" | "sync") => void;
  }

  let { onNavigate }: Props = $props();

  const MERMAID_SOURCE = `flowchart LR
    Idea["Idea"] --> Note["Note / Page"]
    Note --> Task["Task"]
    Note --> Board["Canvas Board"]
    Task --> Done["Done"]`;

  let source = $state(MERMAID_SOURCE);
  let diagramTitle = $state("Workflow");
  let checks = $state([true, true, true, false]);

  const checklist = [
    "Headings, checklists, tables, and callouts",
    "Slash commands and @ mentions",
    "Live Mermaid diagrams in Code, Split, or Preview",
    "Exports cleanly to Markdown files",
  ];

  const rows: ShellRow[] = $derived([
    { id: "boards", label: "Canvas Boards & Linked…", kind: "doc" },
    { id: "editor", label: "Editor & Rich Blocks", kind: "doc", active: true },
    { id: "objects", label: "Objects, Tasks & Views", kind: "doc" },
    { id: "ai", label: "Shortcuts & AI / MCP Int…", kind: "doc" },
    { id: "welcome", label: "Welcome to karsabase", kind: "globe" },
  ]);

  function handleRowSelect(id: string) {
    if (id === "objects") onNavigate?.("collections");
    else if (id === "boards") onNavigate?.("board");
  }
</script>

<ShowcaseShell
  tabLabel="Editor & Rich Blocks"
  tabIcon="file-text"
  tabColor="#60a5fa"
  spaceName="Personal Space"
  folderLabel="Getting Started"
  folderCount={4}
  {rows}
  onRowSelect={handleRowSelect}
>
  <div class="doc-scroll">
    <div class="doc-tools" aria-hidden="true">
      <span class="tool-dot"><ScIcon name="info" size={15} /></span>
      <span class="tool-dot"><ScIcon name="more" size={15} /></span>
    </div>

    <div class="outline" aria-hidden="true">
      <span class="tick"></span>
      <span class="tick active"></span>
      <span class="tick"></span>
    </div>

    <article class="doc">
      <div class="doc-emoji" aria-hidden="true">✍️</div>
      <h1 class="doc-title">Editor &amp; Rich Blocks</h1>
      <div class="doc-meta">
        <span>Page</span>
        <span class="meta-dot" aria-hidden="true">·</span>
        <span class="meta-muted">Properties</span>
      </div>

      <p class="doc-lede">
        karsabase uses a block-based editor that feels like plain text and exports cleanly to Markdown.
        Type <code>/</code> on any empty line to insert a block, or <code>@</code> to mention another object.
      </p>

      <h2 class="doc-h2">Live Mermaid diagrams</h2>

      <MermaidDemo bind:source bind:title={diagramTitle} />

      <p class="doc-hint">
        Edit the diagram source in <strong>Code</strong> or <strong>Split</strong> mode — the preview
        re-renders as you type, exactly like the desktop editor.
      </p>

      <h2 class="doc-h2">Formatting &amp; structure</h2>
      <ul class="doc-checks">
        {#each checklist as item, i (item)}
          <li>
            <button
              type="button"
              class={{ "doc-check": true, done: checks[i] }}
              role="checkbox"
              aria-checked={checks[i]}
              aria-label={item}
              onclick={() => (checks[i] = !checks[i])}
            >
              {#if checks[i]}
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7" /></svg>
              {/if}
            </button>
            <span class={{ done: checks[i] }}>{item}</span>
          </li>
        {/each}
      </ul>
    </article>
  </div>
</ShowcaseShell>

<style>
  .doc-scroll {
    position: relative;
    flex: 1;
    overflow: hidden;
    background: var(--sc-pane);
  }

  .doc-tools {
    position: absolute;
    top: 10px;
    right: 14px;
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--sc-icon);
  }

  .tool-dot {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
  }

  .outline {
    position: absolute;
    top: 46%;
    right: 7px;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 5px;
    pointer-events: none;
  }

  .tick {
    width: 9px;
    height: 2px;
    border-radius: 2px;
    background: var(--sc-border-strong);
  }

  .tick.active {
    width: 12px;
    background: var(--sc-text);
  }

  .doc {
    max-width: 760px;
    margin: 0 auto;
    padding: 26px 36px 34px;
    user-select: text;
  }

  .doc-emoji {
    font-size: 38px;
    line-height: 1;
    margin-bottom: 12px;
    user-select: none;
  }

  .doc-title {
    margin: 0 0 6px;
    font-size: clamp(26px, 4.2cqw, 34px);
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.12;
    color: var(--sc-text);
  }

  .doc-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 18px;
    font-size: 12px;
    color: var(--sc-muted);
  }

  .meta-dot {
    opacity: 0.6;
  }

  .meta-muted {
    opacity: 0.78;
  }

  .doc-lede {
    margin: 0 0 22px;
    font-size: 14.5px;
    line-height: 1.6;
    color: var(--sc-text-soft);
  }

  .doc-lede code {
    font-family: var(--font-mono);
    font-size: 0.88em;
    padding: 1px 5px;
    border-radius: 4px;
    background: var(--sc-sidebar);
    border: 1px solid var(--sc-border);
    color: var(--sc-text);
  }

  .doc-h2 {
    margin: 0 0 10px;
    font-size: 17px;
    font-weight: 650;
    letter-spacing: -0.015em;
    color: var(--sc-text);
  }

  .doc-hint {
    margin: 10px 0 22px;
    font-size: 12px;
    line-height: 1.55;
    color: var(--sc-muted);
  }

  .doc-hint strong {
    color: var(--sc-text-soft);
    font-weight: 600;
  }

  .doc-checks {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .doc-checks li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13.5px;
    color: var(--sc-text-soft);
  }

  .doc-check {
    width: 17px;
    height: 17px;
    padding: 0;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1.5px solid var(--sc-border-strong);
    border-radius: 4px;
    background: transparent;
    color: #ffffff;
    cursor: pointer;
    transition: background 120ms ease, border-color 120ms ease;
  }

  .doc-check:hover {
    border-color: var(--sc-text-soft);
  }

  .doc-check.done {
    background: #6d28d9;
    border-color: #6d28d9;
  }

  :global([data-theme="dark"]) .doc-check.done {
    background: #a78bfa;
    border-color: #a78bfa;
    color: #141715;
  }

  .doc-check svg {
    width: 11px;
    height: 11px;
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .doc-check:focus-visible {
    outline: 2px solid #6d28d9;
    outline-offset: 2px;
  }

  .doc-checks span.done {
    color: var(--sc-muted);
    text-decoration: line-through;
    text-decoration-color: var(--sc-border-strong);
  }

  @container sc-shell (max-width: 880px) {
    .doc {
      padding: 22px 22px 30px;
    }
  }

  @container sc-shell (max-width: 520px) {
    .doc {
      padding: 18px 14px 26px;
    }

    .outline {
      display: none;
    }

    .doc-emoji {
      font-size: 30px;
      margin-bottom: 8px;
    }

    .doc-lede {
      font-size: 13.5px;
    }

    .doc-tools {
      top: 6px;
      right: 8px;
    }
  }
</style>
