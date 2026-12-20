<script lang="ts">
  import BrandMark from "./BrandMark.svelte";

  const docs = [
    "Canvas Boards & Linked...",
    "Editor & Rich Blocks",
    "Objects, Tasks & Views",
    "Shortcuts & AI / MCP In...",
  ];

  const checklist = [
    "Open the Getting Started folder in the sidebar to explore each feature guide.",
    "Type / inside any editor line to open the slash command menu.",
    "Press Ctrl+K to jump between docs, commands, and actions.",
    "Archive or delete these starter docs whenever you are ready to build your own space.",
  ];

  let checked = $state<boolean[]>(checklist.map(() => false));
</script>

<div class="app-window" role="group" aria-label="karsabase desktop app preview">
  <header class="topbar">
    <div class="tb-left">
      <span class="app-logo" aria-hidden="true">
        <BrandMark size={20} showWordmark={false} />
      </span>
      <svg class="tb-icon tb-caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      <svg class="tb-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></svg>
      <svg class="tb-icon dim" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
      <svg class="tb-icon dim" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
      <svg class="tb-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
      <svg class="tb-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" /></svg>
    </div>

    <div class="tab">
      <span class="tab-globe" aria-hidden="true">🌍</span>
      <span class="tab-title">Welcome to karsabase</span>
    </div>

    <svg class="tb-icon tab-plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>

    <div class="tb-controls" aria-hidden="true">
      <svg class="tb-icon" viewBox="0 0 24 24"><path d="M5 12h14" /></svg>
      <svg class="tb-icon" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1.5" /></svg>
      <svg class="tb-icon" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg>
    </div>
  </header>

  <div class="window-body">
    <aside class="sidebar">
      <div class="space-title">Personal Space</div>

      <div class="side-tools" aria-hidden="true">
        <svg class="side-icon" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M12 8v8M8 12h8" /></svg>
        <svg class="side-icon" viewBox="0 0 24 24"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></svg>
        <svg class="side-icon" viewBox="0 0 24 24"><path d="m12 2 10 5-10 5L2 7l10-5Z" /><path d="m2 12 10 5 10-5M2 17l10 5 10-5" /></svg>
        <svg class="side-icon" viewBox="0 0 24 24"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3Z" /></svg>
        <svg class="side-icon" viewBox="0 0 24 24"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /></svg>
      </div>

      <div class="folder-row">
        <svg class="side-icon caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        <svg class="folder-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 7a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" fill="#f2b53d" />
        </svg>
        <span class="folder-name">Getting Started</span>
        <span class="folder-count">4</span>
      </div>

      <ul class="doc-list">
        {#each docs as doc (doc)}
          <li class="doc-row">
            <svg class="doc-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 2h7.5L18 6.5V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="#5b9cf6" />
              <path d="M13.5 2v4.5H18" fill="#2f6fd6" />
            </svg>
            <span class="doc-label">{doc}</span>
          </li>
        {/each}
        <li class="doc-row active">
          <span class="row-globe" aria-hidden="true">🌍</span>
          <span class="doc-label">Welcome to karsabase</span>
          <span class="row-dots" aria-hidden="true">···</span>
        </li>
      </ul>
    </aside>

    <div class="pane">
      <div class="pane-tools" aria-hidden="true">
        <svg class="pane-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
        <svg class="pane-icon" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none" /></svg>
      </div>

      <article class="doc-content">
        <div class="globe" aria-hidden="true">🌍</div>
        <h1>Welcome to karsabase</h1>
        <div class="meta">Page <span aria-hidden="true">·</span> Properties</div>

        <p class="lede">
          Local-first object workspace built with Tauri, Svelte 5, and SQLite. Everything stays on your computer — fast, private, and offline-ready.
        </p>

        <h2>What's inside the Getting Started folder</h2>
        <ul class="bullets">
          <li>Editor &amp; Rich Blocks — headings, checklists, tables, syntax-highlighted code, and live Mermaid diagrams.</li>
          <li>Objects, Tasks &amp; Views — organize Pages, Notes, Tasks, Bookmarks, and Boards with Table, Kanban, List, and Gallery views.</li>
          <li>Canvas Boards &amp; Linked Folders — sketch freely on infinite boards or sync directly with local Markdown folders.</li>
          <li>Shortcuts &amp; AI / MCP Integration — move quickly with keyboard shortcuts and connect AI agents safely via MCP or Local API.</li>
        </ul>

        <hr />

        <h3>Quick start checklist</h3>
        <ul class="checklist">
          {#each checklist as item, i (item)}
            <li>
              <button
                type="button"
                class={{ check: true, done: checked[i] }}
                onclick={() => (checked[i] = !checked[i])}
                aria-pressed={checked[i]}
                aria-label="Toggle checklist item: {item}"
              >
                {#if checked[i]}
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7" /></svg>
                {/if}
              </button>
              <span class={{ done: checked[i] }}>{item}</span>
            </li>
          {/each}
        </ul>
      </article>

      <div class="scrollbar" aria-hidden="true"></div>
    </div>
  </div>
</div>

<style>
  .app-window {
    --aw-bg: #eff0ee;
    --aw-sidebar: #f3f4f2;
    --aw-pane: #ffffff;
    --aw-border: rgba(15, 20, 16, 0.08);
    --aw-border-strong: rgba(15, 20, 16, 0.18);
    --aw-text: #17191b;
    --aw-text-soft: #343a3f;
    --aw-muted: #70777d;
    --aw-icon: #464c52;
    --aw-selected: #e4e7e5;
    --aw-tab: #e4e6e4;
    --aw-accent: #6d28d9;
    --aw-check: #b9c0be;
    --aw-scroll: rgba(15, 20, 16, 0.16);

    container-type: inline-size;
    width: 100%;
    background: var(--aw-bg);
    color: var(--aw-text);
    font-family: var(--font-sans);
    line-height: 1.5;
    text-align: left;
    user-select: none;
    overflow: hidden;
  }

  :global([data-theme="dark"]) .app-window {
    --aw-bg: #171a18;
    --aw-sidebar: #141715;
    --aw-pane: #101311;
    --aw-border: rgba(255, 255, 255, 0.08);
    --aw-border-strong: rgba(255, 255, 255, 0.22);
    --aw-text: #f1f4f2;
    --aw-text-soft: #c3cac5;
    --aw-muted: #88918b;
    --aw-icon: #a3aba6;
    --aw-selected: #222724;
    --aw-tab: #222624;
    --aw-accent: #a78bfa;
    --aw-check: #5e6761;
    --aw-scroll: rgba(255, 255, 255, 0.2);
  }

  /* ---------- Top bar ---------- */
  .topbar {
    height: 4.2cqw;
    display: flex;
    align-items: center;
    gap: 0.55cqw;
    padding: 0 1.25cqw 0 1.35cqw;
    background: var(--aw-bg);
  }

  .tb-left {
    display: flex;
    align-items: center;
    gap: 0.85cqw;
    color: var(--aw-icon);
    flex-shrink: 0;
  }

  .app-logo {
    display: inline-flex;
    align-items: center;
    margin-right: 0.15cqw;
  }

  .app-logo :global(svg) {
    display: block;
    width: 2.35cqw;
    height: 2.35cqw;
  }

  .tb-caret {
    width: 1.55cqw;
    height: 1.55cqw;
    margin-left: -0.35cqw;
  }

  .tb-icon {
    width: 1.55cqw;
    height: 1.55cqw;
    flex-shrink: 0;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .tb-icon.dim {
    opacity: 0.38;
  }

  .tab {
    height: 2.95cqw;
    display: inline-flex;
    align-items: center;
    gap: 0.6cqw;
    margin-left: 0.7cqw;
    padding: 0 1.25cqw 0 0.9cqw;
    border-radius: 0.75cqw 0.75cqw 0.35cqw 0.35cqw;
    background: var(--aw-tab);
    color: var(--aw-text);
    font-size: 1.18cqw;
    font-weight: 500;
    letter-spacing: -0.005em;
    white-space: nowrap;
  }

  .tab-globe {
    font-size: 1.2cqw;
    line-height: 1;
  }

  .tab-plus {
    margin-left: 0.15cqw;
    color: var(--aw-icon);
  }

  .tb-controls {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 1.15cqw;
    color: var(--aw-icon);
  }

  /* ---------- Body layout ---------- */
  .window-body {
    display: flex;
    align-items: stretch;
    min-height: 0;
  }

  .sidebar {
    width: 21.5%;
    flex-shrink: 0;
    padding: 1.15cqw 1.25cqw 1.8cqw;
    background: var(--aw-sidebar);
    color: var(--aw-text-soft);
  }

  .space-title {
    padding-left: 0.4cqw;
    font-size: 1.48cqw;
    font-weight: 650;
    letter-spacing: -0.015em;
    color: var(--aw-text);
    white-space: nowrap;
  }

  .side-tools {
    display: flex;
    align-items: center;
    gap: 1.3cqw;
    margin: 1.15cqw 0 1.35cqw;
    padding-left: 0.35cqw;
    color: var(--aw-icon);
  }

  .side-icon {
    width: 1.38cqw;
    height: 1.38cqw;
    flex-shrink: 0;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .folder-row {
    display: flex;
    align-items: center;
    gap: 0.55cqw;
    padding: 0.25cqw 0.35cqw;
    margin-bottom: 0.45cqw;
    color: var(--aw-text);
    font-size: 1.25cqw;
    font-weight: 600;
    letter-spacing: -0.005em;
  }

  .folder-row .caret {
    width: 1.2cqw;
    height: 1.2cqw;
    color: var(--aw-muted);
  }

  .folder-icon {
    width: 1.5cqw;
    height: 1.5cqw;
    flex-shrink: 0;
  }

  .folder-name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .folder-count {
    color: var(--aw-muted);
    font-weight: 500;
    font-size: 1.12cqw;
  }

  .doc-list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.25cqw;
  }

  .doc-row {
    display: flex;
    align-items: center;
    gap: 0.65cqw;
    height: 2.35cqw;
    padding: 0 0.65cqw 0 1.7cqw;
    border-radius: 0.55cqw;
    font-size: 1.2cqw;
    font-weight: 450;
    color: var(--aw-text-soft);
  }

  .doc-icon {
    width: 1.32cqw;
    height: 1.32cqw;
    flex-shrink: 0;
  }

  .doc-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .doc-row.active {
    padding-left: 0.65cqw;
    background: var(--aw-selected);
    color: var(--aw-text);
    font-weight: 600;
  }

  .row-globe {
    font-size: 1.22cqw;
    line-height: 1;
    flex-shrink: 0;
  }

  .row-dots {
    margin-left: auto;
    color: var(--aw-muted);
    font-size: 1.2cqw;
    letter-spacing: 0.02em;
  }

  /* ---------- Main pane ---------- */
  .pane {
    position: relative;
    flex: 1;
    min-width: 0;
    padding: 1.55cqw 3.6cqw 1.9cqw 5.2cqw;
    background: var(--aw-pane);
    border-top-left-radius: 1.55cqw;
    box-shadow: inset 0.06cqw 0.06cqw 0 0 var(--aw-border);
  }

  .pane-tools {
    display: flex;
    justify-content: flex-end;
    gap: 1.15cqw;
    margin-bottom: 0.5cqw;
    color: var(--aw-icon);
  }

  .pane-icon {
    width: 1.35cqw;
    height: 1.35cqw;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .doc-content {
    padding-right: 4.4cqw;
  }

  .globe {
    font-size: 4.15cqw;
    line-height: 1;
    margin-bottom: 0.85cqw;
  }

  .doc-content h1 {
    margin: 0 0 0.45cqw;
    font-size: 2.75cqw;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.12;
    color: var(--aw-text);
  }

  .meta {
    margin-bottom: 1.55cqw;
    font-size: 1.1cqw;
    font-weight: 450;
    color: var(--aw-muted);
  }

  .meta span {
    padding: 0 0.25cqw;
  }

  .lede {
    margin: 0 0 1.6cqw;
    max-width: 56cqw;
    font-size: 1.35cqw;
    font-weight: 400;
    line-height: 1.55;
    color: var(--aw-text-soft);
  }

  .doc-content h2 {
    margin: 0 0 0.75cqw;
    font-size: 1.55cqw;
    font-weight: 650;
    letter-spacing: -0.015em;
    line-height: 1.3;
    color: var(--aw-text);
  }

  .bullets {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.55cqw;
    max-width: 56cqw;
  }

  .bullets li {
    position: relative;
    padding-left: 1.35cqw;
    font-size: 1.28cqw;
    line-height: 1.5;
    color: var(--aw-text-soft);
  }

  .bullets li::before {
    content: "";
    position: absolute;
    left: 0.15cqw;
    top: 0.78cqw;
    width: 0.44cqw;
    height: 0.44cqw;
    border-radius: 50%;
    background: var(--aw-accent);
  }

  .doc-content hr {
    margin: 1.65cqw 0 1.4cqw;
    border: none;
    border-top: 1px solid var(--aw-border);
  }

  .doc-content h3 {
    margin: 0 0 0.75cqw;
    font-size: 1.42cqw;
    font-weight: 650;
    letter-spacing: -0.01em;
    line-height: 1.3;
    color: var(--aw-text);
  }

  .checklist {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.55cqw;
    max-width: 56cqw;
  }

  .checklist li {
    display: flex;
    align-items: flex-start;
    gap: 0.75cqw;
    font-size: 1.26cqw;
    line-height: 1.45;
    color: var(--aw-text-soft);
  }

  .check {
    flex-shrink: 0;
    width: 1.42cqw;
    height: 1.42cqw;
    margin-top: 0.18cqw;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--aw-check);
    border-radius: 0.3cqw;
    background: transparent;
    color: var(--aw-pane);
    transition: background 120ms ease, border-color 120ms ease;
  }

  .check:hover {
    border-color: var(--aw-text-soft);
  }

  .check.done {
    background: var(--aw-accent);
    border-color: var(--aw-accent);
  }

  .check svg {
    width: 1.05cqw;
    height: 1.05cqw;
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .checklist span {
    transition: color 120ms ease;
  }

  .checklist span.done {
    color: var(--aw-muted);
    text-decoration: line-through;
    text-decoration-color: var(--aw-check);
  }

  .scrollbar {
    position: absolute;
    top: 16%;
    right: 0.55cqw;
    width: 0.35cqw;
    height: 42%;
    border-radius: 999px;
    background: var(--aw-scroll);
  }
</style>
