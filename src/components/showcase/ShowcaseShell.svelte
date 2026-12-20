<script lang="ts">
  import type { Snippet } from "svelte";
  import BrandMark from "../BrandMark.svelte";
  import ScIcon from "./ScIcon.svelte";
  import type { ScIconName } from "./icons";

  export interface ShellRow {
    id: string;
    label: string;
    kind: "doc" | "globe" | "board";
    color?: string;
    active?: boolean;
    /** Set to false for decorative rows when other rows navigate somewhere. */
    interactive?: boolean;
  }

  interface Props {
    tabLabel: string;
    tabIcon?: ScIconName;
    tabColor?: string;
    tabEmoji?: string;
    spaceName: string;
    liveFolder?: boolean;
    folderLabel: string;
    folderCount?: number;
    rows: ShellRow[];
    onRowSelect?: (id: string) => void;
    activeTool?: "layers" | null;
    onRefresh?: () => void;
    refreshing?: boolean;
    /** Narrower sidebar + typography for side-by-side layouts. */
    compact?: boolean;
    children: Snippet;
  }

  let {
    tabLabel,
    tabIcon = "file-text",
    tabColor = "#3b82f6",
    tabEmoji,
    spaceName,
    liveFolder = false,
    folderLabel,
    folderCount,
    rows,
    onRowSelect,
    activeTool = null,
    onRefresh,
    refreshing = false,
    compact = false,
    children,
  }: Props = $props();
</script>

<div class={{ "sc-shell": true, compact }}>
  <header class="topbar" aria-hidden="true">
    <div class="tb-left">
      <span class="app-logo"><BrandMark size={22} showWordmark={false} /></span>
      <span class="tb-caret"><ScIcon name="caret" size={13} /></span>
      <span class="tb-ic"><ScIcon name="panel" size={16} /></span>
      <span class="tb-ic dim tb-hide-sm"><ScIcon name="back" size={16} /></span>
      <span class="tb-ic dim tb-hide-sm"><ScIcon name="forward" size={16} /></span>
      <span class="tb-ic"><ScIcon name="search" size={16} /></span>
      <span class="tb-ic tb-hide-xs"><ScIcon name="settings" size={16} /></span>
    </div>

    <div class="tab">
      {#if tabEmoji}
        <span class="tab-emoji">{tabEmoji}</span>
      {:else}
        <span class="tab-ic" style:color={tabColor}><ScIcon name={tabIcon} size={14} stroke={1.9} /></span>
      {/if}
      <span class="tab-title">{tabLabel}</span>
    </div>

    <span class="tb-plus"><ScIcon name="plus" size={16} /></span>

    <div class="tb-controls">
      <ScIcon name="minus" size={13} />
      <span class="tb-square"></span>
      <ScIcon name="x" size={13} />
    </div>
  </header>

  <div class="window-body">
    <aside class="sidebar" aria-label={onRowSelect ? `${spaceName} files` : undefined}>
      <div class="space-head">
        <span class="space-title">{spaceName}</span>
        {#if liveFolder && onRefresh}
          <button
            type="button"
            class={{ "space-refresh": true, spinning: refreshing }}
            title="Auto-sync active — click to refresh folder from disk"
            aria-label="Refresh folder from disk"
            onclick={onRefresh}
          >
            <ScIcon name="refresh" size={13} />
          </button>
        {/if}
      </div>

      <div class="side-tools" aria-hidden="true">
        <span class="side-ic"><ScIcon name="file-text" size={15} /></span>
        <span class="side-ic"><ScIcon name="download" size={15} /></span>
        <span class={{ "side-ic": true, "tool-active": activeTool === "layers" }}>
          <ScIcon name="layers" size={15} />
        </span>
        <span class="side-ic"><ScIcon name="filter" size={15} /></span>
        <span class="side-ic"><ScIcon name="archive" size={15} /></span>
      </div>

      <div class="folder-row" aria-hidden="true">
        <span class="folder-caret"><ScIcon name="caret" size={12} /></span>
        <svg class="folder-glyph" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 7a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" fill="#f2b53d" />
        </svg>
        <span class="folder-name">{folderLabel}</span>
        {#if folderCount !== undefined}
          <span class="folder-count">{folderCount}</span>
        {/if}
      </div>

      <ul class="doc-list">
        {#each rows as row (row.id)}
          <li>
            {#if onRowSelect && row.interactive !== false}
              <button
                type="button"
                class={{ "doc-row": true, active: row.active }}
                aria-current={row.active ? "page" : undefined}
                title={row.label}
                onclick={() => onRowSelect(row.id)}
              >
                {#if row.kind === "globe"}
                  <span class="row-globe" aria-hidden="true">🌍</span>
                {:else if row.kind === "board"}
                  <span class="row-board" style:background={row.color ?? "#2dd4bf"} aria-hidden="true">
                    <ScIcon name="board" size={10} stroke={2.2} />
                  </span>
                {:else}
                  <span class="row-doc" style:color={row.color ?? "#5b9cf6"} aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M6 2h7.5L18 6.5V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="currentColor" /><path d="M13.5 2v4.5H18" fill="rgba(0,0,0,0.22)" /></svg>
                  </span>
                {/if}
                <span class="doc-label">{row.label}</span>
              </button>
            {:else}
              <div class={{ "doc-row": true, active: row.active }} title={row.label}>
                {#if row.kind === "globe"}
                  <span class="row-globe" aria-hidden="true">🌍</span>
                {:else if row.kind === "board"}
                  <span class="row-board" style:background={row.color ?? "#2dd4bf"} aria-hidden="true">
                    <ScIcon name="board" size={10} stroke={2.2} />
                  </span>
                {:else}
                  <span class="row-doc" style:color={row.color ?? "#5b9cf6"} aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M6 2h7.5L18 6.5V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="currentColor" /><path d="M13.5 2v4.5H18" fill="rgba(0,0,0,0.22)" /></svg>
                  </span>
                {/if}
                <span class="doc-label">{row.label}</span>
                {#if row.active}
                  <span class="row-dots" aria-hidden="true">···</span>
                {/if}
              </div>
            {/if}
          </li>
        {/each}
      </ul>
    </aside>

    <div class="pane">
      {@render children()}
    </div>
  </div>
</div>

<style>
  .sc-shell {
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
    --sc-blue: #3b82f6;

    container: sc-shell / inline-size;
    position: relative;
    width: 100%;
    background: var(--sc-bg);
    color: var(--sc-text);
    font-family: var(--font-sans);
    line-height: 1.5;
    text-align: left;
    user-select: none;
    overflow: hidden;
    border-radius: inherit;
  }

  :global([data-theme="dark"]) .sc-shell {
    --sc-bg: #171a18;
    --sc-sidebar: #141715;
    --sc-pane: #101311;
    --sc-border: rgba(255, 255, 255, 0.08);
    --sc-border-strong: rgba(255, 255, 255, 0.22);
    --sc-text: #f1f4f2;
    --sc-text-soft: #c3cac5;
    --sc-muted: #88918b;
    --sc-icon: #a3aba6;
    --sc-hover: rgba(255, 255, 255, 0.05);
    --sc-selected: #222724;
    --sc-tab: #222624;
    --sc-blue: #60a5fa;
  }

  /* ---------- Top bar ---------- */
  .topbar {
    height: 46px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 16px 0 18px;
    background: var(--sc-bg);
  }

  .tb-left {
    display: flex;
    align-items: center;
    gap: 11px;
    color: var(--sc-icon);
    flex-shrink: 0;
  }

  .app-logo {
    display: inline-flex;
    align-items: center;
    margin-right: 1px;
  }

  .tb-caret {
    display: inline-flex;
    margin-left: -5px;
  }

  .tb-ic {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .tb-ic.dim {
    opacity: 0.38;
  }

  .tab {
    height: 32px;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    margin-left: 6px;
    padding: 0 14px 0 10px;
    border-radius: 8px;
    background: var(--sc-tab);
    color: var(--sc-text);
    font-size: 13px;
    font-weight: 550;
    letter-spacing: -0.005em;
    white-space: nowrap;
    overflow: hidden;
    max-width: 300px;
    flex-shrink: 1;
    min-width: 0;
  }

  .tab-ic {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  .tab-emoji {
    font-size: 13px;
    line-height: 1;
    flex-shrink: 0;
  }

  .tab-title {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tb-plus {
    margin-left: 2px;
    color: var(--sc-icon);
    flex-shrink: 0;
    display: inline-flex;
  }

  .tb-controls {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 16px;
    color: var(--sc-icon);
    flex-shrink: 0;
    padding-right: 2px;
  }

  .tb-square {
    width: 11px;
    height: 11px;
    border: 1.3px solid currentColor;
    border-radius: 2px;
  }

  /* ---------- Body ---------- */
  .window-body {
    display: flex;
    align-items: stretch;
    min-height: 0;
  }

  .sidebar {
    width: var(--sc-sidebar-w, 250px);
    flex-shrink: 0;
    padding: 14px 14px 22px 16px;
    background: var(--sc-sidebar);
    color: var(--sc-text-soft);
  }

  .sc-shell.compact {
    --sc-sidebar-w: 198px;
  }

  .sc-shell.compact .sidebar {
    padding: 12px 10px 18px 12px;
  }

  .sc-shell.compact .space-title {
    font-size: 13px;
  }

  .sc-shell.compact .side-tools {
    gap: 8px;
    margin: 9px 0 11px;
  }

  .sc-shell.compact .side-ic {
    width: 21px;
    height: 21px;
  }

  .sc-shell.compact .folder-row {
    font-size: 11.5px;
    gap: 4px;
  }

  .sc-shell.compact .doc-row {
    min-height: 27px;
    padding: 0 5px 0 7px;
    gap: 5px;
    font-size: 11px;
  }

  .sc-shell.compact .row-doc {
    width: 13px;
    height: 13px;
  }

  .space-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 0 4px 0 2px;
    min-height: 24px;
  }

  .space-title {
    font-size: 14.5px;
    font-weight: 650;
    letter-spacing: -0.015em;
    color: var(--sc-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .space-refresh {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    padding: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--sc-muted);
    transition: background 120ms ease, color 120ms ease;
  }

  .space-refresh:hover {
    background: var(--sc-hover);
    color: var(--sc-text);
  }

  .space-refresh.spinning :global(svg) {
    animation: sc-spin 700ms linear infinite;
  }

  @keyframes sc-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .side-tools {
    display: flex;
    align-items: center;
    gap: 13px;
    margin: 11px 0 14px;
    padding-left: 2px;
    color: var(--sc-icon);
  }

  .side-ic {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: 6px;
  }

  .side-ic.tool-active {
    background: var(--sc-selected);
    color: var(--sc-text);
  }

  .folder-row {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 28px;
    padding: 0 4px 0 2px;
    margin-bottom: 4px;
    border-radius: 6px;
    color: var(--sc-text);
    font-size: 12.5px;
    font-weight: 600;
    letter-spacing: -0.005em;
  }

  .folder-caret {
    display: inline-flex;
    color: var(--sc-muted);
  }

  .folder-glyph {
    width: 17px;
    height: 17px;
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
    font-size: 11px;
    font-weight: 500;
    color: var(--sc-muted);
  }

  .doc-list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .doc-row {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 7px;
    min-height: 29px;
    padding: 0 8px 0 10px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--sc-text-soft);
    font-family: inherit;
    font-size: 12px;
    font-weight: 450;
    line-height: 1.25;
    text-align: left;
    transition: background 120ms ease, color 120ms ease;
  }

  button.doc-row {
    cursor: pointer;
  }

  button.doc-row:hover {
    background: var(--sc-hover);
    color: var(--sc-text);
  }

  .doc-row.active {
    background: var(--sc-selected);
    color: var(--sc-text);
    font-weight: 600;
  }

  .row-doc {
    width: 15px;
    height: 15px;
    flex-shrink: 0;
    display: inline-flex;
  }

  .row-doc :global(svg) {
    width: 100%;
    height: 100%;
  }

  .row-globe {
    width: 15px;
    font-size: 13px;
    line-height: 1;
    flex-shrink: 0;
    text-align: center;
  }

  .row-board {
    width: 16px;
    height: 16px;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    flex-shrink: 0;
  }

  .doc-label {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .row-dots {
    margin-left: auto;
    color: var(--sc-muted);
    font-size: 12px;
    letter-spacing: 0.02em;
    flex-shrink: 0;
  }

  /* ---------- Pane ---------- */
  .pane {
    position: relative;
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    background: var(--sc-pane);
    border-top-left-radius: 14px;
    box-shadow: inset 1px 1px 0 0 var(--sc-border);
    overflow: hidden;
  }

  /* ---------- Responsive (container queries) ---------- */
  @container sc-shell (max-width: 620px) {
    .sidebar {
      display: none;
    }
  }

  @container sc-shell (max-width: 640px) {
    .topbar {
      height: 42px;
      padding: 0 10px 0 12px;
      gap: 6px;
    }

    .tb-left {
      gap: 9px;
    }

    .tb-hide-sm {
      display: none;
    }

    .tab {
      height: 30px;
      max-width: 56cqw;
      padding: 0 10px 0 8px;
      font-size: 12px;
    }

    .tb-controls {
      display: none;
    }
  }

  @container sc-shell (max-width: 400px) {
    .tb-hide-xs {
      display: none;
    }
  }
</style>
