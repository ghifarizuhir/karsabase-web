<script lang="ts">
  import { LAUNCH_DEMO_OBJECTS } from "../data/product";

  type ShowcaseTab = "views" | "mermaid" | "board" | "sync";
  type CollectionView = "table" | "kanban" | "list" | "gallery";
  type MermaidMode = "code" | "split" | "preview";

  let activeTab = $state<ShowcaseTab>("views");
  let activeView = $state<CollectionView>("table");
  let mermaidMode = $state<MermaidMode>("split");
  let externalEdited = $state(false);

  const kanbanCols = ["Todo", "In Progress", "Approved", "Done"] as const;

  const kanbanGroups = kanbanCols.map((col) => ({
    col,
    items: LAUNCH_DEMO_OBJECTS.filter((o) => o.status === col),
  }));

  const mermaidSource = `Your Folder (Notes & Boards)
  ↓ Saved safely on your computer
karsabase App
  ↓ Fast search & four views
Optional AI Agent (Off by default)`;

  function statusClass(status: string) {
    if (status === "Approved" || status === "Done") return "st-green";
    if (status === "In Progress") return "st-blue";
    return "st-muted";
  }

  function typeClass(type: string) {
    if (type === "Spec") return "tp-blue";
    if (type === "ADR") return "tp-violet";
    if (type === "Note") return "tp-green";
    return "tp-amber";
  }
</script>

<section id="showcase" class="section showcase-section">
  <div class="container">
    <div class="section-header">
      <div class="eyebrow">
        <span class="eyebrow-dot"></span>
        Interactive preview
      </div>
      <h2 class="section-title">One folder, four ways to see your work</h2>
      <p class="section-subtitle">
        Try switching views, previewing a flowchart, sketching on a visual board, or seeing how edits made in another app update automatically.
      </p>
    </div>

    <div class="tab-bar" role="tablist" aria-label="Workspace preview tabs">
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "views"}
        class={{ active: activeTab === "views" }}
        onclick={() => (activeTab = "views")}
      >
        Table / Board / List / Gallery
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "mermaid"}
        class={{ active: activeTab === "mermaid" }}
        onclick={() => (activeTab = "mermaid")}
      >
        Notes + Diagrams
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "board"}
        class={{ active: activeTab === "board" }}
        onclick={() => (activeTab = "board")}
      >
        Visual Board
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "sync"}
        class={{ active: activeTab === "sync" }}
        onclick={() => (activeTab = "sync")}
      >
        Auto-Updating Folder
      </button>
    </div>

    <div class="showcase-panel">
      {#if activeTab === "views"}
        <div class="panel-toolbar">
          <div class="toolbar-title">
            <span class="mono-label">launch-demo</span>
            <span class="muted">· {LAUNCH_DEMO_OBJECTS.length} objects</span>
          </div>
          <div class="view-switcher" role="group" aria-label="Collection view switcher">
            {#each ["table", "kanban", "list", "gallery"] as v}
              <button
                type="button"
                class={{ active: activeView === v }}
                onclick={() => (activeView = v as CollectionView)}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            {/each}
          </div>
        </div>

        {#if activeView === "table"}
          <div class="table-wrap">
            <table class="demo-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>File on Disk</th>
                </tr>
              </thead>
              <tbody>
                {#each LAUNCH_DEMO_OBJECTS as obj}
                  <tr>
                    <td class="cell-title">{obj.title}</td>
                    <td><span class="chip {typeClass(obj.type)}">{obj.type}</span></td>
                    <td><span class="chip {statusClass(obj.status)}">{obj.status}</span></td>
                    <td class="muted">{obj.priority}</td>
                    <td class="cell-file">{obj.file}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {:else if activeView === "kanban"}
          <div class="kanban-grid">
            {#each kanbanGroups as group}
              <div class="kanban-col">
                <div class="kanban-col-head">
                  <span>{group.col}</span>
                  <span class="col-count">{group.items.length}</span>
                </div>
                <div class="kanban-cards">
                  {#each group.items as item}
                    <div class="kanban-card">
                      <span class="chip {typeClass(item.type)}">{item.type}</span>
                      <div class="kc-title">{item.title}</div>
                      <div class="kc-file">{item.file}</div>
                    </div>
                  {/each}
                </div>
              </div>
            {/each}
          </div>
        {:else if activeView === "list"}
          <div class="list-view">
            {#each LAUNCH_DEMO_OBJECTS as obj}
              <div class="list-row">
                <span class="chip {typeClass(obj.type)}">{obj.type}</span>
                <span class="list-title">{obj.title}</span>
                <span class="list-excerpt">{obj.excerpt}</span>
                <span class="chip {statusClass(obj.status)}">{obj.status}</span>
              </div>
            {/each}
          </div>
        {:else}
          <div class="gallery-grid">
            {#each LAUNCH_DEMO_OBJECTS as obj}
              <article class="gallery-card">
                <div class="gallery-cover {typeClass(obj.type)}">
                  <span class="mono-label">{obj.file}</span>
                </div>
                <div class="gallery-body">
                  <div class="gallery-meta">
                    <span class="chip {typeClass(obj.type)}">{obj.type}</span>
                    <span class="chip {statusClass(obj.status)}">{obj.status}</span>
                  </div>
                  <h4>{obj.title}</h4>
                  <p>{obj.excerpt}</p>
                </div>
              </article>
            {/each}
          </div>
        {/if}

      {:else if activeTab === "mermaid"}
        <div class="panel-toolbar">
          <div class="toolbar-title">
            <span class="mono-label">Project Workflow Note</span>
            <span class="badge badge-violet">Built-in diagrams</span>
          </div>
          <div class="view-switcher">
            {#each ["code", "split", "preview"] as m}
              <button
                type="button"
                class={{ active: mermaidMode === m }}
                onclick={() => (mermaidMode = m as MermaidMode)}
              >
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            {/each}
          </div>
        </div>

        <div class={["mermaid-body", { split: mermaidMode === "split" }]}>
          {#if mermaidMode === "code" || mermaidMode === "split"}
            <pre class="code-pane"><code>{mermaidSource}</code></pre>
          {/if}
          {#if mermaidMode === "preview" || mermaidMode === "split"}
            <div class="diagram-pane">
              <div class="diagram-flow">
                <div class="df-box">
                  <strong>Your Folder</strong>
                  <span>Notes and boards</span>
                </div>
                <div class="df-edge">⇄ <span>safe saves</span></div>
                <div class="df-box df-blue">
                  <strong>karsabase App</strong>
                  <span>Fast offline search</span>
                </div>
                <div class="df-edge">⇄</div>
                <div class="df-box df-violet">
                  <strong>Four Views</strong>
                  <span>Table, Board, List, Gallery</span>
                </div>
              </div>
              <div class="diagram-targets">
                <div class="df-box df-sm">Works offline on Windows</div>
                <div class="df-box df-sm df-green">Optional AI agent (off by default)</div>
              </div>
            </div>
          {/if}
        </div>

      {:else if activeTab === "board"}
        <div class="panel-toolbar">
          <div class="toolbar-title">
            <span class="mono-label">Team Workflow Board</span>
            <span class="badge badge-violet">Open visual canvas</span>
          </div>
          <div class="board-zoom">Fit · 100% · Freehand</div>
        </div>

        <div class="board-canvas">
          <svg class="board-strokes" viewBox="0 0 800 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <path
              d="M 190 120 C 260 90, 310 100, 355 130"
              fill="none"
              stroke="var(--accent-violet)"
              stroke-width="2.5"
              stroke-linecap="round"
              opacity="0.75"
            />
            <path
              d="M 520 140 C 570 115, 600 100, 620 110"
              fill="none"
              stroke="var(--accent-blue)"
              stroke-width="2.5"
              stroke-linecap="round"
              opacity="0.75"
            />
            <path
              d="M 380 215 Q 430 250 510 230"
              fill="none"
              stroke="var(--accent-green)"
              stroke-width="2"
              stroke-dasharray="5 5"
              stroke-linecap="round"
              opacity="0.8"
            />
          </svg>

          <div class="b-card b-1">
            <span class="chip tp-blue">Note Card</span>
            <strong>Q3 Project Plan</strong>
            <span class="muted">Linked to your planning doc</span>
          </div>

          <div class="b-card b-2">
            <span class="chip tp-violet">Idea Card</span>
            <strong>Simple Backups</strong>
            <span class="muted">Copy your folder anytime</span>
          </div>

          <div class="b-card b-3">
            <span class="chip tp-green">AI Helper</span>
            <strong>AI Agent Access</strong>
            <span class="muted">Off until you allow a folder</span>
          </div>

          <div class="b-minimap" aria-hidden="true">
            <span class="mm-dot mm-1"></span>
            <span class="mm-dot mm-2"></span>
            <span class="mm-dot mm-3"></span>
            <span class="mm-view"></span>
          </div>
        </div>

      {:else}
        <div class="panel-toolbar">
          <div class="toolbar-title">
            <span class="mono-label">Auto-Updating Folder</span>
            <span class="badge badge-green">Watching folder</span>
          </div>
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            onclick={() => (externalEdited = !externalEdited)}
          >
            {externalEdited ? "Reset example" : "Try editing in another app"}
          </button>
        </div>

        <div class="sync-grid">
          <div class="sync-pane">
            <div class="sync-pane-head">Launch Checklist (saved in your folder)</div>
            <pre class="code-pane"><code>Title: Launch Checklist
Type: Task
Status: {externalEdited ? "Done" : "Todo"}
Priority: Medium

- Share draft with the team{externalEdited ? "\n- Approved and ready to send" : ""}</code></pre>
          </div>

          <div class="sync-pane">
            <div class="sync-pane-head">What karsabase does</div>
            <div class="sync-log">
              <div class="log-row">
                <span class="log-tag">READY</span>
                <span>Folder opened: <span class="mono-inline">Team Notes</span></span>
              </div>
              <div class="log-row">
                <span class="log-tag">SAFE</span>
                <span>Checks each file before saving</span>
              </div>
              {#if externalEdited}
                <div class="log-row log-highlight">
                  <span class="log-tag tag-green">SYNC</span>
                  <span>Detected your update to <span class="mono-inline">Launch Checklist</span></span>
                </div>
                <div class="log-row log-highlight">
                  <span class="log-tag tag-green">VIEW</span>
                  <span>Labels kept intact · status changed to <strong>Done</strong></span>
                </div>
                <div class="log-row">
                  <span class="log-tag">DONE</span>
                  <span>All views updated automatically</span>
                </div>
              {:else}
                <div class="log-row">
                  <span class="log-tag">IDLE</span>
                  <span>Waiting for any edits made in other apps...</span>
                </div>
              {/if}
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>
</section>

<style>
  .showcase-section {
    border-top: 1px solid var(--border-subtle);
    border-bottom: 1px solid var(--border-subtle);
    background: var(--bg-sidebar);
  }

  .tab-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 18px;
  }

  .tab-bar button {
    height: 36px;
    padding: 0 14px;
    border-radius: var(--radius-sm);
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    color: var(--text-secondary);
    font-size: 13px;
    font-weight: 500;
    transition: all var(--dur-fast) var(--ease-out);
  }

  .tab-bar button:hover {
    color: var(--text-primary);
    border-color: var(--border-strong);
  }

  .tab-bar button.active {
    background: var(--bg-surface);
    color: var(--text-primary);
    border-color: var(--border-strong);
  }

  .showcase-panel {
    background: var(--bg-frame);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-panel);
    overflow: hidden;
    min-height: 380px;
  }

  .panel-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--border-subtle);
    background: var(--bg-sidebar);
  }

  .toolbar-title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    font-size: 13px;
  }

  .mono-label {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-primary);
  }

  .view-switcher {
    display: inline-flex;
    gap: 2px;
    padding: 3px;
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
  }

  .view-switcher button {
    height: 26px;
    padding: 0 10px;
    border-radius: 4px;
    border: none;
    background: transparent;
    color: var(--text-secondary);
    font-size: 12px;
    font-weight: 500;
  }

  .view-switcher button.active {
    background: var(--bg-canvas);
    color: var(--text-primary);
  }

  /* Table */
  .table-wrap {
    overflow-x: auto;
  }

  .demo-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13.5px;
  }

  .demo-table th {
    text-align: left;
    padding: 11px 16px;
    font-size: 11.5px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
    border-bottom: 1px solid var(--border-subtle);
    font-weight: 500;
  }

  .demo-table td {
    padding: 13px 16px;
    border-bottom: 1px solid var(--border-subtle);
    white-space: nowrap;
  }

  .demo-table tr:last-child td {
    border-bottom: none;
  }

  .cell-title {
    font-weight: 500;
    color: var(--text-primary);
  }

  .cell-file {
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: var(--text-muted);
  }

  .chip {
    display: inline-flex;
    align-items: center;
    font-size: 11.5px;
    font-weight: 500;
    padding: 2px 8px;
    border-radius: 999px;
    border: 1px solid var(--border-subtle);
  }

  .tp-blue { color: var(--accent-blue); background: var(--accent-blue-soft); }
  .tp-violet { color: var(--accent-violet); background: var(--accent-violet-soft); }
  .tp-green { color: var(--accent-green); background: var(--accent-green-soft); }
  .tp-amber { color: var(--accent-lime-ink); background: var(--accent-lime-soft); }

  .st-green { color: var(--accent-green); background: var(--accent-green-soft); }
  .st-blue { color: var(--accent-blue); background: var(--accent-blue-soft); }
  .st-muted { color: var(--text-secondary); background: var(--bg-surface); }

  /* Kanban */
  .kanban-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(180px, 1fr));
    gap: 12px;
    padding: 16px;
    overflow-x: auto;
  }

  .kanban-col {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 10px;
    min-height: 260px;
  }

  .kanban-col-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    font-weight: 600;
    color: var(--text-secondary);
    padding: 2px 4px 10px;
  }

  .col-count {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-muted);
  }

  .kanban-cards {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .kanban-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 10px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .kc-title {
    font-size: 13px;
    font-weight: 500;
    line-height: 1.35;
  }

  .kc-file {
    font-family: var(--font-mono);
    font-size: 10.5px;
    color: var(--text-muted);
    word-break: break-all;
  }

  /* List */
  .list-view {
    padding: 8px 16px;
  }

  .list-row {
    display: grid;
    grid-template-columns: 74px 230px 1fr auto;
    align-items: center;
    gap: 12px;
    padding: 13px 0;
    border-bottom: 1px solid var(--border-subtle);
    font-size: 13px;
  }

  .list-row:last-child {
    border-bottom: none;
  }

  .list-title {
    font-weight: 500;
  }

  .list-excerpt {
    color: var(--text-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* Gallery */
  .gallery-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
    padding: 16px;
  }

  .gallery-card {
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-card);
    overflow: hidden;
  }

  .gallery-cover {
    height: 76px;
    padding: 12px;
    display: flex;
    align-items: flex-end;
    border-bottom: 1px solid var(--border-subtle);
  }

  .gallery-cover .mono-label {
    font-size: 10.5px;
    color: var(--text-secondary);
    word-break: break-all;
  }

  .gallery-body {
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .gallery-meta {
    display: flex;
    gap: 6px;
  }

  .gallery-body h4 {
    margin: 0;
    font-size: 14.5px;
    font-weight: 600;
  }

  .gallery-body p {
    margin: 0;
    font-size: 12.5px;
    color: var(--text-secondary);
    line-height: 1.5;
  }

  /* Mermaid */
  .mermaid-body {
    display: grid;
    grid-template-columns: 1fr;
    min-height: 310px;
  }

  .mermaid-body.split {
    grid-template-columns: 1fr 1fr;
  }

  .code-pane {
    margin: 0;
    padding: 20px;
    background: var(--bg-code);
    color: var(--text-primary);
    font-size: 12.5px;
    line-height: 1.65;
    overflow-x: auto;
    border-right: 1px solid var(--border-subtle);
  }

  .diagram-pane {
    padding: 28px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 20px;
    background-image: radial-gradient(var(--grid-dot) 1px, transparent 1px);
    background-size: 16px 16px;
  }

  .diagram-flow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 10px;
  }

  .df-box {
    padding: 12px 14px;
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    border: 1px solid var(--border-strong);
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 12px;
    text-align: center;
  }

  .df-box span {
    font-family: var(--font-mono);
    font-size: 10.5px;
    color: var(--text-secondary);
  }

  .df-blue { border-color: rgba(59, 130, 246, 0.5); background: var(--accent-blue-soft); }
  .df-violet { border-color: rgba(167, 139, 250, 0.5); background: var(--accent-violet-soft); }
  .df-green { border-color: rgba(74, 222, 128, 0.45); background: var(--accent-green-soft); }

  .df-edge {
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 11px;
    color: var(--text-muted);
    font-family: var(--font-mono);
  }

  .diagram-targets {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
  }

  .df-sm {
    font-family: var(--font-mono);
    font-size: 11.5px;
    padding: 8px 12px;
  }

  /* Board */
  .board-zoom {
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: var(--text-muted);
  }

  .board-canvas {
    position: relative;
    height: 320px;
    background-image: radial-gradient(var(--grid-dot) 1px, transparent 1px);
    background-size: 18px 18px;
    overflow: hidden;
  }

  .board-strokes {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .b-card {
    position: absolute;
    width: 210px;
    padding: 12px;
    border-radius: var(--radius-md);
    background: var(--bg-card);
    border: 1px solid var(--border-strong);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
    font-size: 12px;
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.28);
  }

  .b-card strong {
    font-size: 13.5px;
    color: var(--text-primary);
  }

  .b-1 { top: 64px; left: 7%; }
  .b-2 { top: 102px; left: 37%; }
  .b-3 { top: 162px; right: 9%; }

  .b-minimap {
    position: absolute;
    right: 14px;
    bottom: 14px;
    width: 110px;
    height: 62px;
    border-radius: var(--radius-sm);
    background: var(--bg-sidebar);
    border: 1px solid var(--border-strong);
    padding: 6px;
  }

  .mm-dot {
    position: absolute;
    width: 16px;
    height: 10px;
    border-radius: 2px;
    background: var(--border-strong);
  }

  .mm-1 { top: 12px; left: 10px; }
  .mm-2 { top: 22px; left: 42px; }
  .mm-3 { top: 34px; right: 12px; }

  .mm-view {
    position: absolute;
    inset: 6px 10px 8px 6px;
    border: 1px solid var(--accent-blue);
    border-radius: 3px;
    opacity: 0.7;
  }

  /* Sync */
  .sync-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    min-height: 310px;
  }

  .sync-pane-head {
    padding: 9px 16px;
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: var(--text-muted);
    border-bottom: 1px solid var(--border-subtle);
    border-right: 1px solid var(--border-subtle);
    background: var(--bg-card);
  }

  .sync-pane:last-child .sync-pane-head {
    border-right: none;
  }

  .sync-log {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    font-size: 12.5px;
  }

  .log-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    color: var(--text-secondary);
  }

  .log-highlight {
    border-color: rgba(74, 222, 128, 0.3);
    background: var(--accent-green-soft);
    color: var(--text-primary);
  }

  .log-tag {
    font-family: var(--font-mono);
    font-size: 10.5px;
    font-weight: 600;
    padding: 1px 6px;
    border-radius: 4px;
    background: var(--bg-surface);
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .tag-green {
    color: var(--accent-green);
    background: rgba(74, 222, 128, 0.14);
  }

  .mono-inline {
    font-family: var(--font-mono);
    color: var(--inline-code-color);
  }

  @media (max-width: 860px) {
    .mermaid-body.split,
    .sync-grid {
      grid-template-columns: 1fr;
    }
    .code-pane {
      border-right: none;
      border-bottom: 1px solid var(--border-subtle);
    }
    .gallery-grid {
      grid-template-columns: 1fr;
    }
    .list-row {
      grid-template-columns: 1fr;
      gap: 6px;
    }
    .b-1 { top: 20px; left: 16px; }
    .b-2 { top: 118px; left: 50%; transform: translateX(-50%); }
    .b-3 { top: 214px; right: 16px; }
    .b-minimap { display: none; }
  }
</style>
