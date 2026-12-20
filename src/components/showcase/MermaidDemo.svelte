<script lang="ts">
  import { onDestroy, tick } from "svelte";
  import ScIcon from "./ScIcon.svelte";
  import {
    detectDiagramType,
    renderMermaid,
    type MermaidRenderResult,
  } from "../../lib/mermaidRenderer";

  type ViewMode = "code" | "split" | "preview";
  type ZoomMode = "fit" | "manual";

  interface Props {
    source?: string;
    title?: string;
  }

  let { source = $bindable(""), title = $bindable("") }: Props = $props();

  const ZOOM_STEP = 25;
  const ZOOM_MIN = 50;
  const ZOOM_MAX = 250;
  const DEBOUNCE_MS = 240;

  let viewMode = $state<ViewMode>("preview");
  let zoomMode = $state<ZoomMode>("fit");
  let zoomPercent = $state(100);
  let expanded = $state(false);
  let copied = $state(false);

  let rendered = $state<MermaidRenderResult | null>(null);
  let renderError = $state<string | null>(null);
  let isRendering = $state(false);

  let textareaEl = $state<HTMLTextAreaElement | null>(null);
  let copyTimer: ReturnType<typeof setTimeout> | null = null;
  let renderTimer: ReturnType<typeof setTimeout> | null = null;

  let reqId = 0;
  let lastKey = "";

  let diagramType = $derived(detectDiagramType(source));
  let lineCount = $derived(Math.max(1, source.split("\n").length));

  async function runRender(src: string) {
    const id = ++reqId;
    const trimmed = src.trim();
    if (!trimmed) {
      rendered = null;
      renderError = null;
      isRendering = false;
      return;
    }
    isRendering = true;
    try {
      const result = await renderMermaid(trimmed);
      if (id !== reqId) return;
      rendered = result;
      renderError = null;
    } catch (error) {
      if (id !== reqId) return;
      renderError =
        error instanceof Error && error.message
          ? error.message
          : "Invalid Mermaid syntax.";
    } finally {
      if (id === reqId) isRendering = false;
    }
  }

  $effect(() => {
    const src = source;
    if (src === lastKey) return;
    const initial = lastKey === "";
    lastKey = src;

    if (renderTimer) {
      clearTimeout(renderTimer);
      renderTimer = null;
    }

    if (initial) {
      void runRender(src);
      return;
    }

    if (!src.trim()) {
      reqId += 1;
      rendered = null;
      renderError = null;
      isRendering = false;
      return;
    }

    renderTimer = setTimeout(() => {
      renderTimer = null;
      void runRender(src);
    }, DEBOUNCE_MS);
  });

  $effect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  });

  onDestroy(() => {
    reqId += 1;
    if (copyTimer) clearTimeout(copyTimer);
    if (renderTimer) clearTimeout(renderTimer);
  });

  async function setViewMode(next: ViewMode) {
    viewMode = next;
    if (next !== "preview") {
      await tick();
      textareaEl?.focus({ preventScroll: true });
    }
  }

  function zoomOut() {
    if (zoomMode === "fit") {
      zoomMode = "manual";
      zoomPercent = 75;
      return;
    }
    zoomPercent = Math.max(ZOOM_MIN, zoomPercent - ZOOM_STEP);
  }

  function zoomIn() {
    if (zoomMode === "fit") {
      zoomMode = "manual";
      zoomPercent = 125;
      return;
    }
    zoomPercent = Math.min(ZOOM_MAX, zoomPercent + ZOOM_STEP);
  }

  function toggleFitZoom() {
    if (zoomMode === "fit") {
      zoomMode = "manual";
      zoomPercent = 100;
    } else {
      zoomMode = "fit";
      zoomPercent = 100;
    }
  }

  async function copySource() {
    try {
      await navigator.clipboard.writeText(source);
    } catch {
      const helper = document.createElement("textarea");
      helper.value = source;
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      try {
        document.execCommand("copy");
      } catch {
        // Clipboard access can be blocked in embedded previews.
      }
      helper.remove();
    }
    copied = true;
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copied = false;
      copyTimer = null;
    }, 1600);
  }

  function handleCodeKeydown(event: KeyboardEvent) {
    if (event.key === "Tab" && textareaEl) {
      event.preventDefault();
      const indent = "  ";
      const start = textareaEl.selectionStart ?? 0;
      const end = textareaEl.selectionEnd ?? start;
      const value = textareaEl.value;
      source = value.slice(0, start) + indent + value.slice(end);
      void tick().then(() => {
        textareaEl?.setSelectionRange(start + indent.length, start + indent.length);
      });
    }
  }
</script>

<svelte:window
  onkeydown={(event) => {
    if (event.key === "Escape" && expanded) expanded = false;
  }}
/>

{#snippet editorCard(inModal: boolean)}
  <div class={{ "mmd-card": true, "in-modal": inModal }}>
    <div class="mmd-header">
      <div class="mmd-left">
        <span class="mmd-lang" aria-hidden="true">
          <span class="mmd-mark">M</span>
          <span class="mmd-lang-name">Mermaid</span>
          <ScIcon name="caret" size={11} />
        </span>
        <span class="mmd-badge">{diagramType}</span>
        <input
          class="mmd-title"
          type="text"
          placeholder="Add label..."
          aria-label="Diagram title"
          bind:value={title}
        />
      </div>

      <div class="mmd-right">
        <div class="mmd-modes" role="group" aria-label="Diagram view mode">
          <button
            type="button"
            class={{ "mmd-mode": true, active: viewMode === "code" }}
            aria-pressed={viewMode === "code"}
            title="Code view"
            onclick={() => void setViewMode("code")}
          >
            <ScIcon name="code" size={12} />
            <span>Code</span>
          </button>
          <button
            type="button"
            class={{ "mmd-mode": true, active: viewMode === "split" }}
            aria-pressed={viewMode === "split"}
            title="Split view"
            onclick={() => void setViewMode("split")}
          >
            <ScIcon name="columns" size={12} />
            <span>Split</span>
          </button>
          <button
            type="button"
            class={{ "mmd-mode": true, active: viewMode === "preview" }}
            aria-pressed={viewMode === "preview"}
            title="Preview diagram"
            onclick={() => void setViewMode("preview")}
          >
            <ScIcon name="eye" size={12} />
            <span>Preview</span>
          </button>
        </div>

        {#if !inModal}
          <button
            type="button"
            class="mmd-btn"
            title="Expand diagram editor"
            aria-label="Expand diagram editor"
            onclick={() => (expanded = true)}
          >
            <ScIcon name="maximize" size={12} />
            <span>Expand</span>
          </button>
        {/if}

        <button
          type="button"
          class={{ "mmd-btn": true, copied }}
          title="Copy Mermaid source"
          aria-label={copied ? "Copied Mermaid source" : "Copy Mermaid source"}
          onclick={copySource}
        >
          {#if copied}
            <ScIcon name="check" size={13} />
            <span>Copied</span>
          {:else}
            <ScIcon name="copy" size={12} />
            <span>Copy</span>
          {/if}
        </button>
      </div>
    </div>

    <div class={{ "mmd-body": true, split: viewMode === "split" }}>
      {#if viewMode === "code" || viewMode === "split"}
        <div class="mmd-code">
          <div class="mmd-gutter" aria-hidden="true">
            {#each Array.from({ length: lineCount }) as _, i (i)}
              <span>{i + 1}</span>
            {/each}
          </div>
          <textarea
            bind:this={textareaEl}
            class="mmd-textarea"
            aria-label="Mermaid diagram source"
            value={source}
            rows={lineCount}
            wrap="off"
            spellcheck="false"
            autocapitalize="off"
            autocomplete="off"
            autocorrect="off"
            oninput={(event) => {
              source = event.currentTarget.value;
            }}
            onkeydown={handleCodeKeydown}
          ></textarea>
        </div>
      {/if}

      {#if viewMode === "preview" || viewMode === "split"}
        <div class="mmd-preview">
          <div class={{ "mmd-canvas": true, stale: Boolean(renderError && rendered) }}>
            {#if rendered}
              <div
                class={{ "mmd-diagram": true, fit: zoomMode === "fit", manual: zoomMode === "manual" }}
                style={zoomMode === "manual"
                  ? `width:${Math.round((rendered.width * zoomPercent) / 100)}px`
                  : undefined}
              >
                {@html rendered.svg}
              </div>
            {:else if isRendering}
              <div class="mmd-empty">Rendering diagram…</div>
            {:else if !source.trim()}
              <div class="mmd-empty">Empty Mermaid diagram.</div>
            {:else if renderError}
              <div class="mmd-empty err">
                <ScIcon name="alert" size={16} />
                <span>Could not render diagram</span>
              </div>
            {/if}
          </div>

          {#if rendered}
            <div class="zoom-bar" role="group" aria-label="Diagram zoom">
              <button
                type="button"
                class="zoom-btn"
                title="Zoom out"
                aria-label="Zoom out"
                disabled={zoomMode === "manual" && zoomPercent <= ZOOM_MIN}
                onclick={zoomOut}
              >
                <ScIcon name="minus" size={12} />
              </button>
              <button
                type="button"
                class={{ "zoom-readout": true, "is-fit": zoomMode === "fit" }}
                title={zoomMode === "fit" ? "Reset to 100%" : "Fit to panel"}
                onclick={toggleFitZoom}
              >
                {zoomMode === "fit" ? "Fit" : `${zoomPercent}%`}
              </button>
              <button
                type="button"
                class="zoom-btn"
                title="Zoom in"
                aria-label="Zoom in"
                disabled={zoomMode === "manual" && zoomPercent >= ZOOM_MAX}
                onclick={zoomIn}
              >
                <ScIcon name="plus" size={12} />
              </button>
            </div>
          {/if}

          {#if renderError}
            <div class="mmd-error" role="status">
              <ScIcon name="alert" size={13} />
              <span>{renderError}</span>
            </div>
          {/if}
        </div>
      {/if}
    </div>
  </div>
{/snippet}

{@render editorCard(false)}

{#if expanded}
  <div class="mmd-modal" role="dialog" aria-modal="true" aria-label="Expanded Mermaid editor">
    <button
      type="button"
      class="mmd-modal-backdrop"
      aria-label="Close expanded editor"
      onclick={() => (expanded = false)}
    ></button>
    <div class="mmd-modal-panel">
      <div class="mmd-modal-head">
        <span class="mmd-modal-title">
          <span class="mmd-mark">M</span>
          <span>{title || "Mermaid diagram"}</span>
        </span>
        <button
          type="button"
          class="mmd-btn"
          onclick={() => (expanded = false)}
          aria-label="Close expanded editor"
        >
          <ScIcon name="x" size={14} />
          <span>Close</span>
        </button>
      </div>
      {@render editorCard(true)}
    </div>
  </div>
{/if}

<style>
  .mmd-card,
  .mmd-modal {
    --mmd-bg: #141620;
    --mmd-header: #1a1d2a;
    --mmd-fg: #c8d3f5;
    --mmd-soft: #9aa6cf;
    --mmd-muted: #7b86ad;
    --mmd-gutter: #4b5575;
    --mmd-line: rgba(255, 255, 255, 0.07);
    --mmd-accent: #7aa2f7;
  }

  .mmd-card {
    position: relative;
    border-radius: 10px;
    background: var(--mmd-bg);
    border: 1px solid rgba(15, 20, 16, 0.14);
    color: var(--mmd-fg);
    font-family: var(--font-sans);
    overflow: hidden;
    box-shadow: 0 1px 2px rgba(15, 20, 16, 0.08);
  }

  :global([data-theme="dark"]) .mmd-card {
    border-color: rgba(255, 255, 255, 0.1);
  }

  .mmd-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 6px 8px;
    min-height: 38px;
    padding: 6px 10px;
    background: var(--mmd-header);
    border-bottom: 1px solid var(--mmd-line);
  }

  .mmd-left,
  .mmd-right {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  .mmd-left {
    flex: 1 1 140px;
  }

  .mmd-lang {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 25px;
    padding: 0 6px;
    border-radius: 6px;
    color: var(--mmd-fg);
    font-size: 12px;
    font-weight: 600;
    flex-shrink: 0;
  }

  .mmd-mark {
    width: 16px;
    height: 16px;
    border-radius: 4px;
    background: #e8365d;
    color: #ffffff;
    font-size: 10px;
    font-weight: 800;
    line-height: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .mmd-badge {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--mmd-muted);
    flex-shrink: 0;
    white-space: nowrap;
  }

  .mmd-title {
    flex: 1;
    min-width: 66px;
    max-width: 230px;
    height: 25px;
    padding: 0 6px;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: var(--mmd-soft);
    font-family: inherit;
    font-size: 12px;
    outline: none;
  }

  .mmd-title:hover {
    background: rgba(255, 255, 255, 0.05);
  }

  .mmd-title:focus {
    background: rgba(255, 255, 255, 0.08);
    color: var(--mmd-fg);
  }

  .mmd-modes {
    display: inline-flex;
    align-items: center;
    padding: 2px;
    border-radius: 7px;
    background: rgba(0, 0, 0, 0.28);
    border: 1px solid rgba(255, 255, 255, 0.06);
  }

  .mmd-mode {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 22px;
    padding: 0 7px;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: var(--mmd-muted);
    font-family: inherit;
    font-size: 11px;
    font-weight: 500;
    cursor: pointer;
    transition: background 120ms ease, color 120ms ease;
  }

  .mmd-mode:hover {
    color: var(--mmd-fg);
  }

  .mmd-mode.active {
    background: rgba(255, 255, 255, 0.12);
    color: #eef2ff;
  }

  .mmd-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 25px;
    padding: 0 8px;
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.09);
    background: rgba(255, 255, 255, 0.04);
    color: var(--mmd-fg);
    font-family: inherit;
    font-size: 11.5px;
    cursor: pointer;
    transition: background 120ms ease, border-color 120ms ease, color 120ms ease;
    white-space: nowrap;
  }

  .mmd-btn:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  .mmd-btn.copied {
    color: #9ece6a;
    border-color: rgba(158, 206, 106, 0.4);
  }

  .mmd-mode:focus-visible,
  .mmd-btn:focus-visible,
  .zoom-btn:focus-visible,
  .zoom-readout:focus-visible {
    outline: 2px solid var(--mmd-accent);
    outline-offset: 1px;
  }

  .mmd-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  .mmd-body.split {
    grid-template-columns: minmax(210px, 0.9fr) minmax(240px, 1.1fr);
  }

  /* Code pane */
  .mmd-code {
    display: flex;
    align-items: stretch;
    min-width: 0;
    padding: 12px 0;
    background: var(--mmd-bg);
  }

  .mmd-body.split .mmd-code {
    border-right: 1px solid var(--mmd-line);
  }

  .mmd-gutter {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    flex-shrink: 0;
    min-width: 34px;
    padding: 0 8px 0 8px;
    margin-right: 8px;
    border-right: 1px solid rgba(255, 255, 255, 0.06);
    color: var(--mmd-gutter);
    font-family: var(--font-mono);
    font-size: 11.5px;
    line-height: 1.65;
    font-variant-numeric: tabular-nums;
    user-select: none;
  }

  .mmd-textarea {
    flex: 1;
    min-width: 0;
    padding: 0 12px 0 2px;
    margin: 0;
    border: 0;
    outline: none;
    resize: none;
    overflow-x: auto;
    overflow-y: hidden;
    background: transparent;
    color: var(--mmd-fg);
    font-family: var(--font-mono);
    font-size: 11.5px;
    line-height: 1.65;
    white-space: pre;
    tab-size: 2;
    caret-color: var(--mmd-accent);
    user-select: text;
  }

  /* Preview pane */
  .mmd-preview {
    position: relative;
    min-width: 0;
    display: flex;
    flex-direction: column;
    background: var(--mmd-bg);
  }

  .mmd-canvas {
    flex: 1;
    min-height: 250px;
    padding: 22px 20px 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: auto;
    transition: opacity 120ms ease;
  }

  .mmd-canvas.stale {
    opacity: 0.55;
  }

  .mmd-diagram {
    display: flex;
    justify-content: center;
    flex-shrink: 0;
    max-width: 100%;
  }

  .mmd-diagram.fit {
    width: 100%;
  }

  .mmd-diagram.manual {
    width: auto;
  }

  .mmd-diagram :global(svg) {
    display: block;
    max-width: 100%;
    height: auto;
    user-select: none;
  }

  .mmd-diagram.fit :global(svg) {
    width: auto;
    max-width: 100%;
    height: auto;
  }

  .mmd-diagram.manual :global(svg) {
    width: 100%;
    max-width: none;
    height: auto;
  }

  .mmd-empty {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 12.5px;
    color: var(--mmd-muted);
  }

  .mmd-empty.err {
    color: #f7768e;
  }

  .zoom-bar {
    position: absolute;
    right: 12px;
    bottom: 10px;
    display: inline-flex;
    align-items: center;
    padding: 2px;
    border-radius: 7px;
    background: rgba(10, 12, 18, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .zoom-btn {
    width: 24px;
    height: 24px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: var(--mmd-fg);
    cursor: pointer;
  }

  .zoom-btn:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.1);
  }

  .zoom-btn:disabled {
    opacity: 0.35;
    cursor: default;
  }

  .zoom-readout {
    height: 24px;
    padding: 0 7px;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: var(--mmd-fg);
    font-family: inherit;
    font-size: 11px;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
  }

  .zoom-readout:hover {
    background: rgba(255, 255, 255, 0.08);
  }

  .zoom-readout.is-fit {
    color: #9ecbff;
  }

  .mmd-error {
    position: absolute;
    left: 12px;
    right: 116px;
    bottom: 10px;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 9px;
    border-radius: 6px;
    background: rgba(247, 118, 142, 0.14);
    border: 1px solid rgba(247, 118, 142, 0.32);
    color: #ffb3c1;
    font-size: 11px;
    line-height: 1.35;
  }

  .mmd-error span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* Expanded modal */
  .mmd-modal {
    position: fixed;
    inset: 0;
    z-index: 90;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .mmd-modal-backdrop {
    position: absolute;
    inset: 0;
    border: 0;
    padding: 0;
    background: rgba(8, 10, 9, 0.58);
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
    cursor: default;
  }

  .mmd-modal-panel {
    position: relative;
    z-index: 1;
    width: min(1060px, 100%);
    max-height: calc(100vh - 40px);
    overflow: auto;
    border-radius: 14px;
    background: #141620;
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: 0 40px 100px rgba(0, 0, 0, 0.55);
    animation: mmd-modal-in 180ms cubic-bezier(0.2, 0, 0, 1);
  }

  @keyframes mmd-modal-in {
    from {
      opacity: 0;
      transform: translateY(8px) scale(0.99);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .mmd-modal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 12px 10px 14px;
    color: var(--mmd-fg);
    border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  }

  .mmd-modal-title {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    font-size: 12.5px;
    font-weight: 550;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mmd-card.in-modal {
    border: 0;
    border-radius: 0 0 13px 13px;
    box-shadow: none;
  }

  .mmd-card.in-modal .mmd-canvas {
    min-height: 420px;
    max-height: 62vh;
  }

  @media (max-width: 760px) {
    .mmd-body.split {
      grid-template-columns: minmax(0, 1fr);
    }

    .mmd-body.split .mmd-code {
      border-right: 0;
      border-bottom: 1px solid var(--mmd-line);
    }
  }

  @media (max-width: 560px) {
    .mmd-right {
      flex-wrap: wrap;
      justify-content: flex-end;
    }

    .mmd-btn {
      padding: 0 6px;
    }

    .mmd-btn span {
      display: none;
    }

    .mmd-mode {
      padding: 0 5px;
      gap: 3px;
      font-size: 10.5px;
    }

    .mmd-title {
      min-width: 44px;
    }

    .mmd-canvas {
      padding: 16px 12px 42px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .mmd-modal-panel {
      animation: none;
    }
  }
</style>
