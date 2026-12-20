<script lang="ts">
  import { tick } from "svelte";
  import BrandMark from "./BrandMark.svelte";

  type DocId = "welcome" | "boards" | "editor" | "objects" | "ai";
  type ViewId = "table" | "kanban" | "list" | "gallery";

  interface DocMeta {
    id: DocId;
    label: string;
    emoji: string;
  }

  const docs: DocMeta[] = [
    { id: "welcome", label: "Welcome to karsabase", emoji: "🌍" },
    { id: "boards", label: "Canvas Boards & Linked Folders", emoji: "🎨" },
    { id: "editor", label: "Editor & Rich Blocks", emoji: "✍️" },
    { id: "objects", label: "Objects, Tasks & Views", emoji: "🗂️" },
    { id: "ai", label: "Shortcuts & AI / MCP Integration", emoji: "⚡" },
  ];

  const sidebarOrder: DocId[] = ["boards", "editor", "objects", "ai", "welcome"];
  const sidebarDocs = sidebarOrder.map((id) => docs.find((doc) => doc.id === id)!);

  const checklist = [
    "Open the Getting Started folder in the sidebar to explore each feature guide.",
    "Type / inside any editor line to open the slash command menu.",
    "Press Ctrl+K to jump between docs, commands, and actions.",
    "Archive or delete these starter docs whenever you are ready to build your own space.",
  ];

  const views: { id: ViewId; label: string }[] = [
    { id: "table", label: "Table" },
    { id: "kanban", label: "Kanban" },
    { id: "list", label: "List" },
    { id: "gallery", label: "Gallery" },
  ];

  const demoRows = [
    { title: "Q3 Project Plan", type: "Spec", status: "Approved", icon: "🗓️" },
    { title: "Team Workflow Board", type: "Board", status: "In Progress", icon: "🎨" },
    { title: "Launch Checklist", type: "Task", status: "Todo", icon: "✅" },
  ];

  const kanbanCols = [
    { name: "Todo", items: ["Launch Checklist"] },
    { name: "In Progress", items: ["Team Workflow Board"] },
    { name: "Approved", items: ["Q3 Project Plan"] },
  ];

  const shortcuts = [
    { keys: ["Ctrl", "K"], label: "Jump to docs, commands, and actions" },
    { keys: ["/"], label: "Open the slash command menu on any line" },
    { keys: ["@"], label: "Mention a page, person, or property" },
  ];

  interface Props {
    activeId?: DocId;
    folderOpen?: boolean;
    searchOpen?: boolean;
    query?: string;
    activeView?: ViewId;
    checked?: boolean[];
  }

  let {
    activeId = $bindable<DocId>("welcome"),
    folderOpen = $bindable(true),
    searchOpen = $bindable(false),
    query = $bindable(""),
    activeView = $bindable<ViewId>("table"),
    checked = $bindable<boolean[]>(checklist.map(() => false)),
  }: Props = $props();
  let searchInput = $state<HTMLInputElement | null>(null);

  let activeDoc = $derived(docs.find((doc) => doc.id === activeId)!);
  let filteredDocs = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return q ? docs.filter((doc) => doc.label.toLowerCase().includes(q)) : docs;
  });

  function selectDoc(id: DocId) {
    activeId = id;
    searchOpen = false;
  }

  function toggleFolder() {
    folderOpen = !folderOpen;
  }

  function toggleSearch() {
    searchOpen = !searchOpen;
    query = "";
    if (searchOpen) {
      tick().then(() => searchInput?.focus());
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") searchOpen = false;
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="app-window" role="group" aria-label="Interactive karsabase desktop app preview">
  <header class="topbar">
    <div class="tb-left">
      <span class="app-logo" aria-hidden="true">
        <BrandMark size={20} showWordmark={false} />
      </span>
      <svg class="tb-icon tb-caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      <svg class="tb-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></svg>
      <svg class="tb-icon dim" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
      <svg class="tb-icon dim" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
      <button
        type="button"
        class={{ "tb-icon-btn": true, active: searchOpen }}
        onclick={toggleSearch}
        data-search
        aria-label="Search docs in preview"
        aria-expanded={searchOpen}
        title="Search docs"
      >
        <svg class="tb-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
      </button>
      <svg class="tb-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" /></svg>
    </div>

    <div class="tab">
      <span class="tab-globe" aria-hidden="true">{activeDoc.emoji}</span>
      <span class="tab-title">{activeDoc.label}</span>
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

      <button type="button" class="folder-row" onclick={toggleFolder} aria-expanded={folderOpen} data-folder>
        <svg class={{ "side-icon caret": true, collapsed: !folderOpen }} viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        <svg class="folder-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 7a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" fill="#f2b53d" />
        </svg>
        <span class="folder-name">Getting Started</span>
        <span class="folder-count">4</span>
      </button>

      {#if folderOpen}
        <ul class="doc-list">
          {#each sidebarDocs as doc (doc.id)}
            <li>
              <button
                type="button"
                class={{ "doc-row": true, active: activeId === doc.id }}
                onclick={() => selectDoc(doc.id)}
                data-doc={doc.id}
                aria-current={activeId === doc.id ? "page" : undefined}
              >
                {#if doc.id === "welcome"}
                  <span class="row-globe" aria-hidden="true">{doc.emoji}</span>
                {:else}
                  <svg class="doc-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 2h7.5L18 6.5V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="#5b9cf6" />
                    <path d="M13.5 2v4.5H18" fill="#2f6fd6" />
                  </svg>
                {/if}
                <span class="doc-label">{doc.label}</span>
                {#if activeId === doc.id}
                  <span class="row-dots" aria-hidden="true">···</span>
                {/if}
              </button>
            </li>
          {/each}
        </ul>
      {/if}
    </aside>

    <div class="pane">
      <div class="pane-tools" aria-hidden="true">
        <svg class="pane-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
        <svg class="pane-icon" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none" /></svg>
      </div>

      {#key activeId}
        <article class="doc-content">
          <div class="globe" aria-hidden="true">{activeDoc.emoji}</div>
          <h1>{activeDoc.label}</h1>
          <div class="meta">Page <span aria-hidden="true">·</span> Properties</div>

          {#if activeId === "welcome"}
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
          {:else if activeId === "boards"}
            <p class="lede">
              Sketch freely on an infinite canvas, or link a local folder so your Markdown docs and boards stay right on your disk.
            </p>

            <h2>Two ways to work visually</h2>
            <ul class="bullets">
              <li>Infinite boards — freehand strokes, cards, shapes, and a minimap, saved as clean JSON.</li>
              <li>
                Linked folders — point karsabase at any directory and keep <code class="inline">.md</code> docs and
                <code class="inline">.kboard.json</code> boards as the source of truth.
              </li>
              <li>Live sync — external edits show up automatically while conflict checks keep your changes safe.</li>
            </ul>

            <div class="tag-row" aria-hidden="true">
              <span>Freehand</span>
              <span>Cards</span>
              <span>Shapes</span>
              <span>Minimap</span>
            </div>
          {:else if activeId === "editor"}
            <p class="lede">
              A block-based Markdown editor with slash commands, mentions, and rich blocks that stay readable as plain files.
            </p>

            <h2>Blocks you can drop in</h2>
            <ul class="bullets">
              <li>
                Headings, checklists, tables, and callouts with <code class="inline">/</code> slash commands and
                <code class="inline">@</code> mentions.
              </li>
              <li>Syntax-highlighted code in 16 languages and live Mermaid diagrams in Code, Split, or Preview mode.</li>
            </ul>

            <pre class="code-sample"><code><span class="c-muted">flowchart LR</span>
  <span class="c-accent">Folder</span> --&gt; karsabase --&gt; <span class="c-accent">AI agent</span>
  karsabase --&gt; <span class="c-accent">Views</span></code></pre>
          {:else if activeId === "objects"}
            <p class="lede">
              Turn notes into structured objects with custom properties, backlinks, and four ways to view them.
            </p>

            <h2>One collection, four views</h2>
            <div class="view-tabs" role="tablist" aria-label="Collection view">
              {#each views as view (view.id)}
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === view.id}
                  class={{ active: activeView === view.id }}
                  onclick={() => (activeView = view.id)}
                  data-view={view.id}
                >
                  {view.label}
                </button>
              {/each}
            </div>

            <div class="view-demo">
              {#if activeView === "table"}
                <div class="mini-table">
                  <div class="mt-row mt-head"><span>Title</span><span>Type</span><span>Status</span></div>
                  {#each demoRows as row (row.title)}
                    <div class="mt-row">
                      <span class="mt-title">{row.title}</span>
                      <span>{row.type}</span>
                      <span class="mt-pill">{row.status}</span>
                    </div>
                  {/each}
                </div>
              {:else if activeView === "kanban"}
                <div class="mini-kanban">
                  {#each kanbanCols as col (col.name)}
                    <div class="mk-col">
                      <div class="mk-head">{col.name}</div>
                      {#each col.items as item (item)}
                        <div class="mk-card">{item}</div>
                      {/each}
                    </div>
                  {/each}
                </div>
              {:else if activeView === "list"}
                <ul class="mini-list">
                  {#each demoRows as row (row.title)}
                    <li>
                      <span class="ml-dot" aria-hidden="true"></span>
                      <span class="ml-title">{row.title}</span>
                      <span class="ml-meta">{row.type} · {row.status}</span>
                    </li>
                  {/each}
                </ul>
              {:else}
                <div class="mini-gallery">
                  {#each demoRows as row, i (row.title)}
                    <div class="mg-card">
                      <span class="mg-icon" aria-hidden="true">{["🗓️", "🎨", "✅"][i]}</span>
                      <span class="mg-title">{row.title}</span>
                      <span class="mg-meta">{row.type}</span>
                    </div>
                  {/each}
                </div>
              {/if}
            </div>
          {:else}
            <p class="lede">
              Move quickly with keyboard shortcuts and let AI agents help through a local API or MCP — turned off until you allow it.
            </p>

            <h2>Handy shortcuts</h2>
            <div class="key-list">
              {#each shortcuts as shortcut (shortcut.label)}
                <div class="key-row">
                  <span class="keys">
                    {#each shortcut.keys as key (key)}
                      <kbd>{key}</kbd>
                    {/each}
                  </span>
                  <span>{shortcut.label}</span>
                </div>
              {/each}
            </div>

            <h2 class="h2-tight">Safe AI agent access</h2>
            <ul class="bullets">
              <li>
                Local API on <code class="inline">127.0.0.1:31019</code> and MCP stdio via
                <code class="inline">karsabase-cli</code>.
              </li>
              <li>
                Scoped <code class="inline">read</code> / <code class="inline">read_write</code> keys per space, rate limits,
                and audit logs.
              </li>
            </ul>
          {/if}
        </article>
      {/key}

      <div class="scrollbar" aria-hidden="true"></div>
    </div>
  </div>

  {#if searchOpen}
    <button type="button" class="palette-backdrop" onclick={() => (searchOpen = false)} aria-label="Close search"></button>
    <div class="palette" role="dialog" aria-label="Search docs">
      <div class="palette-input-row">
        <svg class="palette-search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
        <input
          bind:this={searchInput}
          bind:value={query}
          type="text"
          placeholder="Jump to a doc..."
          aria-label="Search docs"
          autocomplete="off"
          spellcheck="false"
          onkeydown={(event) => {
            if (event.key === "Enter" && filteredDocs.length > 0) {
              event.preventDefault();
              selectDoc(filteredDocs[0].id);
            }
          }}
        />
        <kbd>Esc</kbd>
      </div>
      <ul class="palette-results">
        {#each filteredDocs as doc (doc.id)}
          <li>
            <button
              type="button"
              class={{ "palette-item": true, active: doc.id === activeId }}
              onclick={() => selectDoc(doc.id)}
              data-palette-doc={doc.id}
            >
              <span class="palette-emoji" aria-hidden="true">{doc.emoji}</span>
              <span>{doc.label}</span>
              {#if doc.id === activeId}
                <span class="palette-current">Current</span>
              {/if}
            </button>
          </li>
        {:else}
          <li class="palette-empty">No docs match “{query.trim()}”</li>
        {/each}
      </ul>
    </div>
  {/if}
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
    --aw-hover: rgba(15, 20, 16, 0.045);
    --aw-selected: #e4e7e5;
    --aw-tab: #e4e6e4;
    --aw-accent: #6d28d9;
    --aw-check: #b9c0be;
    --aw-scroll: rgba(15, 20, 16, 0.16);
    --aw-shadow: rgba(15, 20, 16, 0.14);

    position: relative;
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
    --aw-hover: rgba(255, 255, 255, 0.05);
    --aw-selected: #222724;
    --aw-tab: #222624;
    --aw-accent: #a78bfa;
    --aw-check: #5e6761;
    --aw-scroll: rgba(255, 255, 255, 0.2);
    --aw-shadow: rgba(0, 0, 0, 0.45);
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

  .tb-icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.25cqw;
    margin: -0.25cqw;
    border: 0;
    border-radius: 0.45cqw;
    background: transparent;
    color: inherit;
    line-height: 0;
    transition: background 120ms ease, color 120ms ease;
  }

  .tb-icon-btn:hover,
  .tb-icon-btn.active {
    background: var(--aw-selected);
    color: var(--aw-text);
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
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 40cqw;
  }

  .tab-globe {
    font-size: 1.2cqw;
    line-height: 1;
  }

  .tab-title {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tab-plus {
    margin-left: 0.15cqw;
    color: var(--aw-icon);
    flex-shrink: 0;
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
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.55cqw;
    padding: 0.25cqw 0.35cqw;
    margin-bottom: 0.45cqw;
    border: 0;
    border-radius: 0.5cqw;
    background: transparent;
    color: var(--aw-text);
    font-family: inherit;
    font-size: 1.25cqw;
    font-weight: 600;
    letter-spacing: -0.005em;
    line-height: 1.4;
    text-align: left;
    transition: background 120ms ease;
  }

  .folder-row:hover {
    background: var(--aw-hover);
  }

  .folder-row .caret {
    width: 1.2cqw;
    height: 1.2cqw;
    color: var(--aw-muted);
    transition: transform 160ms ease;
  }

  .folder-row .caret.collapsed {
    transform: rotate(-90deg);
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
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.65cqw;
    height: 2.35cqw;
    padding: 0 0.65cqw 0 1.7cqw;
    border: 0;
    border-radius: 0.55cqw;
    background: transparent;
    font-family: inherit;
    font-size: 1.2cqw;
    font-weight: 450;
    line-height: 1.2;
    color: var(--aw-text-soft);
    text-align: left;
    transition: background 120ms ease, color 120ms ease;
  }

  .doc-row:hover {
    background: var(--aw-hover);
    color: var(--aw-text);
  }

  .doc-row.active {
    padding-left: 0.65cqw;
    background: var(--aw-selected);
    color: var(--aw-text);
    font-weight: 600;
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
    flex-shrink: 0;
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
    align-items: center;
    gap: 0.9cqw;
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
    min-height: 52cqw;
    animation: doc-in 200ms var(--ease-out, ease-out);
  }

  @keyframes doc-in {
    from {
      opacity: 0;
      transform: translateY(0.7cqw);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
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

  .doc-content h2.h2-tight {
    margin-top: 1.35cqw;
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

  .inline {
    font-family: var(--font-mono);
    font-size: 0.88em;
    padding: 0.06cqw 0.35cqw;
    border-radius: 0.3cqw;
    background: var(--aw-sidebar);
    border: 1px solid var(--aw-border);
    color: var(--aw-text);
    white-space: nowrap;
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

  /* ---------- Boards doc ---------- */
  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5cqw;
    margin-top: 1.3cqw;
  }

  .tag-row span {
    font-family: var(--font-mono);
    font-size: 0.98cqw;
    padding: 0.25cqw 0.65cqw;
    border-radius: 999px;
    background: var(--aw-sidebar);
    border: 1px solid var(--aw-border);
    color: var(--aw-muted);
  }

  /* ---------- Editor doc ---------- */
  .code-sample {
    margin: 1.15cqw 0 0;
    max-width: 56cqw;
    padding: 0.85cqw 1cqw;
    border-radius: 0.7cqw;
    background: var(--aw-sidebar);
    border: 1px solid var(--aw-border);
    font-family: var(--font-mono);
    font-size: 1.08cqw;
    line-height: 1.55;
    color: var(--aw-text-soft);
    white-space: pre;
    overflow: hidden;
  }

  .code-sample .c-muted {
    color: var(--aw-accent);
  }

  .code-sample .c-accent {
    color: var(--aw-text);
    font-weight: 600;
  }

  /* ---------- Objects doc ---------- */
  .view-tabs {
    display: inline-flex;
    align-items: center;
    gap: 0.25cqw;
    padding: 0.3cqw;
    margin-bottom: 1cqw;
    border-radius: 0.7cqw;
    background: var(--aw-sidebar);
    border: 1px solid var(--aw-border);
  }

  .view-tabs button {
    border: 0;
    background: transparent;
    padding: 0.35cqw 0.85cqw;
    border-radius: 0.45cqw;
    font-family: inherit;
    font-size: 1.02cqw;
    font-weight: 600;
    line-height: 1.4;
    color: var(--aw-muted);
    transition: background 120ms ease, color 120ms ease;
  }

  .view-tabs button:hover {
    color: var(--aw-text);
  }

  .view-tabs button.active {
    background: var(--aw-pane);
    color: var(--aw-text);
    box-shadow: 0 0.12cqw 0.4cqw var(--aw-shadow);
  }

  .view-demo {
    height: 15.6cqw;
    max-width: 56cqw;
    padding: 0.9cqw;
    border-radius: 0.8cqw;
    background: var(--aw-sidebar);
    border: 1px solid var(--aw-border);
    overflow: hidden;
  }

  .mini-table {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--aw-pane);
    border: 1px solid var(--aw-border);
    border-radius: 0.55cqw;
    overflow: hidden;
  }

  .mt-row {
    display: grid;
    grid-template-columns: 1.5fr 0.6fr 0.9fr;
    align-items: center;
    gap: 0.6cqw;
    flex: 1;
    padding: 0 0.75cqw;
    border-bottom: 1px solid var(--aw-border);
    font-size: 1cqw;
    color: var(--aw-text-soft);
  }

  .mt-row:last-child {
    border-bottom: 0;
  }

  .mt-row.mt-head {
    flex: 0 0 auto;
    padding-top: 0.5cqw;
    padding-bottom: 0.5cqw;
    background: var(--aw-sidebar);
    color: var(--aw-muted);
    font-weight: 650;
    font-size: 0.84cqw;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .mt-title {
    color: var(--aw-text);
    font-weight: 550;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .mt-pill {
    justify-self: start;
    padding: 0.15cqw 0.55cqw;
    border-radius: 999px;
    background: var(--aw-sidebar);
    border: 1px solid var(--aw-border);
    font-size: 0.9cqw;
    font-weight: 550;
    color: var(--aw-text-soft);
    white-space: nowrap;
  }

  .mini-kanban {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.65cqw;
    height: 100%;
  }

  .mk-col {
    display: flex;
    flex-direction: column;
    gap: 0.45cqw;
    padding: 0.55cqw;
    border-radius: 0.55cqw;
    background: var(--aw-pane);
    border: 1px solid var(--aw-border);
  }

  .mk-head {
    font-size: 0.88cqw;
    font-weight: 650;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--aw-muted);
  }

  .mk-card {
    padding: 0.55cqw 0.6cqw;
    border-radius: 0.45cqw;
    background: var(--aw-sidebar);
    border: 1px solid var(--aw-border);
    font-size: 0.98cqw;
    font-weight: 550;
    line-height: 1.35;
    color: var(--aw-text);
  }

  .mini-list {
    height: 100%;
    margin: 0;
    padding: 0.35cqw 0.75cqw;
    list-style: none;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    background: var(--aw-pane);
    border: 1px solid var(--aw-border);
    border-radius: 0.55cqw;
  }

  .mini-list li {
    display: flex;
    align-items: center;
    gap: 0.6cqw;
    font-size: 1.02cqw;
    color: var(--aw-text-soft);
  }

  .ml-dot {
    width: 0.5cqw;
    height: 0.5cqw;
    border-radius: 50%;
    background: var(--aw-accent);
    flex-shrink: 0;
  }

  .ml-title {
    color: var(--aw-text);
    font-weight: 550;
  }

  .ml-meta {
    margin-left: auto;
    font-size: 0.88cqw;
    color: var(--aw-muted);
    white-space: nowrap;
  }

  .mini-gallery {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.65cqw;
    height: 100%;
  }

  .mg-card {
    display: flex;
    flex-direction: column;
    gap: 0.2cqw;
    min-width: 0;
    padding: 0.6cqw 0.7cqw;
    border-radius: 0.55cqw;
    background: var(--aw-pane);
    border: 1px solid var(--aw-border);
  }

  .mg-icon {
    font-size: 1.4cqw;
    line-height: 1;
    margin-bottom: auto;
  }

  .mg-title {
    font-size: 0.98cqw;
    font-weight: 600;
    color: var(--aw-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .mg-meta {
    font-size: 0.85cqw;
    color: var(--aw-muted);
  }

  /* ---------- AI / shortcuts doc ---------- */
  .key-list {
    display: flex;
    flex-direction: column;
    gap: 0.5cqw;
    max-width: 56cqw;
    margin-bottom: 0.4cqw;
  }

  .key-row {
    display: flex;
    align-items: center;
    gap: 0.9cqw;
    font-size: 1.22cqw;
    color: var(--aw-text-soft);
  }

  .keys {
    display: inline-flex;
    gap: 0.3cqw;
    flex-shrink: 0;
    min-width: 7.2cqw;
  }

  .keys kbd {
    font-family: var(--font-mono);
    font-size: 0.92cqw;
    line-height: 1;
    padding: 0.3cqw 0.42cqw;
    border-radius: 0.35cqw;
    background: var(--aw-sidebar);
    border: 1px solid var(--aw-border-strong);
    color: var(--aw-text);
    box-shadow: 0 0.15cqw 0 0 var(--aw-border);
  }

  /* ---------- Scrollbar ---------- */
  .scrollbar {
    position: absolute;
    top: 16%;
    right: 0.55cqw;
    width: 0.35cqw;
    height: 42%;
    border-radius: 999px;
    background: var(--aw-scroll);
  }

  /* ---------- Search palette ---------- */
  .palette-backdrop {
    position: absolute;
    inset: 0;
    z-index: 7;
    border: 0;
    padding: 0;
    background: rgba(15, 20, 16, 0.2);
    backdrop-filter: blur(0.25cqw);
    cursor: default;
  }

  :global([data-theme="dark"]) .palette-backdrop {
    background: rgba(0, 0, 0, 0.42);
  }

  .palette {
    position: absolute;
    z-index: 8;
    top: 5.2cqw;
    left: 50%;
    transform: translateX(-50%);
    width: 56%;
    border-radius: 1cqw;
    background: var(--aw-pane);
    border: 1px solid var(--aw-border-strong);
    box-shadow: 0 1.2cqw 3.4cqw var(--aw-shadow);
    overflow: hidden;
  }

  .palette-input-row {
    display: flex;
    align-items: center;
    gap: 0.7cqw;
    padding: 0.85cqw 1.05cqw;
    border-bottom: 1px solid var(--aw-border);
    color: var(--aw-muted);
  }

  .palette-search-icon {
    width: 1.35cqw;
    height: 1.35cqw;
    flex-shrink: 0;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .palette-input-row input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--aw-text);
    font-family: inherit;
    font-size: 1.28cqw;
    font-weight: 450;
    user-select: text;
  }

  .palette-input-row input::placeholder {
    color: var(--aw-muted);
  }

  .palette-input-row kbd {
    font-family: var(--font-mono);
    font-size: 0.84cqw;
    line-height: 1;
    padding: 0.2cqw 0.4cqw;
    border-radius: 0.3cqw;
    border: 1px solid var(--aw-border);
    color: var(--aw-muted);
    flex-shrink: 0;
  }

  .palette-results {
    margin: 0;
    padding: 0.5cqw;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.15cqw;
    max-height: 24cqw;
    overflow: auto;
  }

  .palette-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.7cqw;
    padding: 0.6cqw 0.7cqw;
    border: 0;
    border-radius: 0.55cqw;
    background: transparent;
    color: var(--aw-text-soft);
    font-family: inherit;
    font-size: 1.13cqw;
    font-weight: 500;
    text-align: left;
    transition: background 120ms ease, color 120ms ease;
  }

  .palette-item:hover,
  .palette-item.active {
    background: var(--aw-selected);
    color: var(--aw-text);
  }

  .palette-emoji {
    font-size: 1.22cqw;
    line-height: 1;
  }

  .palette-current {
    margin-left: auto;
    font-size: 0.88cqw;
    font-weight: 500;
    color: var(--aw-muted);
  }

  .palette-empty {
    padding: 1.1cqw;
    font-size: 1.08cqw;
    color: var(--aw-muted);
    text-align: center;
  }

  /* ---------- Focus ---------- */
  .doc-row:focus-visible,
  .folder-row:focus-visible,
  .tb-icon-btn:focus-visible,
  .view-tabs button:focus-visible,
  .check:focus-visible,
  .palette-item:focus-visible {
    outline: 2px solid var(--aw-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .doc-content {
      animation: none;
    }
    .caret,
    .doc-row,
    .check {
      transition: none;
    }
  }
</style>
