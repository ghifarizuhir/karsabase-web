<script lang="ts">
  import CollectionPreview from "./showcase/CollectionPreview.svelte";
  import NotesPreview from "./showcase/NotesPreview.svelte";
  import BoardPreview from "./showcase/BoardPreview.svelte";
  import SyncPreview from "./showcase/SyncPreview.svelte";
  import ScIcon from "./showcase/ScIcon.svelte";
  import type { ScIconName } from "./showcase/icons";

  type TabId = "collections" | "notes" | "board" | "sync";

  const TABS: { id: TabId; label: string; icon: ScIconName }[] = [
    { id: "collections", label: "Table / Board / List / Gallery", icon: "layers" },
    { id: "notes", label: "Notes + Diagrams", icon: "code" },
    { id: "board", label: "Visual Board", icon: "pen" },
    { id: "sync", label: "Auto-Updating Folder", icon: "sync" },
  ];

  let activeTab = $state<TabId>("collections");
  let visited = $state<Record<TabId, boolean>>({
    collections: true,
    notes: false,
    board: false,
    sync: false,
  });
  let tabEls = $state<Partial<Record<TabId, HTMLButtonElement>>>({});

  function selectTab(id: TabId) {
    activeTab = id;
    visited[id] = true;
    // Keep the active pill visible in the horizontally scrollable mobile tab strip.
    requestAnimationFrame(() => {
      const el = tabEls[id];
      const strip = el?.parentElement;
      if (!el || !strip || strip.scrollWidth <= strip.clientWidth + 1) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const left = el.offsetLeft - strip.offsetLeft - (strip.clientWidth - el.clientWidth) / 2;
      strip.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
    });
  }

  function onTabKeydown(event: KeyboardEvent, index: number) {
    let next = -1;
    if (event.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    if (next === -1) return;
    event.preventDefault();
    const target = TABS[next];
    selectTab(target.id);
    tabEls[target.id]?.focus();
  }
</script>

<section id="showcase" class="section showcase-section">
  <div class="container">
    <div class="section-header">
      <div class="eyebrow">
        <span class="eyebrow-dot"></span>
        Live interactive preview
      </div>
      <h2 class="section-title">One folder, four ways to see your work</h2>
      <p class="section-subtitle">
        This is a live recreation of the karsabase app, not a screenshot. Click around inside the window:
        switch how objects are grouped, edit a Mermaid diagram, sketch on a board, or change a file on disk
        and watch the app update.
      </p>
    </div>

    <div class="preview-tabs" role="tablist" aria-label="Workspace preview">
      {#each TABS as tab, index (tab.id)}
        <button
          type="button"
          role="tab"
          id="preview-tab-{tab.id}"
          class={{ "preview-tab": true, active: activeTab === tab.id }}
          aria-selected={activeTab === tab.id}
          aria-controls="preview-panel-{tab.id}"
          tabindex={activeTab === tab.id ? 0 : -1}
          bind:this={tabEls[tab.id]}
          onclick={() => selectTab(tab.id)}
          onkeydown={(event) => onTabKeydown(event, index)}
        >
          <ScIcon name={tab.icon} size={15} />
          <span>{tab.label}</span>
        </button>
      {/each}
    </div>

    <div class="preview-stage">
      <div class="preview-bezel">
        <div class="preview-window">
          <div
            class="preview-pane"
            id="preview-panel-collections"
            role="tabpanel"
            aria-labelledby="preview-tab-collections"
            hidden={activeTab !== "collections"}
          >
            <CollectionPreview onNavigate={selectTab} />
          </div>

          {#if visited.notes}
            <div
              class="preview-pane"
              id="preview-panel-notes"
              role="tabpanel"
              aria-labelledby="preview-tab-notes"
              hidden={activeTab !== "notes"}
            >
              <NotesPreview onNavigate={selectTab} />
            </div>
          {/if}

          {#if visited.board}
            <div
              class="preview-pane"
              id="preview-panel-board"
              role="tabpanel"
              aria-labelledby="preview-tab-board"
              hidden={activeTab !== "board"}
            >
              <BoardPreview onNavigate={selectTab} />
            </div>
          {/if}

          {#if visited.sync}
            <div
              class="preview-pane"
              id="preview-panel-sync"
              role="tabpanel"
              aria-labelledby="preview-tab-sync"
              hidden={activeTab !== "sync"}
            >
              <SyncPreview onNavigate={selectTab} />
            </div>
          {/if}
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  .showcase-section {
    border-top: 1px solid var(--border-subtle);
    border-bottom: 1px solid var(--border-subtle);
    background: var(--bg-sidebar);
  }

  .preview-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 18px;
  }

  .preview-tab {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 38px;
    padding: 0 15px;
    border-radius: 9px;
    border: 1px solid var(--border-subtle);
    background: var(--bg-card);
    color: var(--text-secondary);
    font-size: 13px;
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background var(--dur-fast) var(--ease-out),
      border-color var(--dur-fast) var(--ease-out),
      color var(--dur-fast) var(--ease-out),
      transform var(--dur-fast) var(--ease-out);
  }

  .preview-tab:hover {
    color: var(--text-primary);
    border-color: var(--border-strong);
  }

  .preview-tab:active {
    transform: translateY(1px);
  }

  .preview-tab.active {
    background: var(--text-primary);
    border-color: var(--text-primary);
    color: var(--bg-canvas);
  }

  .preview-tab.active:hover {
    color: var(--bg-canvas);
  }

  .preview-tab:focus-visible {
    outline: 2px solid var(--text-primary);
    outline-offset: 2px;
  }

  .preview-stage {
    width: 100%;
  }

  /* No backdrop-filter/transform here: keeps fixed overlays (expanded diagram) viewport-relative. */
  .preview-bezel {
    width: 100%;
    padding: 6px;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.55);
    border: 1px solid rgba(255, 255, 255, 0.8);
    box-shadow:
      0 2px 4px rgba(15, 20, 16, 0.05),
      0 28px 60px -24px rgba(15, 20, 16, 0.22),
      0 0 0 1px var(--border-subtle);
  }

  :global([data-theme="dark"]) .preview-bezel {
    background: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.1);
    box-shadow:
      0 28px 60px rgba(0, 0, 0, 0.5),
      0 0 0 1px rgba(255, 255, 255, 0.05);
  }

  .preview-window {
    position: relative;
    border-radius: 14px;
    overflow: hidden;
    background: var(--bg-canvas);
    border: 1px solid var(--border-subtle);
  }

  .preview-pane[hidden] {
    display: none;
  }

  @media (max-width: 700px) {
    .preview-tabs {
      flex-wrap: nowrap;
      overflow-x: auto;
      margin-inline: -20px;
      padding: 2px 20px 8px;
      scrollbar-width: none;
    }

    .preview-tabs::-webkit-scrollbar {
      display: none;
    }

    .preview-tab {
      flex-shrink: 0;
    }

    .preview-bezel {
      padding: 4px;
      border-radius: 16px;
    }

    .preview-window {
      border-radius: 12px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .preview-tab {
      transition: none;
    }
  }
</style>
