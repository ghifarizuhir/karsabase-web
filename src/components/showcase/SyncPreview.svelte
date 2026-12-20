<script lang="ts">
  import { onDestroy, tick } from "svelte";
  import ShowcaseShell, { type ShellRow } from "./ShowcaseShell.svelte";
  import NoteBody from "./NoteBody.svelte";
  import ScIcon from "./ScIcon.svelte";
  import type { ScIconName } from "./icons";
  import { SYNC_FILES, SYNC_FOLDER } from "../../data/showcase";
  import { propString, splitFrontmatter, toggleTodoLine } from "../../lib/markdownLite";

  type TabId = "collections" | "notes" | "board" | "sync";

  interface Props {
    onNavigate?: (tab: TabId) => void;
  }

  let { onNavigate }: Props = $props();

  interface TypeVisual {
    color: string;
    icon: ScIconName;
    emoji: string;
  }

  const TYPE_VISUALS: Record<string, TypeVisual> = {
    task: { color: "#4ade80", icon: "check-square", emoji: "🎯" },
    spec: { color: "#a78bfa", icon: "file-text", emoji: "📐" },
    note: { color: "#fbbf24", icon: "sticky-note", emoji: "🗒️" },
    adr: { color: "#60a5fa", icon: "scale", emoji: "📜" },
    decision: { color: "#60a5fa", icon: "scale", emoji: "📜" },
    page: { color: "#60a5fa", icon: "file-text", emoji: "📄" },
  };
  const FALLBACK_VISUAL: TypeVisual = { color: "#a78bfa", icon: "file-text", emoji: "📝" };

  const ORIGINALS: Record<string, string> = Object.fromEntries(
    SYNC_FILES.map((file) => [file.path, file.content])
  );

  const FILE_COLORS: Record<string, string> = Object.fromEntries(
    SYNC_FILES.map((file) => {
      const kind = propString(splitFrontmatter(file.content).props, "type").trim().toLowerCase();
      return [file.path, (TYPE_VISUALS[kind] ?? FALLBACK_VISUAL).color];
    })
  );

  function baseName(path: string): string {
    const parts = path.split("/");
    return parts[parts.length - 1] ?? path;
  }

  let contents = $state<Record<string, string>>({ ...ORIGINALS });
  let activePath = $state(SYNC_FILES[0].path);

  let syncing = $state(false);
  let toast = $state("");
  let toastTone = $state<"sync" | "save">("sync");

  let toastTimer: ReturnType<typeof setTimeout> | null = null;
  let syncTimer: ReturnType<typeof setTimeout> | null = null;

  let editorScrollEl = $state<HTMLDivElement | null>(null);
  let editorInputEl = $state<HTMLTextAreaElement | null>(null);

  let activeContent = $derived(contents[activePath] ?? "");
  let modified = $derived(activeContent !== ORIGINALS[activePath]);
  let lineCount = $derived(Math.max(1, activeContent.split("\n").length));
  let parsed = $derived(splitFrontmatter(activeContent));

  let title = $derived(propString(parsed.props, "title").trim() || baseName(activePath));
  let typeName = $derived(propString(parsed.props, "type").trim() || "Note");
  let status = $derived(propString(parsed.props, "status").trim());
  let priority = $derived(propString(parsed.props, "priority").trim());
  let tags = $derived.by(() => {
    const raw = parsed.props.tags;
    if (Array.isArray(raw)) return raw;
    return raw ? [raw] : [];
  });
  let visual = $derived(TYPE_VISUALS[typeName.toLowerCase()] ?? FALLBACK_VISUAL);

  let rows = $derived<ShellRow[]>(
    SYNC_FILES.map((file) => ({
      id: file.path,
      label: baseName(file.path),
      kind: "doc",
      color: FILE_COLORS[file.path],
      active: file.path === activePath,
    }))
  );

  function notify(message: string, tone: "sync" | "save" = "sync") {
    toast = message;
    toastTone = tone;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast = "";
      toastTimer = null;
    }, 1900);
  }

  function pulseSync() {
    syncing = true;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncing = false;
      syncTimer = null;
    }, 420);
  }

  function handleInput(value: string) {
    contents[activePath] = value;
    pulseSync();
    notify(`Synced from disk · ${baseName(activePath)}`, "sync");
  }

  function handleToggleTodo(line: number) {
    contents[activePath] = toggleTodoLine(activeContent, line);
    notify(`Saved to disk · ${baseName(activePath)}`, "save");
  }

  function resetFile() {
    contents[activePath] = ORIGINALS[activePath];
    pulseSync();
    notify(`Reverted ${baseName(activePath)} to the original file`, "sync");
  }

  function handleRefresh() {
    pulseSync();
    notify(`Folder re-synced · ${SYNC_FOLDER}/`, "sync");
  }

  function selectFile(path: string) {
    if (path === activePath) return;
    activePath = path;
    toast = "";
    void tick().then(() => {
      if (editorScrollEl) editorScrollEl.scrollTop = 0;
    });
  }

  function onEditorKeydown(event: KeyboardEvent) {
    if (event.key !== "Tab" || !editorInputEl) return;
    event.preventDefault();
    const indent = "  ";
    const start = editorInputEl.selectionStart ?? 0;
    const end = editorInputEl.selectionEnd ?? start;
    const value = editorInputEl.value;
    const next = value.slice(0, start) + indent + value.slice(end);
    handleInput(next);
    void tick().then(() => {
      editorInputEl?.setSelectionRange(start + indent.length, start + indent.length);
    });
  }

  onDestroy(() => {
    if (toastTimer) clearTimeout(toastTimer);
    if (syncTimer) clearTimeout(syncTimer);
  });
</script>

<div class="sync-stage">
  <div class="sync-files" role="group" aria-label="Files in the linked folder">
    {#each SYNC_FILES as file (file.path)}
      <button
        type="button"
        class={{ "sync-file": true, active: file.path === activePath }}
        aria-pressed={file.path === activePath}
        onclick={() => selectFile(file.path)}
      >
        <span class="sync-file-dot" style:background={FILE_COLORS[file.path]}></span>
        <span>{baseName(file.path)}</span>
      </button>
    {/each}
  </div>

  <div class="sync-grid">
    <section class="editor-window" aria-label="Markdown file on disk">
      <header class="ed-head">
        <span class="ed-icon" aria-hidden="true"><ScIcon name="code" size={13} /></span>
        <span class="ed-label">On disk</span>
        <span class="ed-sep" aria-hidden="true">/</span>
        <span class="ed-path" title="{SYNC_FOLDER}/{activePath}">{SYNC_FOLDER} / {activePath}</span>
        <span class="ed-tag">.md</span>
      </header>

      <div class="ed-body" bind:this={editorScrollEl}>
        <div class="ed-gutter" aria-hidden="true">
          {#each Array.from({ length: lineCount }) as _, i (i)}
            <span>{i + 1}</span>
          {/each}
        </div>
        <textarea
          bind:this={editorInputEl}
          class="ed-textarea"
          aria-label="Edit {activePath} markdown file"
          value={activeContent}
          rows={lineCount}
          wrap="off"
          spellcheck="false"
          autocapitalize="off"
          autocomplete="off"
          autocorrect="off"
          oninput={(event) => handleInput(event.currentTarget.value)}
          onkeydown={onEditorKeydown}
        ></textarea>
      </div>

      <footer class="ed-foot">
        <span class="ed-foot-hint">Edits here sync to karsabase automatically</span>
        <span class="ed-foot-right">
          {#if modified}
            <button type="button" class="ed-reset" onclick={resetFile}>Reset file</button>
          {/if}
          <span class={{ "ed-state": true, syncing }}>
            {#if syncing}
              <ScIcon name="sync" size={12} />
              <span>Syncing…</span>
            {:else}
              <span class="ed-dot" aria-hidden="true"></span>
              <span>Watching</span>
            {/if}
          </span>
        </span>
      </footer>
    </section>

    <div class="sync-app">
      <ShowcaseShell
        tabLabel={title}
        tabIcon={visual.icon}
        tabColor={visual.color}
        spaceName="Launch Demo"
        liveFolder={true}
        onRefresh={handleRefresh}
        refreshing={syncing}
        folderLabel={SYNC_FOLDER}
        folderCount={SYNC_FILES.length}
        {rows}
        onRowSelect={selectFile}
        compact={true}
      >
        <div class="sync-doc">
          <div class="sync-doc-tools" aria-hidden="true">
            <span><ScIcon name="info" size={15} /></span>
            <span><ScIcon name="more" size={15} /></span>
          </div>

          <article class="task-doc">
            <div class="td-emoji" aria-hidden="true">{visual.emoji}</div>
            <h2 class="td-title">{title}</h2>
            <div class="td-meta">
              <span class="td-type" style={`--tc:${visual.color}`}>
                <ScIcon name={visual.icon} size={13} stroke={1.9} />
                <span>{typeName}</span>
              </span>
              {#if status}
                <span class="td-dot" aria-hidden="true">·</span>
                <span class="td-pill">{status}</span>
              {/if}
              {#if priority}
                <span class="td-dot" aria-hidden="true">·</span>
                <span class="td-pill">{priority}</span>
              {/if}
              {#if tags.length > 0}
                <span class="td-dot" aria-hidden="true">·</span>
                <span class="td-tags">{tags.map((tag) => `#${tag}`).join(" ")}</span>
              {/if}
            </div>

            <div class="td-body">
              {#if parsed.body.trim()}
                <NoteBody source={activeContent} skipLeadingH1={true} onToggleTodo={handleToggleTodo} />
              {:else}
                <p class="doc-empty">
                  This file has no body yet. Add Markdown on the left and it appears here.
                </p>
              {/if}
            </div>
          </article>

          {#if toast}
            <div class="sync-toast" role="status">
              {#if toastTone === "save"}
                <ScIcon name="check" size={13} />
              {:else}
                <ScIcon name="sync" size={13} />
              {/if}
              <span>{toast}</span>
            </div>
          {/if}
        </div>
      </ShowcaseShell>
    </div>
  </div>

  <p class="sync-tip">
    Try changing <code>status</code> in the frontmatter or ticking a checklist box on the right — both
    sides stay in sync. Click any file in the list to switch documents.
  </p>
</div>

<style>
  .sync-stage {
    --sc-bg: #eff0ee;
    --sc-sidebar: #f3f4f2;
    --sc-pane: #ffffff;
    --sc-border: rgba(15, 20, 16, 0.08);
    --sc-border-strong: rgba(15, 20, 16, 0.18);
    --sc-text: #17191b;
    --sc-text-soft: #343a3f;
    --sc-muted: #70777d;
    --sc-icon: #464c52;
    --sc-hover: rgba(15, 20, 16, 0.045);
    --sc-selected: #e4e7e5;
    --sc-tab: #e4e6e4;

    container: sync-stage / inline-size;
    padding: 14px;
    background-color: var(--sc-bg);
    background-image: radial-gradient(var(--grid-dot) 1px, transparent 1px);
    background-size: 18px 18px;
    font-family: var(--font-sans);
    color: var(--sc-text);
  }

  :global([data-theme="dark"]) .sync-stage {
    --sc-bg: #0f1210;
    --sc-sidebar: #141715;
    --sc-pane: #101311;
    --sc-border: rgba(255, 255, 255, 0.08);
    --sc-border-strong: rgba(255, 255, 255, 0.2);
    --sc-text: #f1f4f2;
    --sc-text-soft: #c3cac5;
    --sc-muted: #88918b;
    --sc-icon: #a3aba6;
    --sc-hover: rgba(255, 255, 255, 0.05);
    --sc-selected: #222724;
    --sc-tab: #222624;
  }

  /* File switcher shown only when the sidebar is hidden on small screens */
  .sync-files {
    display: none;
  }

  .sync-file {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 30px;
    padding: 0 10px;
    border-radius: 999px;
    border: 1px solid var(--sc-border);
    background: var(--sc-pane);
    color: var(--sc-text-soft);
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
  }

  .sync-file.active {
    background: var(--sc-text);
    border-color: var(--sc-text);
    color: var(--sc-pane);
  }

  .sync-file-dot {
    width: 6px;
    height: 6px;
    border-radius: 2px;
    flex-shrink: 0;
  }

  .sync-file:focus-visible {
    outline: 2px solid #3b82f6;
    outline-offset: 2px;
  }

  .sync-grid {
    display: grid;
    grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr);
    gap: 14px;
    align-items: stretch;
  }

  /* ---------- Left: file on disk ---------- */
  .editor-window {
    display: flex;
    flex-direction: column;
    min-width: 0;
    height: 100%;
    border-radius: 14px;
    overflow: hidden;
    background: #141620;
    border: 1px solid rgba(15, 20, 16, 0.22);
    box-shadow:
      0 18px 40px -24px rgba(15, 20, 16, 0.45),
      0 2px 4px rgba(15, 20, 16, 0.08);
    color: #c8d3f5;
  }

  :global([data-theme="dark"]) .editor-window {
    border-color: rgba(255, 255, 255, 0.1);
    box-shadow:
      0 22px 44px -22px rgba(0, 0, 0, 0.6),
      0 2px 4px rgba(0, 0, 0, 0.3);
  }

  .ed-head {
    display: flex;
    align-items: center;
    gap: 7px;
    height: 46px;
    padding: 0 12px;
    flex-shrink: 0;
    background: #1a1d2a;
    border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  }

  .ed-icon {
    width: 22px;
    height: 22px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(122, 162, 247, 0.16);
    color: #7aa2f7;
    flex-shrink: 0;
  }

  .ed-label {
    font-size: 12px;
    font-weight: 600;
    color: #e6ecff;
    white-space: nowrap;
  }

  .ed-sep {
    font-size: 11px;
    color: #4b5575;
  }

  .ed-path {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: var(--font-mono);
    font-size: 11px;
    color: #9aa6cf;
  }

  .ed-tag {
    flex-shrink: 0;
    padding: 1px 5px;
    border-radius: 4px;
    font-family: var(--font-mono);
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: #7aa2f7;
    background: rgba(122, 162, 247, 0.12);
    border: 1px solid rgba(122, 162, 247, 0.25);
  }

  .ed-body {
    flex: 1;
    min-height: 0;
    display: flex;
    align-items: flex-start;
    padding: 12px 0;
    overflow: auto;
    background: #141620;
    scrollbar-width: thin;
    scrollbar-color: #333c58 transparent;
  }

  .ed-gutter {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    flex-shrink: 0;
    min-width: 34px;
    padding: 0 8px 0 8px;
    margin-right: 8px;
    border-right: 1px solid rgba(255, 255, 255, 0.06);
    color: #4b5575;
    font-family: var(--font-mono);
    font-size: 11px;
    line-height: 1.62;
    font-variant-numeric: tabular-nums;
    user-select: none;
  }

  .ed-textarea {
    flex: 1;
    min-width: 0;
    display: block;
    padding: 0 12px 0 2px;
    margin: 0;
    border: 0;
    outline: none;
    resize: none;
    overflow-x: auto;
    overflow-y: hidden;
    background: transparent;
    color: #c8d3f5;
    font-family: var(--font-mono);
    font-size: 11px;
    line-height: 1.62;
    white-space: pre;
    tab-size: 2;
    caret-color: #7aa2f7;
    user-select: text;
  }

  .ed-textarea::selection {
    background: rgba(122, 162, 247, 0.32);
  }

  .ed-foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 10px;
    min-height: 38px;
    padding: 6px 12px;
    flex-shrink: 0;
    background: #10121b;
    border-top: 1px solid rgba(255, 255, 255, 0.07);
    font-size: 11px;
    color: #7b86ad;
  }

  .ed-foot-hint {
    min-width: 0;
    flex: 1 1 150px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ed-foot-right {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
  }

  .ed-state {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    font-weight: 500;
    color: #9ece6a;
    white-space: nowrap;
  }

  .ed-state.syncing {
    color: #e0af68;
  }

  .ed-state.syncing :global(svg) {
    animation: ed-spin 700ms linear infinite;
  }

  .ed-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #9ece6a;
    box-shadow: 0 0 0 3px rgba(158, 206, 106, 0.16);
  }

  .ed-reset {
    height: 24px;
    padding: 0 8px;
    border-radius: 5px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: rgba(255, 255, 255, 0.05);
    color: #c8d3f5;
    font-family: inherit;
    font-size: 10.5px;
    font-weight: 500;
    cursor: pointer;
  }

  .ed-reset:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  .ed-textarea:focus-visible,
  .ed-reset:focus-visible {
    outline: 2px solid #7aa2f7;
    outline-offset: -2px;
  }

  @keyframes ed-spin {
    to {
      transform: rotate(360deg);
    }
  }

  /* ---------- Right: karsabase app window ---------- */
  .sync-app {
    display: flex;
    min-width: 0;
    border-radius: 14px;
    overflow: hidden;
    background: var(--sc-pane);
    border: 1px solid var(--sc-border);
    box-shadow:
      0 18px 40px -24px rgba(15, 20, 16, 0.35),
      0 2px 5px rgba(15, 20, 16, 0.06);
  }

  :global([data-theme="dark"]) .sync-app {
    box-shadow:
      0 22px 44px -22px rgba(0, 0, 0, 0.55),
      0 2px 5px rgba(0, 0, 0, 0.25);
  }

  .sync-app :global(.sc-shell) {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  .sync-app :global(.sc-shell > .window-body) {
    flex: 1;
  }

  .sync-app :global(.sc-shell .pane) {
    border-top-left-radius: 12px;
  }

  .sync-doc {
    position: relative;
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
  }

  .sync-doc-tools {
    display: flex;
    justify-content: flex-end;
    gap: 5px;
    padding: 8px 10px 0;
    color: var(--sc-icon);
  }

  .sync-doc-tools span {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
  }

  .task-doc {
    flex: 1;
    width: 100%;
    max-width: 560px;
    margin: 0 auto;
    padding: 2px 24px 30px;
    user-select: text;
  }

  .td-emoji {
    font-size: 30px;
    line-height: 1;
    margin-bottom: 8px;
    user-select: none;
  }

  .td-title {
    margin: 0 0 6px;
    font-size: 25px;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.14;
    color: var(--sc-text);
  }

  .td-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
    margin-bottom: 16px;
    font-size: 12px;
    color: var(--sc-muted);
  }

  .td-type {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-weight: 600;
    color: color-mix(in srgb, var(--tc) 52%, #0c120e);
  }

  :global([data-theme="dark"]) .td-type {
    color: color-mix(in srgb, var(--tc) 78%, #ffffff);
  }

  .td-pill {
    color: var(--sc-text-soft);
    font-weight: 500;
  }

  .td-dot {
    opacity: 0.55;
  }

  .td-tags {
    font-family: var(--font-mono);
    font-size: 10.5px;
    color: var(--sc-muted);
  }

  .td-body {
    min-width: 0;
  }

  .doc-empty {
    margin: 0;
    font-size: 13px;
    color: var(--sc-muted);
  }

  .sync-toast {
    position: absolute;
    left: 50%;
    bottom: 14px;
    transform: translateX(-50%);
    z-index: 5;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    width: max-content;
    max-width: calc(100% - 28px);
    padding: 7px 12px;
    border-radius: 9px;
    background: #17191b;
    color: #f3f5f3;
    font-size: 11.5px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
    animation: toast-in 180ms cubic-bezier(0.2, 0, 0, 1);
  }

  :global([data-theme="dark"]) .sync-toast {
    background: #f1f4f2;
    color: #141715;
  }

  .sync-toast span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @keyframes toast-in {
    from {
      opacity: 0;
      transform: translate(-50%, 6px);
    }
    to {
      opacity: 1;
      transform: translate(-50%, 0);
    }
  }

  /* ---------- Tip under the two panes ---------- */
  .sync-tip {
    margin: 12px 2px 0;
    font-size: 12.5px;
    line-height: 1.55;
    color: var(--sc-text-soft);
  }

  .sync-tip code {
    font-family: var(--font-mono);
    font-size: 0.9em;
    padding: 1px 5px;
    border-radius: 4px;
    background: color-mix(in srgb, var(--sc-text) 8%, transparent);
    color: var(--sc-text);
  }

  /* ---------- Responsive ---------- */
  @container sync-stage (max-width: 880px) {
    .sync-grid {
      grid-template-columns: minmax(0, 1fr);
    }

    .editor-window {
      height: 370px;
    }

    .sync-app {
      min-height: 0;
    }
  }

  @media (max-width: 760px) {
    .sync-files {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      margin-bottom: 10px;
      padding-bottom: 2px;
      scrollbar-width: none;
    }

    .sync-files::-webkit-scrollbar {
      display: none;
    }
  }

  @media (max-width: 640px) {
    .sync-stage {
      padding: 10px;
    }

    .sync-grid {
      gap: 10px;
    }

    .editor-window {
      height: 330px;
    }

    .td-title {
      font-size: 21px;
    }

    .task-doc {
      padding: 2px 16px 26px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sync-toast {
      animation: none;
    }

    .ed-state.syncing :global(svg) {
      animation: none;
    }
  }
</style>
