<script lang="ts">
  import { tick } from "svelte";
  import ShowcaseShell, { type ShellRow } from "./ShowcaseShell.svelte";
  import ScIcon from "./ScIcon.svelte";
  import type { ScIconName } from "./icons";
  import {
    DEMO_OBJECTS,
    DEMO_PRIORITIES,
    DEMO_STATUSES,
    DEMO_TYPES,
    type DemoObject,
    type DemoPriority,
    type DemoStatus,
    type DemoType,
  } from "../../data/showcase";

  type ViewMode = "table" | "kanban" | "list" | "gallery";
  type SortKey =
    | "recent"
    | "title-asc"
    | "title-desc"
    | "status-asc"
    | "status-desc"
    | "priority-asc"
    | "priority-desc";
  type TabId = "collections" | "notes" | "board" | "sync";

  interface Item extends DemoObject {
    updated: number;
  }

  interface SavedView {
    id: string;
    name: string;
    mode: ViewMode;
  }

  interface Props {
    onNavigate?: (tab: TabId) => void;
  }

  let { onNavigate }: Props = $props();

  const BUILTIN_MODES: { id: ViewMode; label: string }[] = [
    { id: "table", label: "Table" },
    { id: "kanban", label: "Kanban" },
    { id: "list", label: "List" },
    { id: "gallery", label: "Gallery" },
  ];

  const CUSTOM_TYPE_COLORS = ["#a78bfa", "#f472b6", "#2dd4bf", "#fb923c", "#38bdf8"];

  let types = $state<DemoType[]>(DEMO_TYPES.map((type) => ({ ...type })));
  let items = $state<Item[]>(
    DEMO_OBJECTS.map((item, index) => ({
      ...item,
      tags: [...item.tags],
      updated: DEMO_OBJECTS.length - index,
    }))
  );
  let nextUpdated = DEMO_OBJECTS.length + 1;
  let nextId = 1;

  let activeMode = $state<ViewMode>("table");
  let activeViewId = $state<string | null>("view-all");
  let savedViews = $state<SavedView[]>([
    { id: "view-all", name: "All", mode: "table" },
    { id: "view-board", name: "Board", mode: "kanban" },
  ]);

  let typeFilter = $state<string | null>(null);
  let query = $state("");
  let sort = $state<SortKey>("recent");
  let filterProp = $state<"status" | "priority">("status");
  let filterOp = $state<"is" | "is_not">("is");
  let filterValue = $state("");
  let showFilterBar = $state(false);

  let showSaveView = $state(false);
  let newViewName = $state("");
  let showNewType = $state(false);
  let newTypeName = $state("");

  let editingId = $state<string | null>(null);
  let editTitle = $state("");
  let titleInputEl = $state<HTMLInputElement | null>(null);

  let colEls = $state<Partial<Record<DemoStatus, HTMLDivElement>>>({});
  let drag = $state<{
    id: string;
    from: DemoStatus;
    startX: number;
    startY: number;
    dx: number;
    dy: number;
    active: boolean;
  } | null>(null);
  let dragOver = $state<DemoStatus | null>(null);

  const shellRows: ShellRow[] = [
    { id: "boards", label: "Canvas Boards & Linked…", kind: "doc" },
    { id: "editor", label: "Editor & Rich Blocks", kind: "doc" },
    { id: "objects", label: "Objects, Tasks & Views", kind: "doc", active: true, interactive: false },
    { id: "ai", label: "Shortcuts & AI / MCP Int…", kind: "doc", interactive: false },
    { id: "welcome", label: "Welcome to karsabase", kind: "globe", interactive: false },
  ];

  function handleRowSelect(id: string) {
    if (id === "editor") onNavigate?.("notes");
    else if (id === "boards") onNavigate?.("board");
  }

  let typeMap = $derived(new Map(types.map((type) => [type.id, type])));

  function typeOf(item: { typeId: string }): DemoType {
    return typeMap.get(item.typeId) ?? types[0];
  }

  let filteredType = $derived(typeFilter ? typeMap.get(typeFilter) ?? null : null);
  let accentColor = $derived(filteredType?.color ?? "#a78bfa");
  let headingLabel = $derived(filteredType ? filteredType.plural : "All Objects");
  let headingIcon: ScIconName = $derived(filteredType ? filteredType.icon : "layers");

  let filterActive = $derived(showFilterBar && filterValue !== "");

  let visibleItems = $derived.by(() => {
    const q = query.trim().toLowerCase();
    let list = items.filter((item) => !typeFilter || item.typeId === typeFilter);
    if (q) list = list.filter((item) => item.title.toLowerCase().includes(q));
    if (showFilterBar && filterValue) {
      list = list.filter((item) => {
        const current = item[filterProp];
        return filterOp === "is" ? current === filterValue : current !== filterValue;
      });
    }

    const sorted = [...list];
    switch (sort) {
      case "title-asc":
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "title-desc":
        sorted.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case "status-asc":
        sorted.sort(
          (a, b) => DEMO_STATUSES.indexOf(a.status) - DEMO_STATUSES.indexOf(b.status)
        );
        break;
      case "status-desc":
        sorted.sort(
          (a, b) => DEMO_STATUSES.indexOf(b.status) - DEMO_STATUSES.indexOf(a.status)
        );
        break;
      case "priority-asc":
        sorted.sort(
          (a, b) => DEMO_PRIORITIES.indexOf(a.priority) - DEMO_PRIORITIES.indexOf(b.priority)
        );
        break;
      case "priority-desc":
        sorted.sort(
          (a, b) => DEMO_PRIORITIES.indexOf(b.priority) - DEMO_PRIORITIES.indexOf(a.priority)
        );
        break;
      default:
        sorted.sort((a, b) => b.updated - a.updated);
    }
    return sorted;
  });

  let entries = $derived(visibleItems.map((item) => ({ item, type: typeOf(item) })));
  let kanbanCols = $derived(
    DEMO_STATUSES.map((status) => ({
      status,
      entries: entries.filter((entry) => entry.item.status === status),
    }))
  );

  function filledCount(prop: "status" | "priority" | "due"): number {
    return visibleItems.filter((item) => String(item[prop] ?? "").trim() !== "").length;
  }

  function formatDue(due: string): string {
    const date = new Date(`${due}T00:00:00`);
    if (Number.isNaN(date.getTime())) return due;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function touch(item: Item) {
    item.updated = nextUpdated++;
  }

  function updateStatus(item: Item, status: DemoStatus) {
    item.status = status;
    touch(item);
  }

  function updatePriority(item: Item, priority: DemoPriority) {
    item.priority = priority;
    touch(item);
  }

  function updateDue(item: Item, due: string) {
    item.due = due;
    touch(item);
  }

  function selectType(id: string | null) {
    typeFilter = id;
  }

  function selectMode(mode: ViewMode) {
    activeViewId = null;
    activeMode = mode;
    showSaveView = false;
  }

  function selectSavedView(view: SavedView) {
    activeViewId = view.id;
    activeMode = view.mode;
    showSaveView = false;
  }

  function deleteSavedView(event: MouseEvent, id: string) {
    event.stopPropagation();
    savedViews = savedViews.filter((view) => view.id !== id);
    if (activeViewId === id) activeViewId = null;
  }

  function saveCurrentView(event: SubmitEvent) {
    event.preventDefault();
    const name = newViewName.trim();
    if (!name) return;
    const id = `view-${++nextId}`;
    savedViews = [...savedViews, { id, name, mode: activeMode }];
    activeViewId = id;
    newViewName = "";
    showSaveView = false;
  }

  function createType(event: SubmitEvent) {
    event.preventDefault();
    const name = newTypeName.trim();
    if (!name) return;
    const id = `type-${++nextId}`;
    const color = CUSTOM_TYPE_COLORS[(types.length - DEMO_TYPES.length) % CUSTOM_TYPE_COLORS.length];
    types = [
      ...types,
      {
        id,
        name,
        plural: `${name}s`,
        color,
        icon: "layers",
      },
    ];
    typeFilter = id;
    newTypeName = "";
    showNewType = false;
  }

  function clearFilters() {
    query = "";
    filterValue = "";
    showFilterBar = false;
  }

  async function startEdit(item: Item) {
    editingId = item.id;
    editTitle = item.title;
    await tick();
    titleInputEl?.focus();
    titleInputEl?.select();
  }

  function commitEdit() {
    if (!editingId) return;
    const item = items.find((entry) => entry.id === editingId);
    if (item) {
      item.title = editTitle.trim() || "Untitled";
      touch(item);
    }
    editingId = null;
  }

  function cancelEdit() {
    editingId = null;
  }

  function onTitleKeydown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
      commitEdit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancelEdit();
    }
  }

  function addObject(status?: DemoStatus) {
    const typeId = typeFilter ?? "task";
    const fallbackType = typeMap.get(typeId) ?? types[0];
    const id = `new-${++nextId}`;
    const item: Item = {
      id,
      title: `New ${fallbackType.name}`,
      typeId,
      status: status ?? "Todo",
      priority: "Medium",
      due: "",
      file: `tasks/new-${fallbackType.id}.md`,
      tags: [],
      excerpt: "New object — click the title to rename it.",
      updated: nextUpdated++,
    };
    query = "";
    if (showFilterBar && filterValue) {
      filterValue = "";
      showFilterBar = false;
    }
    items.push(item);
    void startEdit(item);
  }

  function onCardPointerDown(event: PointerEvent, item: Item) {
    if (event.button !== 0 || editingId === item.id) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("button, input, textarea, select")) return;
    drag = {
      id: item.id,
      from: item.status,
      startX: event.clientX,
      startY: event.clientY,
      dx: 0,
      dy: 0,
      active: false,
    };
  }

  function onPointerMove(event: PointerEvent) {
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 5) return;
      drag.active = true;
    }
    drag.dx = dx;
    drag.dy = dy;

    let matched: DemoStatus | null = null;
    for (const status of DEMO_STATUSES) {
      const el = colEls[status];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom
      ) {
        matched = status;
        break;
      }
    }
    dragOver = matched;
  }

  function onPointerUp() {
    if (!drag) return;
    const finished = drag;
    const target = dragOver;
    drag = null;
    dragOver = null;
    if (finished.active && target && target !== finished.from) {
      const item = items.find((entry) => entry.id === finished.id);
      if (item) {
        item.status = target;
        touch(item);
      }
    }
  }

  function exportCsv() {
    const escapeCell = (raw: string) => {
      const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
      return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
    };
    const headers = [
      "Title",
      ...(typeFilter ? [] : ["Type"]),
      "Status",
      "Priority",
      "Due Date",
    ];
    const rows = visibleItems.map((item) => {
      const type = typeOf(item);
      const cells = [
        item.title,
        ...(typeFilter ? [] : [type.name]),
        item.status,
        item.priority,
        item.due,
      ];
      return cells.map(escapeCell).join(",");
    });
    const csv = [headers.map(escapeCell).join(","), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `karsabase-${filteredType?.id ?? "objects"}.csv`;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
</script>

<svelte:window onpointermove={onPointerMove} onpointerup={onPointerUp} onpointercancel={onPointerUp} />

{#snippet titleCell(item: Item, cls: string)}
  {#if editingId === item.id}
    <input
      bind:this={titleInputEl}
      class="title-edit {cls}"
      type="text"
      bind:value={editTitle}
      onblur={commitEdit}
      onkeydown={onTitleKeydown}
      aria-label="Object title"
      autocomplete="off"
      spellcheck="false"
    />
  {:else}
    <button
      type="button"
      class="title-btn {cls}"
      onclick={() => void startEdit(item)}
      title="Click to rename"
    >
      {item.title}
    </button>
  {/if}
{/snippet}

<ShowcaseShell
  tabLabel="All Objects"
  tabIcon="layers"
  tabColor="#a78bfa"
  spaceName="Personal Space"
  folderLabel="Getting Started"
  folderCount={4}
  rows={shellRows}
  onRowSelect={handleRowSelect}
  activeTool="layers"
>
  <section class="collection" aria-label="All Objects collection preview">
    <header class="col-header">
      <div class="title-row">
        <span class="type-square" style={`--tc:${accentColor}`}>
          <ScIcon name={headingIcon} size={17} stroke={1.9} />
        </span>
        <h1 class="col-title">{headingLabel}</h1>
        <span class="col-count">{visibleItems.length}</span>
      </div>

      <div class="chips" role="tablist" aria-label="Filter by type">
        <button
          type="button"
          class={{ chip: true, active: typeFilter === null }}
          role="tab"
          aria-selected={typeFilter === null}
          onclick={() => selectType(null)}
        >
          <ScIcon name="layers" size={13} />
          <span>All</span>
        </button>
        {#each types as type (type.id)}
          <button
            type="button"
            class={{ chip: true, active: typeFilter === type.id }}
            role="tab"
            aria-selected={typeFilter === type.id}
            onclick={() => selectType(type.id)}
          >
            <span class="chip-ic" style={`--tc:${type.color}`}>
              <ScIcon name={type.icon} size={13} stroke={1.9} />
            </span>
            <span>{type.plural}</span>
          </button>
        {/each}
        <button
          type="button"
          class={["chip", "chip-dashed", { active: showNewType }]}
          aria-expanded={showNewType}
          onclick={() => (showNewType = !showNewType)}
        >
          <ScIcon name={showNewType ? "x" : "plus"} size={12} />
          <span>{showNewType ? "Cancel" : "Type"}</span>
        </button>
      </div>

      {#if showNewType}
        <form class="form-bar" onsubmit={createType}>
          <span class="form-label">New custom type:</span>
          <input
            class="field"
            type="text"
            placeholder="Type name (e.g. Project)"
            aria-label="New type name"
            bind:value={newTypeName}
            required
          />
          <button type="submit" class="btn-primary-sm" disabled={!newTypeName.trim()}>
            Create Type
          </button>
        </form>
      {/if}
    </header>

    <div class="controls">
      <div class="tabs-group" role="tablist" aria-label="Collection views">
        {#each savedViews as view (view.id)}
          <span class="saved-tab">
            <button
              type="button"
              class={{ "view-tab": true, active: activeViewId === view.id }}
              role="tab"
              aria-selected={activeViewId === view.id}
              onclick={() => selectSavedView(view)}
            >
              {view.name}
            </button>
            {#if activeViewId === view.id}
              <button
                type="button"
                class="tab-del"
                title="Delete saved view"
                aria-label="Delete saved view {view.name}"
                onclick={(event) => deleteSavedView(event, view.id)}
              >
                <ScIcon name="x" size={11} />
              </button>
            {/if}
          </span>
        {/each}
        {#if savedViews.length > 0}
          <span class="tab-divider" aria-hidden="true"></span>
        {/if}
        {#each BUILTIN_MODES as mode (mode.id)}
          <button
            type="button"
            class={{ "view-tab": true, active: activeViewId === null && activeMode === mode.id }}
            onclick={() => selectMode(mode.id)}
          >
            {mode.label}
          </button>
        {/each}
        <button
          type="button"
          class="view-add"
          onclick={() => (showSaveView = !showSaveView)}
          aria-expanded={showSaveView}
        >
          {showSaveView ? "Cancel" : "+ View"}
        </button>
      </div>

      <div class="tools">
        <input
          class="search"
          type="text"
          placeholder="Search title..."
          aria-label="Search objects by title"
          bind:value={query}
        />
        <button
          type="button"
          class={{ "tool-btn": true, active: showFilterBar || filterActive }}
          aria-expanded={showFilterBar}
          onclick={() => {
            if (!showFilterBar && !filterValue) {
              showFilterBar = true;
            } else {
              showFilterBar = !showFilterBar;
            }
          }}
        >
          <span>Filter</span>
          {#if filterActive}
            <span class="filter-badge">1</span>
          {/if}
        </button>
        <select class="tool-select" aria-label="Sort objects" bind:value={sort}>
          <option value="recent">Recent</option>
          <option value="title-asc">Title A→Z</option>
          <option value="title-desc">Title Z→A</option>
          <option value="status-asc">Status ↑</option>
          <option value="status-desc">Status ↓</option>
          <option value="priority-asc">Priority ↑</option>
          <option value="priority-desc">Priority ↓</option>
        </select>
        <button
          type="button"
          class="tool-btn"
          title="Export currently filtered and sorted rows to CSV"
          onclick={exportCsv}
        >
          Export CSV
        </button>
        <button type="button" class="btn-primary-sm" onclick={() => addObject()}>
          + New
        </button>
      </div>
    </div>

    {#if showFilterBar}
      <div class="filter-bar">
        <div class="filter-row">
          <span class="filter-label">Where</span>
          <select
            class="tool-select"
            aria-label="Filter property"
            bind:value={filterProp}
            onchange={() => (filterValue = "")}
          >
            <option value="status">Status</option>
            <option value="priority">Priority</option>
          </select>
          <select class="tool-select" aria-label="Filter operator" bind:value={filterOp}>
            <option value="is">is</option>
            <option value="is_not">is not</option>
          </select>
          <select class="tool-select" aria-label="Filter value" bind:value={filterValue}>
            <option value="">Any</option>
            {#each DEMO_STATUSES as status (status)}
              {#if filterProp === "status"}
                <option value={status}>{status}</option>
              {/if}
            {/each}
            {#each DEMO_PRIORITIES as priority (priority)}
              {#if filterProp === "priority"}
                <option value={priority}>{priority}</option>
              {/if}
            {/each}
          </select>
          <button
            type="button"
            class="filter-clear"
            onclick={() => {
              filterValue = "";
              showFilterBar = false;
            }}
          >
            Clear
          </button>
        </div>
      </div>
    {/if}

    {#if showSaveView}
      <form class="form-bar" onsubmit={saveCurrentView}>
        <span class="form-label">Save current <strong>{activeMode}</strong> layout as:</span>
        <input
          class="field"
          type="text"
          placeholder="View name (e.g. Sprint Board)"
          aria-label="View name"
          bind:value={newViewName}
          required
        />
        <button type="submit" class="btn-primary-sm" disabled={!newViewName.trim()}>
          Save View
        </button>
      </form>
    {/if}

    <div class="col-body">
      {#key activeMode}
        {#if activeMode === "table"}
          <div class="table-wrap">
            <table class="tbl">
              <thead>
                <tr>
                  <th class="th-name">Name</th>
                  {#if !typeFilter}
                    <th class="th-type">Type</th>
                  {/if}
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                </tr>
              </thead>
              <tbody>
                {#each entries as { item, type } (item.id)}
                  <tr class="row">
                    <td>
                      <div class="name-wrap">
                        <span class="row-dot" style:background={type.color}></span>
                        {@render titleCell(item, "table-title")}
                      </div>
                    </td>
                    {#if !typeFilter}
                      <td>
                        <span class="type-pill" style={`--tc:${type.color}`}>{type.name}</span>
                      </td>
                    {/if}
                    <td>
                      <select
                        class="cell-select"
                        value={item.status}
                        aria-label="Status for {item.title}"
                        onchange={(event) =>
                          updateStatus(item, event.currentTarget.value as DemoStatus)}
                      >
                        {#each DEMO_STATUSES as status (status)}
                          <option value={status}>{status}</option>
                        {/each}
                      </select>
                    </td>
                    <td>
                      <select
                        class="cell-select"
                        value={item.priority}
                        aria-label="Priority for {item.title}"
                        onchange={(event) =>
                          updatePriority(item, event.currentTarget.value as DemoPriority)}
                      >
                        {#each DEMO_PRIORITIES as priority (priority)}
                          <option value={priority}>{priority}</option>
                        {/each}
                      </select>
                    </td>
                    <td>
                      <input
                        class="cell-date"
                        type="date"
                        value={item.due}
                        aria-label="Due date for {item.title}"
                        onchange={(event) => updateDue(item, event.currentTarget.value)}
                      />
                    </td>
                  </tr>
                {:else}
                  <tr>
                    <td colspan={typeFilter ? 4 : 5} class="empty-cell">
                      No objects match your filters.
                      <button type="button" class="link-btn" onclick={clearFilters}>Clear filters</button>
                    </td>
                  </tr>
                {/each}
                <tr class="new-row">
                  <td colspan={typeFilter ? 4 : 5}>
                    <button type="button" class="new-link" onclick={() => addObject()}>
                      + New Object
                    </button>
                  </td>
                </tr>
              </tbody>
              {#if visibleItems.length > 0}
                <tfoot>
                  <tr class="summary-row">
                    <td class="summary-count">COUNT {visibleItems.length}</td>
                    {#if !typeFilter}
                      <td></td>
                    {/if}
                    <td><span class="summary-muted">{filledCount("status")} filled</span></td>
                    <td><span class="summary-muted">{filledCount("priority")} filled</span></td>
                    <td><span class="summary-muted">{filledCount("due")} filled</span></td>
                  </tr>
                </tfoot>
              {/if}
            </table>
          </div>
        {:else if activeMode === "kanban"}
          <div class="kanban-scroll">
            <div class={{ kanban: true, "is-dragging": Boolean(drag?.active) }}>
              {#each kanbanCols as { status, entries: colEntries } (status)}
                <div
                  class={{
                    "kb-col": true,
                    "drag-over": Boolean(drag?.active && dragOver === status && drag.from !== status),
                  }}
                  bind:this={colEls[status]}
                  role="group"
                  aria-label="{status} column, {colEntries.length} objects"
                >
                  <div class="kb-head">
                    <span class="kb-title">{status}</span>
                    <span class="kb-count">{colEntries.length}</span>
                  </div>
                  <div class="kb-cards">
                    {#each colEntries as { item, type } (item.id)}
                      <!-- svelte-ignore a11y_no_static_element_interactions -->
                      <div
                        class={{ "kb-card": true, dragging: Boolean(drag?.active && drag.id === item.id) }}
                        style={drag?.active && drag.id === item.id
                          ? `transform: translate3d(${drag.dx}px, ${drag.dy}px, 0) scale(1.03) rotate(1deg)`
                          : undefined}
                        onpointerdown={(event) => onCardPointerDown(event, item)}
                      >
                        <div class="kb-card-top">
                          <span class="row-dot" style:background={type.color}></span>
                          {@render titleCell(item, "kb-card-title")}
                        </div>
                        <div class="kb-badges">
                          <span class="kb-badge">{type.name}</span>
                          <span class="kb-badge">{item.priority}</span>
                          {#if item.due}
                            <span class="kb-badge">{formatDue(item.due)}</span>
                          {/if}
                        </div>
                      </div>
                    {:else}
                      <div class="kb-empty">Drop or add objects here</div>
                    {/each}
                  </div>
                  <button type="button" class="kb-add" onclick={() => addObject(status)}>
                    + New
                  </button>
                </div>
              {/each}
            </div>
          </div>
        {:else if activeMode === "list"}
          <div class="list-view">
            {#each entries as { item, type } (item.id)}
              <div class="list-row" style={`--tc:${type.color}`}>
                <span class="list-marker"></span>
                <div class="list-main">{@render titleCell(item, "list-title")}</div>
                <div class="list-pills">
                  <span class="list-pill">{item.status}</span>
                  <span class="list-pill">{item.priority}</span>
                </div>
              </div>
            {:else}
              <div class="empty-cell">
                No objects match your filters.
                <button type="button" class="link-btn" onclick={clearFilters}>Clear filters</button>
              </div>
            {/each}
            <button type="button" class="new-link list-new" onclick={() => addObject()}>
              + New Object
            </button>
          </div>
        {:else}
          <div class="gallery-grid">
            {#each entries as { item, type } (item.id)}
              <article class="g-card" style={`--tc:${type.color}`}>
                <div class="g-banner">
                  <span class="g-type">{type.name}</span>
                </div>
                <div class="g-content">
                  {@render titleCell(item, "g-title")}
                  <div class="g-chips">
                    <span class="g-chip">{item.status}</span>
                    <span class="g-chip">{item.priority}</span>
                    {#each item.tags.slice(0, 2) as tag (tag)}
                      <span class="g-chip g-tag">#{tag}</span>
                    {/each}
                  </div>
                </div>
              </article>
            {/each}
            <button type="button" class="g-new" onclick={() => addObject()}>+ New Object</button>
          </div>
          {#if visibleItems.length === 0}
            <div class="empty-cell gallery-empty">
              No objects match your filters.
              <button type="button" class="link-btn" onclick={clearFilters}>Clear filters</button>
            </div>
          {/if}
        {/if}
      {/key}
    </div>
  </section>
</ShowcaseShell>

<style>
  .collection {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 15px;
    padding: 26px 32px 34px;
    background: var(--sc-pane);
    user-select: none;
  }

  .col-header {
    display: flex;
    flex-direction: column;
    gap: 11px;
  }

  .title-row {
    display: flex;
    align-items: center;
    gap: 11px;
  }

  .type-square {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: color-mix(in srgb, var(--tc) 15%, transparent);
    color: color-mix(in srgb, var(--tc) 55%, #0c120e);
  }

  :global([data-theme="dark"]) .type-square {
    color: color-mix(in srgb, var(--tc) 78%, #ffffff);
  }

  .col-title {
    margin: 0;
    font-size: 27px;
    font-weight: 700;
    letter-spacing: -0.025em;
    line-height: 1.1;
    color: var(--sc-text);
  }

  .col-count {
    padding: 2px 9px;
    border-radius: 999px;
    background: var(--sc-bg);
    color: var(--sc-muted);
    font-size: 12px;
    font-weight: 550;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 7px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 11px;
    border-radius: 999px;
    border: 1px solid var(--sc-border);
    background: var(--sc-bg);
    color: var(--sc-text-soft);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
    transition: background 110ms ease, border-color 110ms ease, color 110ms ease;
  }

  .chip:hover {
    background: var(--sc-selected);
    color: var(--sc-text);
  }

  .chip.active {
    background: color-mix(in srgb, var(--sc-text) 9%, var(--sc-bg));
    border-color: var(--sc-border-strong);
    color: var(--sc-text);
    font-weight: 600;
  }

  .chip-ic {
    display: inline-flex;
    color: color-mix(in srgb, var(--tc) 55%, #0c120e);
  }

  :global([data-theme="dark"]) .chip-ic {
    color: color-mix(in srgb, var(--tc) 78%, #ffffff);
  }

  .chip-dashed {
    border-style: dashed;
    color: var(--sc-muted);
  }

  .chip-dashed.active {
    border-style: solid;
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 4px 12px;
    border-bottom: 1px solid var(--sc-border);
  }

  .tabs-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1px;
    margin-bottom: -1px;
    min-width: 0;
  }

  .saved-tab {
    display: inline-flex;
    align-items: center;
  }

  .view-tab {
    padding: 5px 9px 8px;
    border: 0;
    border-bottom: 2px solid transparent;
    background: transparent;
    color: var(--sc-text-soft);
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
    transition: color 110ms ease;
  }

  .view-tab:hover {
    color: var(--sc-text);
  }

  .view-tab.active {
    color: var(--sc-text);
    border-bottom-color: var(--sc-text);
  }

  .tab-del {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 21px;
    margin-left: -5px;
    padding: 0;
    border: 0;
    border-radius: 4px;
    background: transparent;
    color: var(--sc-muted);
    cursor: pointer;
  }

  .tab-del:hover {
    background: var(--sc-hover);
    color: #ef4444;
  }

  .tab-divider {
    width: 1px;
    height: 15px;
    margin: 0 5px 2px;
    background: var(--sc-border);
  }

  .view-add {
    padding: 5px 8px 8px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #7c3aed;
    font-family: inherit;
    font-size: 12px;
    font-weight: 550;
    white-space: nowrap;
    cursor: pointer;
  }

  .view-add:hover {
    background: color-mix(in srgb, #7c3aed 9%, transparent);
  }

  :global([data-theme="dark"]) .view-add {
    color: #a78bfa;
  }

  .tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 7px;
    padding-bottom: 8px;
  }

  .search,
  .tool-select,
  .field {
    height: 29px;
    padding: 0 9px;
    border-radius: 6px;
    border: 1px solid var(--sc-border);
    background: var(--sc-bg);
    color: var(--sc-text);
    font-family: inherit;
    font-size: 12px;
    outline: none;
    transition: border-color 110ms ease;
  }

  .search {
    width: 138px;
  }

  .search::placeholder,
  .field::placeholder {
    color: var(--sc-muted);
  }

  .search:focus,
  .tool-select:focus,
  .field:focus {
    border-color: #3b82f6;
  }

  .tool-select {
    cursor: pointer;
  }

  .tool-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 29px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--sc-border);
    background: var(--sc-bg);
    color: var(--sc-text-soft);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
    transition: background 110ms ease, border-color 110ms ease, color 110ms ease;
  }

  .tool-btn:hover,
  .tool-btn.active {
    background: var(--sc-selected);
    border-color: var(--sc-border-strong);
    color: var(--sc-text);
  }

  .filter-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 15px;
    height: 15px;
    padding: 0 4px;
    border-radius: 999px;
    background: #7c3aed;
    color: #ffffff;
    font-size: 10px;
    font-weight: 650;
  }

  .btn-primary-sm {
    height: 29px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid transparent;
    background: #3b82f6;
    color: #ffffff;
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    transition: background 110ms ease, opacity 110ms ease;
  }

  .btn-primary-sm:hover:not(:disabled) {
    background: #2563eb;
  }

  .btn-primary-sm:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .tool-btn:focus-visible,
  .view-tab:focus-visible,
  .view-add:focus-visible,
  .chip:focus-visible,
  .title-btn:focus-visible,
  .new-link:focus-visible,
  .kb-add:focus-visible,
  .g-new:focus-visible,
  .tab-del:focus-visible {
    outline: 2px solid #3b82f6;
    outline-offset: 2px;
  }

  .filter-bar,
  .form-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 9px 11px;
    border-radius: 9px;
    background: var(--sc-bg);
    border: 1px solid var(--sc-border);
  }

  .form-bar {
    border-color: var(--sc-border-strong);
  }

  .filter-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .filter-label,
  .form-label {
    font-size: 12px;
    color: var(--sc-text-soft);
  }

  .form-label strong {
    font-weight: 650;
    color: var(--sc-text);
  }

  .field {
    width: 210px;
    background: var(--sc-pane);
  }

  .filter-clear {
    height: 29px;
    padding: 0 9px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--sc-text-soft);
    font-family: inherit;
    font-size: 12px;
    cursor: pointer;
  }

  .filter-clear:hover {
    background: var(--sc-hover);
    color: var(--sc-text);
  }

  .col-body {
    min-height: 250px;
    animation: col-in 190ms cubic-bezier(0.2, 0, 0, 1);
  }

  @keyframes col-in {
    from {
      opacity: 0;
      transform: translateY(3px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* ---------- Shared bits ---------- */
  .row-dot {
    display: inline-block;
    width: 7px;
    height: 7px;
    border-radius: 2.5px;
    flex-shrink: 0;
  }

  .title-btn {
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--sc-text);
    font-family: inherit;
    font-weight: 500;
    line-height: 1.4;
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    cursor: text;
  }

  .title-btn:hover {
    color: var(--sc-blue);
  }

  .title-edit {
    height: 24px;
    min-width: 120px;
    padding: 1px 6px;
    margin: -2px 0;
    border: 1px solid #3b82f6;
    border-radius: 4px;
    background: var(--sc-pane);
    color: var(--sc-text);
    font-family: inherit;
    font-weight: 500;
    outline: none;
    user-select: text;
  }

  .title-edit.g-title {
    display: block;
    height: 28px;
    min-height: 0;
    width: 100%;
    margin: 0;
    font-size: 13px;
    font-weight: 600;
    -webkit-line-clamp: initial;
    line-clamp: initial;
  }

  .empty-cell {
    padding: 22px 10px !important;
    text-align: center;
    color: var(--sc-muted);
    font-size: 12.5px;
    white-space: normal !important;
  }

  .link-btn {
    padding: 0 2px;
    border: 0;
    background: transparent;
    color: #3b82f6;
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }

  .new-link {
    padding: 4px 6px;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: var(--sc-text-soft);
    font-family: inherit;
    font-size: 12.5px;
    cursor: pointer;
  }

  .new-link:hover {
    background: var(--sc-hover);
    color: var(--sc-text);
  }

  /* ---------- Table ---------- */
  .table-wrap {
    overflow-x: auto;
  }

  .tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 12.5px;
  }

  .tbl th {
    padding: 8px 10px;
    text-align: left;
    font-size: 11px;
    font-weight: 500;
    color: var(--sc-muted);
    border-bottom: 1px solid var(--sc-border);
    white-space: nowrap;
  }

  .th-name {
    min-width: 235px;
  }

  .th-type {
    width: 96px;
  }

  .tbl td {
    padding: 5px 10px;
    border-bottom: 1px solid var(--sc-border);
    vertical-align: middle;
    white-space: nowrap;
  }

  .row:hover td {
    background: color-mix(in srgb, var(--sc-text) 2.5%, transparent);
  }

  .name-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .table-title {
    font-size: 12.5px;
  }

  .type-pill {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 550;
    background: color-mix(in srgb, var(--tc) 14%, transparent);
    color: color-mix(in srgb, var(--tc) 52%, #0c120e);
  }

  :global([data-theme="dark"]) .type-pill {
    color: color-mix(in srgb, var(--tc) 78%, #ffffff);
  }

  .cell-select {
    width: 100%;
    min-width: 108px;
    height: 26px;
    padding: 0 4px;
    border: 1px solid transparent;
    border-radius: 5px;
    background: transparent;
    color: var(--sc-text);
    font-family: inherit;
    font-size: 12px;
    outline: none;
    cursor: pointer;
  }

  .cell-select:hover,
  .cell-select:focus {
    background: var(--sc-bg);
    border-color: var(--sc-border);
  }

  .cell-date {
    width: 128px;
    height: 26px;
    padding: 0 4px;
    border: 1px solid transparent;
    border-radius: 5px;
    background: transparent;
    color: var(--sc-text);
    font-family: inherit;
    font-size: 12px;
    outline: none;
  }

  .cell-date:hover,
  .cell-date:focus {
    background: var(--sc-bg);
    border-color: var(--sc-border);
  }

  .new-row td {
    padding: 5px 10px;
    border-bottom: 0;
  }

  .summary-row td {
    padding: 8px 10px;
    border-bottom: 0;
    border-top: 1px solid var(--sc-border);
    background: color-mix(in srgb, var(--sc-text) 2.5%, transparent);
    font-size: 11px;
    color: var(--sc-muted);
  }

  .summary-count {
    font-weight: 600;
    letter-spacing: 0.03em;
  }

  .summary-muted {
    font-size: 11px;
  }

  /* ---------- Kanban ---------- */
  .kanban-scroll {
    margin: 0 -4px;
    padding: 2px 4px 6px;
    overflow-x: auto;
    overscroll-behavior-x: contain;
  }

  .kanban {
    display: grid;
    grid-template-columns: repeat(4, minmax(185px, 1fr));
    align-items: start;
    gap: 10px;
    min-width: 770px;
    padding-bottom: 4px;
  }

  .kanban.is-dragging {
    cursor: grabbing;
  }

  .kb-col {
    display: flex;
    flex-direction: column;
    gap: 7px;
    min-height: 292px;
    padding: 9px;
    border-radius: 9px;
    background: var(--sc-sidebar);
    border: 1px solid var(--sc-border);
    transition: border-color 120ms ease, background 120ms ease, box-shadow 120ms ease;
  }

  .kb-col.drag-over {
    border-color: rgba(59, 130, 246, 0.7);
    background: color-mix(in srgb, #3b82f6 9%, var(--sc-sidebar));
    box-shadow: inset 0 0 0 1px rgba(59, 130, 246, 0.25);
  }

  .kb-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1px 3px 2px;
  }

  .kb-title {
    font-size: 12px;
    font-weight: 650;
    color: var(--sc-text);
  }

  .kb-count {
    padding: 0 6px;
    border-radius: 999px;
    background: var(--sc-pane);
    border: 1px solid var(--sc-border);
    color: var(--sc-muted);
    font-size: 10.5px;
    line-height: 17px;
  }

  .kb-cards {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .kb-card {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    width: 100%;
    padding: 9px 10px;
    border-radius: 7px;
    background: var(--sc-pane);
    border: 1px solid var(--sc-border);
    text-align: left;
    cursor: grab;
    touch-action: none;
    transition: border-color 110ms ease, background 110ms ease, box-shadow 110ms ease;
  }

  .kb-card:hover {
    border-color: var(--sc-border-strong);
    background: color-mix(in srgb, var(--sc-text) 2%, var(--sc-pane));
  }

  .kb-card.dragging {
    z-index: 20;
    cursor: grabbing;
    pointer-events: none;
    border-color: rgba(59, 130, 246, 0.55);
    background: var(--sc-pane);
    box-shadow:
      0 16px 34px rgba(0, 0, 0, 0.28),
      0 0 0 1px rgba(59, 130, 246, 0.28);
    transition: box-shadow 110ms ease;
  }

  .kb-card-top {
    display: flex;
    align-items: center;
    gap: 7px;
    width: 100%;
    min-width: 0;
  }

  .kb-card-title {
    flex: 1;
    min-width: 0;
    font-size: 12.5px;
    font-weight: 500;
  }

  .kb-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .kb-badge {
    padding: 1px 6px;
    border-radius: 4px;
    background: color-mix(in srgb, var(--sc-text) 6%, transparent);
    color: var(--sc-text-soft);
    font-size: 10.5px;
    white-space: nowrap;
  }

  .kb-empty {
    padding: 8px 4px;
    color: var(--sc-muted);
    font-size: 11.5px;
  }

  .kb-add {
    align-self: flex-start;
    padding: 4px 6px;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: var(--sc-muted);
    font-family: inherit;
    font-size: 12px;
    cursor: pointer;
  }

  .kb-add:hover {
    background: var(--sc-hover);
    color: var(--sc-text);
  }

  /* ---------- List ---------- */
  .list-view {
    display: flex;
    flex-direction: column;
  }

  .list-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 10px;
    border-bottom: 1px solid var(--sc-border);
  }

  .list-row:hover {
    background: color-mix(in srgb, var(--sc-text) 2.5%, transparent);
  }

  .list-marker {
    width: 12px;
    height: 12px;
    border-radius: 3px;
    border: 1.5px solid var(--tc);
    flex-shrink: 0;
  }

  .list-main {
    flex: 1;
    min-width: 0;
    display: flex;
  }

  .list-title {
    font-size: 13.5px;
    font-weight: 500;
    max-width: 100%;
  }

  .list-pills {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .list-pill {
    padding: 2px 7px;
    border-radius: 5px;
    background: color-mix(in srgb, var(--sc-text) 5%, transparent);
    color: var(--sc-muted);
    font-size: 11px;
    white-space: nowrap;
  }

  .list-new {
    align-self: flex-start;
    margin-top: 8px;
  }

  /* ---------- Gallery ---------- */
  .gallery-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 11px;
  }

  .g-card {
    display: flex;
    flex-direction: column;
    border-radius: 9px;
    border: 1px solid var(--sc-border);
    background: var(--sc-pane);
    overflow: hidden;
    transition: border-color 120ms ease, transform 120ms ease, box-shadow 120ms ease;
  }

  .g-card:hover {
    border-color: var(--sc-border-strong);
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(15, 20, 16, 0.07);
  }

  .g-banner {
    height: 62px;
    padding: 9px 11px;
    display: flex;
    align-items: flex-end;
    border-bottom: 1px solid var(--sc-border);
    background: linear-gradient(
      135deg,
      color-mix(in srgb, var(--tc) 26%, transparent),
      color-mix(in srgb, var(--sc-text) 3%, transparent)
    );
  }

  .g-type {
    font-size: 10.5px;
    font-weight: 650;
    letter-spacing: 0.02em;
    color: color-mix(in srgb, var(--tc) 52%, #0c120e);
  }

  :global([data-theme="dark"]) .g-type {
    color: color-mix(in srgb, var(--tc) 78%, #ffffff);
  }

  .g-content {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 11px 11px;
  }

  .g-title {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    white-space: normal;
    overflow: hidden;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.35;
    min-height: 2.7em;
  }

  .g-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .g-chip {
    padding: 1px 6px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--sc-text) 6%, transparent);
    color: var(--sc-text-soft);
    font-size: 10.5px;
    white-space: nowrap;
  }

  .g-tag {
    color: var(--sc-muted);
  }

  .g-new {
    min-height: 138px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 9px;
    border: 1px dashed var(--sc-border-strong);
    background: transparent;
    color: var(--sc-muted);
    font-family: inherit;
    font-size: 12.5px;
    cursor: pointer;
    transition: background 110ms ease, border-color 110ms ease, color 110ms ease;
  }

  .g-new:hover {
    background: var(--sc-bg);
    border-color: var(--sc-text-soft);
    color: var(--sc-text);
  }

  .gallery-empty {
    padding: 14px 10px;
    text-align: center;
  }

  /* ---------- Responsive ---------- */
  @container sc-shell (max-width: 880px) {
    .collection {
      padding: 20px 20px 28px;
    }
  }

  @container sc-shell (max-width: 680px) {
    .collection {
      padding: 16px 14px 24px;
      gap: 12px;
    }

    .col-title {
      font-size: 22px;
    }

    .controls {
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
      padding-bottom: 9px;
    }

    .tabs-group {
      flex-wrap: nowrap;
      overflow-x: auto;
      margin-bottom: 0;
      padding-bottom: 2px;
      scrollbar-width: none;
    }

    .tabs-group::-webkit-scrollbar {
      display: none;
    }

    .view-tab {
      padding: 5px 8px 6px;
    }

    .tools {
      padding-bottom: 0;
    }

    .search {
      flex: 1 1 130px;
    }

    .field {
      flex: 1 1 150px;
      width: auto;
    }

    .list-pill:nth-child(2) {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .col-body {
      animation: none;
    }

    .g-card {
      transition: none;
    }
  }
</style>
