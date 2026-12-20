<script lang="ts">
  import { onMount, tick } from "svelte";
  import { getStroke } from "perfect-freehand";
  import ShowcaseShell, { type ShellRow } from "./ShowcaseShell.svelte";
  import ScIcon from "./ScIcon.svelte";
  import type { ScIconName } from "./icons";
  import { parseInlineLite, parseMarkdownLite, toggleTodoLine } from "../../lib/markdownLite";

  type Tool = "select" | "hand" | "pen" | "eraser";
  type Tone = "plain" | "blue" | "green" | "amber" | "violet";
  type TabId = "collections" | "notes" | "board" | "sync";

  interface Card {
    id: string;
    kind: "note" | "object";
    x: number;
    y: number;
    w: number;
    h: number;
    text: string;
    tone: Tone;
    title?: string;
    meta?: string;
    color?: string;
    rot?: number;
  }

  interface BoardGroup {
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
  }

  interface Stroke {
    id: string;
    size: number;
    points: [number, number][];
  }

  interface BoardLink {
    id: string;
    from: string;
    to: string;
  }

  interface BoardSnapshot {
    cards: Card[];
    groups: BoardGroup[];
    strokes: Stroke[];
    links: BoardLink[];
  }

  type Interaction =
    | { kind: "pan"; startX: number; startY: number; origX: number; origY: number; moved: boolean }
    | {
        kind: "drag-card";
        id: string;
        startX: number;
        startY: number;
        origX: number;
        origY: number;
        zoom: number;
        moved: boolean;
      }
    | {
        kind: "drag-group";
        id: string;
        startX: number;
        startY: number;
        origX: number;
        origY: number;
        zoom: number;
        moved: boolean;
        children: { id: string; x: number; y: number }[];
      }
    | { kind: "draw"; id: string }
    | { kind: "erase"; erased: boolean };

  interface Props {
    onNavigate?: (tab: TabId) => void;
  }

  let { onNavigate }: Props = $props();

  const TOOLS: { id: Tool; label: string; title: string; icon: ScIconName }[] = [
    { id: "select", label: "Select", title: "Select & move (V)", icon: "pointer" },
    { id: "hand", label: "Pan", title: "Pan canvas (H or hold Space)", icon: "hand" },
    { id: "pen", label: "Pen", title: "Draw freehand (P)", icon: "pen" },
    { id: "eraser", label: "Eraser", title: "Erase strokes (E)", icon: "eraser" },
  ];

  const MAP_W = 152;
  const MAP_H = 96;

  function initialCards(): Card[] {
    return [
      {
        id: "card-spec",
        kind: "object",
        x: 68,
        y: 92,
        w: 234,
        h: 148,
        tone: "plain",
        title: "Spec",
        meta: "specs",
        color: "#a78bfa",
        text: "### Local-First Sync Architecture\n- Plain files on disk\n- Rebuildable SQLite index",
      },
      {
        id: "card-folder",
        kind: "note",
        x: 344,
        y: 76,
        w: 198,
        h: 126,
        tone: "blue",
        text: "### Your folder on disk\n- `.md` docs & boards\n- Clean `git diff` history",
      },
      {
        id: "card-sync",
        kind: "note",
        x: 344,
        y: 244,
        w: 198,
        h: 120,
        tone: "green",
        text: "### Live sync\nWatches changes on disk\n- Auto-updates all views\n- Safe conflict checks",
      },
      {
        id: "card-sticky",
        kind: "note",
        x: 580,
        y: 248,
        w: 142,
        h: 106,
        tone: "amber",
        rot: -2,
        text: "### Sketch\nideas freely ✏️",
      },
    ];
  }

  function initialGroups(): BoardGroup[] {
    return [{ id: "group-sync", x: 40, y: 46, w: 636, h: 356, label: "Sync flow" }];
  }

  function initialStrokes(): Stroke[] {
    return [
      {
        id: "stroke-underline",
        size: 3.5,
        points: [
          [82, 274],
          [112, 281],
          [146, 273],
          [182, 281],
          [214, 274],
          [238, 279],
        ],
      },
      {
        id: "stroke-wave",
        size: 3,
        points: [
          [84, 356],
          [110, 349],
          [136, 358],
          [162, 350],
          [190, 358],
          [218, 351],
        ],
      },
    ];
  }

  function initialLinks(): BoardLink[] {
    return [
      { id: "link-1", from: "card-spec", to: "card-folder" },
      { id: "link-2", from: "card-folder", to: "card-sync" },
    ];
  }

  const shellRows: ShellRow[] = [
    { id: "boards", label: "Canvas Boards & Linked…", kind: "doc" },
    { id: "editor", label: "Editor & Rich Blocks", kind: "doc" },
    { id: "objects", label: "Objects, Tasks & Views", kind: "doc" },
    { id: "ai", label: "Shortcuts & AI / MCP Int…", kind: "doc" },
    { id: "welcome", label: "Welcome to karsabase", kind: "globe" },
    { id: "board-launch", label: "Launch Board", kind: "board", color: "#2dd4bf", active: true, interactive: false },
  ];

  function handleRowSelect(id: string) {
    if (id === "editor") onNavigate?.("notes");
    else if (id === "objects") onNavigate?.("collections");
  }

  let boardTitle = $state("Launch Board");
  let cards = $state<Card[]>(initialCards());
  let groups = $state<BoardGroup[]>(initialGroups());
  let strokes = $state<Stroke[]>(initialStrokes());
  let links = $state<BoardLink[]>(initialLinks());

  let tool = $state<Tool>("select");
  let view = $state({ x: 0, y: 0, zoom: 1 });
  let fitMode = $state(true);
  let showMap = $state(false);

  let selectedId = $state<string | null>(null);
  let editingId = $state<string | null>(null);
  let editingGroupId = $state<string | null>(null);
  let linkFrom = $state<string | null>(null);
  let hint = $state("");
  let savedFlash = $state(false);

  let vpW = $state(0);
  let vpH = $state(0);
  let pointerInside = false;
  let spaceDown = $state(false);
  let seq = 10;
  let interaction: Interaction | null = null;
  let editStartText = "";
  let hintTimer: ReturnType<typeof setTimeout> | null = null;
  let savedTimer: ReturnType<typeof setTimeout> | null = null;

  let viewportEl = $state<HTMLDivElement | null>(null);
  let editEl = $state<HTMLTextAreaElement | null>(null);
  let groupInputEl = $state<HTMLInputElement | null>(null);

  let history = $state<BoardSnapshot[]>([takeSnapshot()]);
  let historyIndex = $state(0);

  function takeSnapshot(): BoardSnapshot {
    return JSON.parse(JSON.stringify({ cards, groups, strokes, links })) as BoardSnapshot;
  }

  function applySnapshot(snapshot: BoardSnapshot) {
    cards = JSON.parse(JSON.stringify(snapshot.cards)) as Card[];
    groups = JSON.parse(JSON.stringify(snapshot.groups)) as BoardGroup[];
    strokes = JSON.parse(JSON.stringify(snapshot.strokes)) as Stroke[];
    links = JSON.parse(JSON.stringify(snapshot.links)) as BoardLink[];
    editingId = null;
    editingGroupId = null;
    selectedId = null;
    linkFrom = null;
  }

  function flashSaved() {
    savedFlash = true;
    if (savedTimer) clearTimeout(savedTimer);
    savedTimer = setTimeout(() => {
      savedFlash = false;
      savedTimer = null;
    }, 1300);
  }

  function commit() {
    const next = takeSnapshot();
    history = [...history.slice(0, historyIndex + 1), next].slice(-40);
    historyIndex = history.length - 1;
    flashSaved();
  }

  function undo() {
    if (editingId) finishEdit();
    if (historyIndex <= 0) return;
    historyIndex -= 1;
    applySnapshot(history[historyIndex]);
    flashSaved();
  }

  function redo() {
    if (editingId) finishEdit();
    if (historyIndex >= history.length - 1) return;
    historyIndex += 1;
    applySnapshot(history[historyIndex]);
    flashSaved();
  }

  function showHint(message: string) {
    hint = message;
    if (hintTimer) clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      hint = "";
      hintTimer = null;
    }, 2600);
  }

  function setTool(next: Tool) {
    if (editingId) finishEdit();
    if (editingGroupId) finishGroupEdit();
    tool = next;
    linkFrom = null;
    if (next !== "select") selectedId = null;
  }

  /* ---------- Geometry ---------- */
  function contentBounds() {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const group of groups) {
      minX = Math.min(minX, group.x);
      minY = Math.min(minY, group.y);
      maxX = Math.max(maxX, group.x + group.w);
      maxY = Math.max(maxY, group.y + group.h);
    }
    for (const card of cards) {
      minX = Math.min(minX, card.x);
      minY = Math.min(minY, card.y);
      maxX = Math.max(maxX, card.x + card.w);
      maxY = Math.max(maxY, card.y + card.h);
    }
    if (!Number.isFinite(minX)) {
      return { x: 0, y: 0, w: 1, h: 1, empty: true };
    }
    return { x: minX, y: minY, w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY), empty: false };
  }

  function fitView() {
    const el = viewportEl;
    if (!el) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    const b = contentBounds();
    const padX = 26;
    const padTop = 64;
    const padBottom = 58;
    if (b.empty) {
      view = { zoom: 1, x: w / 2, y: h / 2 };
      fitMode = true;
      return;
    }
    const rawZoom = Math.min((w - padX * 2) / b.w, (h - padTop - padBottom) / b.h);
    const minZoom = w < 520 ? 0.74 : 0.4;
    const zoom = Math.min(1.05, Math.max(minZoom, rawZoom));
    view = {
      zoom,
      x: (w - b.w * zoom) / 2 - b.x * zoom,
      y: padTop + (h - padTop - padBottom - b.h * zoom) / 2 - b.y * zoom,
    };
    fitMode = true;
  }

  function clientToWorld(clientX: number, clientY: number) {
    const el = viewportEl;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    return {
      x: (clientX - rect.left - view.x) / view.zoom,
      y: (clientY - rect.top - view.y) / view.zoom,
    };
  }

  function zoomAt(px: number, py: number, nextZoom: number) {
    const wx = (px - view.x) / view.zoom;
    const wy = (py - view.y) / view.zoom;
    view = { zoom: nextZoom, x: px - wx * nextZoom, y: py - wy * nextZoom };
    fitMode = false;
  }

  function stepZoom(direction: number) {
    const el = viewportEl;
    if (!el) return;
    const currentPct = Math.round((view.zoom * 100) / 25) * 25;
    const nextPct = Math.min(200, Math.max(50, currentPct + direction * 25));
    zoomAt(el.clientWidth / 2, el.clientHeight / 2, nextPct / 100);
  }

  /* ---------- Strokes ---------- */
  function strokePath(stroke: Stroke): string {
    const outline = getStroke(stroke.points, {
      size: stroke.size,
      thinning: 0.55,
      smoothing: 0.55,
      streamline: 0.5,
      easing: (t) => t,
    });
    if (outline.length < 2) return "";
    const d: (string | number)[] = ["M", outline[0][0], outline[0][1], "Q"];
    for (let i = 0; i < outline.length; i++) {
      const current = outline[i];
      const next = outline[(i + 1) % outline.length];
      d.push(current[0], current[1], (current[0] + next[0]) / 2, (current[1] + next[1]) / 2);
      if (i < outline.length - 1) d.push("Q");
    }
    d.push("Z");
    return d.join(" ");
  }

  function segmentDistance(
    px: number,
    py: number,
    ax: number,
    ay: number,
    bx: number,
    by: number
  ): number {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSq = dx * dx + dy * dy;
    if (lengthSq === 0) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSq));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  function strokeHit(stroke: Stroke, wx: number, wy: number, reach: number): boolean {
    const radius = reach + stroke.size / 2;
    const pts = stroke.points;
    if (pts.length === 1) return Math.hypot(wx - pts[0][0], wy - pts[0][1]) <= radius;
    for (let i = 0; i < pts.length - 1; i++) {
      if (segmentDistance(wx, wy, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]) <= radius) {
        return true;
      }
    }
    return false;
  }

  function eraseAt(wx: number, wy: number) {
    const reach = 9 / view.zoom;
    const next = strokes.filter((stroke) => !strokeHit(stroke, wx, wy, reach));
    if (next.length !== strokes.length) {
      strokes = next;
      if (interaction && interaction.kind === "erase") interaction.erased = true;
    }
  }

  /* ---------- Links ---------- */
  function linkPath(link: BoardLink): string | null {
    const a = cards.find((card) => card.id === link.from);
    const b = cards.find((card) => card.id === link.to);
    if (!a || !b) return null;
    const acx = a.x + a.w / 2;
    const acy = a.y + a.h / 2;
    const bcx = b.x + b.w / 2;
    const bcy = b.y + b.h / 2;
    const dx = bcx - acx;
    const dy = bcy - acy;
    let sx: number;
    let sy: number;
    let ex: number;
    let ey: number;
    let c1x: number;
    let c1y: number;
    let c2x: number;
    let c2y: number;
    if (Math.abs(dx) >= Math.abs(dy)) {
      const dir = dx >= 0 ? 1 : -1;
      sx = dir > 0 ? a.x + a.w : a.x;
      sy = acy;
      ex = dir > 0 ? b.x : b.x + b.w;
      ey = bcy;
      const bend = Math.max(26, Math.abs(ex - sx) * 0.45);
      c1x = sx + dir * bend;
      c1y = sy;
      c2x = ex - dir * bend;
      c2y = ey;
    } else {
      const dir = dy >= 0 ? 1 : -1;
      sx = acx;
      sy = dir > 0 ? a.y + a.h : a.y;
      ex = bcx;
      ey = dir > 0 ? b.y : b.y + b.h;
      const bend = Math.max(22, Math.abs(ey - sy) * 0.45);
      c1x = sx;
      c1y = sy + dir * bend;
      c2x = ex;
      c2y = ey - dir * bend;
    }
    return `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${ex} ${ey}`;
  }

  function startLink() {
    if (editingId) finishEdit();
    if (linkFrom) {
      linkFrom = null;
      return;
    }
    if (tool !== "select") tool = "select";
    const sourceId = selectedId;
    if (!sourceId || !cards.some((card) => card.id === sourceId)) {
      showHint("Select a card first, then click + Link.");
      return;
    }
    linkFrom = sourceId;
  }

  /* ---------- Adding & editing ---------- */
  function viewportCenterWorld() {
    const el = viewportEl;
    if (!el) return { x: 0, y: 0 };
    return {
      x: (el.clientWidth / 2 - view.x) / view.zoom,
      y: (el.clientHeight / 2 - view.y) / view.zoom,
    };
  }

  async function addCard() {
    if (editingId) finishEdit();
    if (editingGroupId) finishGroupEdit();
    const center = viewportCenterWorld();
    const jitter = (seq % 4) * 14;
    const id = `card-${++seq}`;
    const w = 204;
    const h = 128;
    cards = [
      ...cards,
      {
        id,
        kind: "note",
        x: Math.round(center.x - w / 2 + jitter),
        y: Math.round(center.y - h / 2 + jitter),
        w,
        h,
        tone: "plain",
        text: "",
      },
    ];
    tool = "select";
    linkFrom = null;
    selectedId = id;
    commit();
    await beginEdit(cards.find((card) => card.id === id)!);
  }

  function addGroup() {
    if (editingId) finishEdit();
    if (editingGroupId) finishGroupEdit();
    const center = viewportCenterWorld();
    const id = `group-${++seq}`;
    const count = groups.length + 1;
    groups = [
      ...groups,
      {
        id,
        x: Math.round(center.x - 150),
        y: Math.round(center.y - 95),
        w: 300,
        h: 190,
        label: `Group ${count}`,
      },
    ];
    commit();
  }

  async function beginEdit(card: Card) {
    if (card.kind !== "note") return;
    if (tool !== "select") return;
    linkFrom = null;
    selectedId = card.id;
    editingId = card.id;
    editStartText = card.text;
    await tick();
    if (editEl) {
      editEl.focus();
      const len = editEl.value.length;
      editEl.setSelectionRange(len, len);
    }
  }

  function finishEdit() {
    if (!editingId) return;
    const card = cards.find((entry) => entry.id === editingId);
    if (card && card.text !== editStartText) commit();
    editingId = null;
  }

  function onEditKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      finishEdit();
      (event.currentTarget as HTMLTextAreaElement).blur();
    }
  }

  function toggleCardTodo(card: Card, line: number) {
    card.text = toggleTodoLine(card.text, line);
    commit();
  }

  async function beginGroupEdit(group: BoardGroup) {
    editingGroupId = group.id;
    await tick();
    groupInputEl?.focus();
    groupInputEl?.select();
  }

  function finishGroupEdit() {
    if (!editingGroupId) return;
    const group = groups.find((entry) => entry.id === editingGroupId);
    if (group && !group.label.trim()) group.label = "Group";
    editingGroupId = null;
  }

  function onGroupKeydown(event: KeyboardEvent) {
    if (event.key === "Enter" || event.key === "Escape") {
      event.preventDefault();
      finishGroupEdit();
    }
  }

  /* ---------- Pointer interactions ---------- */
  function onViewportPointerDown(event: PointerEvent) {
    if (event.button !== 0 && event.button !== 1) return;
    const target = event.target as HTMLElement | null;
    if (!target) return;
    if (target.closest(".board-toolbar, .zoom-bar, .board-minimap, .board-hint")) return;
    if (target.closest("input, textarea, select")) return;
    if (editingId) finishEdit();
    if (editingGroupId) finishGroupEdit();

    const cardEl = target.closest<HTMLElement>("[data-link-card]");
    const cardId = cardEl?.dataset.linkCard ?? null;

    if (linkFrom) {
      if (cardId && cardId !== linkFrom && !links.some((l) => l.from === linkFrom && l.to === cardId)) {
        links = [...links, { id: `link-${++seq}`, from: linkFrom, to: cardId }];
        commit();
        selectedId = cardId;
      }
      linkFrom = null;
      return;
    }

    const groupLabelEl = target.closest<HTMLElement>("[data-group-id]");
    if (groupLabelEl && tool === "select" && !spaceDown && editingGroupId !== groupLabelEl.dataset.groupId) {
      selectedId = null;
      startGroupDrag(event, groupLabelEl.dataset.groupId!);
      return;
    }

    if (target.closest("button, [role='button']")) return;

    if (tool === "hand" || spaceDown || event.button === 1) {
      if (editingId) (document.activeElement as HTMLElement | null)?.blur();
      interaction = {
        kind: "pan",
        startX: event.clientX,
        startY: event.clientY,
        origX: view.x,
        origY: view.y,
        moved: false,
      };
      return;
    }

    const world = clientToWorld(event.clientX, event.clientY);

    if (tool === "pen") {
      if (editingId) (document.activeElement as HTMLElement | null)?.blur();
      const id = `stroke-${++seq}`;
      strokes = [...strokes, { id, size: 4, points: [[world.x, world.y]] }];
      interaction = { kind: "draw", id };
      return;
    }

    if (tool === "eraser") {
      if (editingId) (document.activeElement as HTMLElement | null)?.blur();
      interaction = { kind: "erase", erased: false };
      eraseAt(world.x, world.y);
      return;
    }

    // Select tool
    if (cardId) {
      selectedId = cardId;
      if (editingId && editingId !== cardId) {
        (document.activeElement as HTMLElement | null)?.blur();
      }
      const card = cards.find((entry) => entry.id === cardId);
      if (card) {
        interaction = {
          kind: "drag-card",
          id: cardId,
          startX: event.clientX,
          startY: event.clientY,
          origX: card.x,
          origY: card.y,
          zoom: view.zoom,
          moved: false,
        };
      }
      return;
    }

    // Empty canvas: clear selection, and dragging the background pans the board.
    selectedId = null;
    interaction = {
      kind: "pan",
      startX: event.clientX,
      startY: event.clientY,
      origX: view.x,
      origY: view.y,
      moved: false,
    };
  }

  function startGroupDrag(event: PointerEvent, groupId: string) {
    const group = groups.find((entry) => entry.id === groupId);
    if (!group) return;
    const children = cards
      .filter((card) => {
        const cx = card.x + card.w / 2;
        const cy = card.y + card.h / 2;
        return cx >= group.x && cx <= group.x + group.w && cy >= group.y && cy <= group.y + group.h;
      })
      .map((card) => ({ id: card.id, x: card.x, y: card.y }));
    interaction = {
      kind: "drag-group",
      id: groupId,
      startX: event.clientX,
      startY: event.clientY,
      origX: group.x,
      origY: group.y,
      zoom: view.zoom,
      moved: false,
      children,
    };
  }

  function onWindowPointerMove(event: PointerEvent) {
    const active = interaction;
    if (!active) return;
    if (active.kind === "pan") {
      const dx = event.clientX - active.startX;
      const dy = event.clientY - active.startY;
      if (!active.moved && Math.hypot(dx, dy) < 3) return;
      active.moved = true;
      fitMode = false;
      view = { ...view, x: active.origX + dx, y: active.origY + dy };
      return;
    }
    if (active.kind === "drag-card") {
      const dx = (event.clientX - active.startX) / active.zoom;
      const dy = (event.clientY - active.startY) / active.zoom;
      if (!active.moved && Math.hypot(dx, dy) * active.zoom < 3) return;
      active.moved = true;
      const card = cards.find((entry) => entry.id === active.id);
      if (card) {
        card.x = active.origX + dx;
        card.y = active.origY + dy;
      }
      return;
    }
    if (active.kind === "drag-group") {
      const dx = (event.clientX - active.startX) / active.zoom;
      const dy = (event.clientY - active.startY) / active.zoom;
      if (!active.moved && Math.hypot(dx, dy) * active.zoom < 3) return;
      active.moved = true;
      const group = groups.find((entry) => entry.id === active.id);
      if (group) {
        group.x = active.origX + dx;
        group.y = active.origY + dy;
      }
      for (const child of active.children) {
        const card = cards.find((entry) => entry.id === child.id);
        if (card) {
          card.x = child.x + dx;
          card.y = child.y + dy;
        }
      }
      return;
    }
    if (active.kind === "draw") {
      const world = clientToWorld(event.clientX, event.clientY);
      const stroke = strokes.find((entry) => entry.id === active.id);
      if (!stroke) return;
      const last = stroke.points[stroke.points.length - 1];
      if (Math.hypot(world.x - last[0], world.y - last[1]) >= 1.4 / view.zoom) {
        stroke.points.push([Math.round(world.x * 10) / 10, Math.round(world.y * 10) / 10]);
      }
      return;
    }
    if (active.kind === "erase") {
      const world = clientToWorld(event.clientX, event.clientY);
      eraseAt(world.x, world.y);
    }
  }

  function onWindowPointerUp() {
    if (!interaction) return;
    const finished = interaction;
    interaction = null;
    if (finished.kind === "drag-card" || finished.kind === "drag-group") {
      if (finished.moved) commit();
      return;
    }
    if (finished.kind === "draw") {
      const stroke = strokes.find((entry) => entry.id === finished.id);
      if (!stroke) return;
      if (stroke.points.length < 2) {
        strokes = strokes.filter((entry) => entry.id !== finished.id);
        return;
      }
      commit();
      return;
    }
    if (finished.kind === "erase" && finished.erased) commit();
  }

  function onViewportWheel(event: WheelEvent) {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const el = viewportEl;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const factor = Math.exp(-event.deltaY * 0.0015);
    const nextZoom = Math.min(2.2, Math.max(0.4, view.zoom * factor));
    zoomAt(px, py, nextZoom);
  }

  function isTypingTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
  }

  function onWindowKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      if (linkFrom) linkFrom = null;
      if (hint) hint = "";
      return;
    }
    // Ignore shortcuts while the board lives in a hidden tab panel.
    if (!viewportEl || viewportEl.offsetParent === null) return;
    if (!pointerInside && !interaction) return;
    if (isTypingTarget(event.target)) return;

    if (event.key === " " || event.code === "Space") {
      // Let keyboard-focused controls activate normally.
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("button, a, [role='button'], [role='checkbox']")
      ) {
        return;
      }
      if (!spaceDown) {
        event.preventDefault();
        spaceDown = true;
      }
      return;
    }

    const mod = event.ctrlKey || event.metaKey;
    if (mod && event.key.toLowerCase() === "z") {
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
      return;
    }
    if (mod && event.key.toLowerCase() === "y") {
      event.preventDefault();
      redo();
      return;
    }
    if (mod) return;

    if (event.key === "v" || event.key === "V") setTool("select");
    else if (event.key === "h" || event.key === "H") setTool("hand");
    else if (event.key === "p" || event.key === "P") setTool("pen");
    else if (event.key === "e" || event.key === "E") setTool("eraser");
  }

  function onWindowKeyup(event: KeyboardEvent) {
    if (event.key === " " || event.code === "Space") spaceDown = false;
  }

  function onWindowBlur() {
    spaceDown = false;
    pointerInside = false;
  }

  onMount(() => {
    const el = viewportEl;
    if (!el) return;
    const resizeObserver = new ResizeObserver(() => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const firstMeasure = vpW === 0 || vpH === 0;
      vpW = w;
      vpH = h;
      if (firstMeasure || fitMode) fitView();
    });
    resizeObserver.observe(el);

    const onEnter = () => {
      pointerInside = true;
    };
    const onLeave = () => {
      pointerInside = false;
      spaceDown = false;
    };
    el.addEventListener("pointerdown", onViewportPointerDown);
    el.addEventListener("wheel", onViewportWheel, { passive: false });
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);

    return () => {
      resizeObserver.disconnect();
      el.removeEventListener("pointerdown", onViewportPointerDown);
      el.removeEventListener("wheel", onViewportWheel);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      if (hintTimer) clearTimeout(hintTimer);
      if (savedTimer) clearTimeout(savedTimer);
    };
  });

  let minimap = $derived.by(() => {
    if (!vpW || !vpH) return null;
    const b = contentBounds();
    const vx0 = -view.x / view.zoom;
    const vy0 = -view.y / view.zoom;
    const vx1 = vx0 + vpW / view.zoom;
    const vy1 = vy0 + vpH / view.zoom;
    const bMinX = b.empty ? vx0 : b.x;
    const bMinY = b.empty ? vy0 : b.y;
    const bMaxX = b.empty ? vx1 : b.x + b.w;
    const bMaxY = b.empty ? vy1 : b.y + b.h;
    const minX = Math.min(bMinX, vx0) - 24;
    const minY = Math.min(bMinY, vy0) - 24;
    const maxX = Math.max(bMaxX, vx1) + 24;
    const maxY = Math.max(bMaxY, vy1) + 24;
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    const scale = Math.min(MAP_W / spanX, MAP_H / spanY);
    const offsetX = (MAP_W - spanX * scale) / 2;
    const offsetY = (MAP_H - spanY * scale) / 2;
    const mapX = (x: number) => offsetX + (x - minX) * scale;
    const mapY = (y: number) => offsetY + (y - minY) * scale;
    return {
      groups: groups.map((group) => ({
        id: group.id,
        x: mapX(group.x),
        y: mapY(group.y),
        w: group.w * scale,
        h: group.h * scale,
      })),
      cards: cards.map((card) => ({
        id: card.id,
        x: mapX(card.x),
        y: mapY(card.y),
        w: Math.max(2, card.w * scale),
        h: Math.max(2, card.h * scale),
        tone: card.tone,
      })),
      view: {
        x: mapX(vx0),
        y: mapY(vy0),
        w: (vpW / view.zoom) * scale,
        h: (vpH / view.zoom) * scale,
      },
    };
  });

  let zoomPercent = $derived(Math.round(view.zoom * 100));
</script>

<svelte:window
  onpointermove={onWindowPointerMove}
  onpointerup={onWindowPointerUp}
  onpointercancel={onWindowPointerUp}
  onkeydown={onWindowKeydown}
  onkeyup={onWindowKeyup}
  onblur={onWindowBlur}
/>

{#snippet inline(text: string)}
  {#each parseInlineLite(text) as tok, i (i)}{#if tok.kind === "code"}<code class="b-code">{tok.text}</code>{:else if tok.kind === "bold"}<strong>{tok.text}</strong>{:else if tok.kind === "italic"}<em>{tok.text}</em>{:else}{tok.text}{/if}{/each}
{/snippet}

{#snippet cardBody(card: Card)}
  {#each parseMarkdownLite(card.text) as block (block.line)}
    {#if block.type === "heading"}
      <div class="b-h b-h{block.level ?? 2}">{@render inline(block.text)}</div>
    {:else if block.type === "bullet"}
      <div class="b-li">
        <span class="b-dot" aria-hidden="true"></span>
        <span>{@render inline(block.text)}</span>
      </div>
    {:else if block.type === "numbered"}
      <div class="b-li">
        <span class="b-num" aria-hidden="true">{block.order}.</span>
        <span>{@render inline(block.text)}</span>
      </div>
    {:else if block.type === "todo"}
      <div class="b-li">
        <button
          type="button"
          class={{ "b-check": true, done: block.checked }}
          role="checkbox"
          aria-checked={Boolean(block.checked)}
          aria-label={block.text}
          onclick={() => toggleCardTodo(card, block.line)}
        >
          {#if block.checked}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7" /></svg>
          {/if}
        </button>
        <span class={{ "b-done": Boolean(block.checked) }}>{@render inline(block.text)}</span>
      </div>
    {:else if block.type === "quote"}
      <div class="b-quote">{@render inline(block.text)}</div>
    {:else if block.type === "code"}
      <pre class="b-pre"><code>{block.text}</code></pre>
    {:else}
      <div class="b-p">{@render inline(block.text)}</div>
    {/if}
  {/each}
{/snippet}

<ShowcaseShell
  tabLabel={boardTitle || "Untitled board"}
  tabIcon="board"
  tabColor="#2dd4bf"
  spaceName="Personal Space"
  folderLabel="Getting Started"
  folderCount={4}
  rows={shellRows}
  onRowSelect={handleRowSelect}
>
  <div class="board-page">
    <div class="board-topbar">
      <input
        class="board-title-input"
        type="text"
        placeholder="Untitled board"
        aria-label="Board title"
        bind:value={boardTitle}
      />
      <span class="board-badge">Board</span>
      <span class="board-saved" aria-live="polite">{savedFlash ? "Saved" : ""}</span>
    </div>

    <div
      class={{
        "board-viewport": true,
        "tool-hand": tool === "hand" || spaceDown,
        "tool-draw": tool === "pen" || tool === "eraser",
        "link-mode": linkFrom !== null,
      }}
      bind:this={viewportEl}
      role="group"
      aria-label="Launch Board canvas preview"
    >
      <div
        class="board-world"
        style={`transform: translate(${view.x}px, ${view.y}px) scale(${view.zoom});`}
      >
        {#each groups as group (group.id)}
          <div
            class="board-group"
            style={`left:${group.x}px; top:${group.y}px; width:${group.w}px; height:${group.h}px;`}
          >
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <div
              class="group-label"
              data-group-id={group.id}
              ondblclick={() => void beginGroupEdit(group)}
            >
              {#if editingGroupId === group.id}
                <input
                  bind:this={groupInputEl}
                  class="group-input"
                  type="text"
                  aria-label="Group name"
                  value={group.label}
                  oninput={(event) => (group.label = event.currentTarget.value)}
                  onblur={finishGroupEdit}
                  onkeydown={onGroupKeydown}
                />
              {:else}
                <span>{group.label}</span>
              {/if}
            </div>
          </div>
        {/each}

        <svg class="board-svg" aria-hidden="true">
          {#each strokes as stroke (stroke.id)}
            <path class="board-stroke" d={strokePath(stroke)} />
          {/each}
        </svg>

        <svg class="board-svg" aria-hidden="true">
          <defs>
            <marker
              id="ks-board-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--board-link)" />
            </marker>
          </defs>
          {#each links as link (link.id)}
            {#if linkPath(link)}
              <path class="board-link" d={linkPath(link)} marker-end="url(#ks-board-arrow)" />
            {/if}
          {/each}
        </svg>

        {#each cards as card (card.id)}
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div
            class={{
              "bcard": true,
              [`tone-${card.tone}`]: true,
              "kind-object": card.kind === "object",
              selected: selectedId === card.id || linkFrom === card.id,
              editing: editingId === card.id,
              "sticky-card": card.tone === "amber",
              "link-target": linkFrom !== null && linkFrom !== card.id,
            }}
            data-link-card={card.id}
            style={`left:${card.x}px; top:${card.y}px; width:${card.w}px; height:${card.h}px;${
              card.kind === "object" ? `--card-accent:${card.color ?? "#a78bfa"};` : ""
            }${card.rot ? `rotate:${card.rot}deg;` : ""}`}
            ondblclick={() => void beginEdit(card)}
          >
            {#if card.kind === "object"}
              <div class="obj-head">
                <span class="obj-dot" style:background={card.color ?? "#a78bfa"}></span>
                <span class="obj-type">{card.title}</span>
                {#if card.meta}
                  <span class="obj-sep" aria-hidden="true">·</span>
                  <span class="obj-meta">{card.meta}</span>
                {/if}
              </div>
            {/if}

            <div class="card-body">
              {#if editingId === card.id}
                <textarea
                  bind:this={editEl}
                  class="card-edit"
                  aria-label="Edit card markdown"
                  spellcheck="false"
                  autocapitalize="off"
                  autocomplete="off"
                  value={card.text}
                  oninput={(event) => (card.text = event.currentTarget.value)}
                  onblur={finishEdit}
                  onkeydown={onEditKeydown}
                ></textarea>
              {:else if card.text.trim()}
                {@render cardBody(card)}
              {:else}
                <div class="b-placeholder">Double-click to edit</div>
              {/if}
            </div>

            {#if editingId !== card.id && card.kind === "note" && selectedId === card.id && tool === "select" && !linkFrom}
              <button
                type="button"
                class="card-edit-btn"
                title="Edit card"
                aria-label="Edit card"
                onclick={() => void beginEdit(card)}
              >
                <ScIcon name="pen" size={11} />
              </button>
            {/if}
          </div>
        {/each}
      </div>

      <div class="board-toolbar" role="toolbar" aria-label="Board tools">
        <div class="tb-tools">
          {#each TOOLS as item (item.id)}
            <button
              type="button"
              class={{ "tb-tool": true, active: tool === item.id }}
              aria-pressed={tool === item.id}
              aria-label={item.label}
              title={item.title}
              onclick={() => setTool(item.id)}
            >
              <ScIcon name={item.icon} size={15} />
            </button>
          {/each}
        </div>

        <button type="button" class="tb-text" title="Add a markdown card" onclick={() => void addCard()}>
          <ScIcon name="plus" size={12} />
          <span>Card</span>
        </button>
        <button type="button" class="tb-text" title="Add a group frame" onclick={addGroup}>
          <ScIcon name="plus" size={12} />
          <span>Group</span>
        </button>
        <button
          type="button"
          class={{ "tb-text": true, active: linkFrom !== null }}
          title="Connect two cards: select a card, then click + Link"
          onclick={startLink}
        >
          <ScIcon name="plus" size={12} />
          <span>Link</span>
        </button>

        <span class="tb-sep" aria-hidden="true"></span>

        <button
          type="button"
          class="tb-tool"
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
          disabled={historyIndex <= 0}
          onclick={undo}
        >
          <ScIcon name="undo" size={15} />
        </button>
        <button
          type="button"
          class="tb-tool"
          title="Redo (Ctrl+Shift+Z)"
          aria-label="Redo"
          disabled={historyIndex >= history.length - 1}
          onclick={redo}
        >
          <ScIcon name="redo" size={15} />
        </button>
      </div>

      {#if linkFrom || hint}
        <div class="board-hint" role="status">
          {linkFrom ? "Click another card to connect — Esc to cancel" : hint}
        </div>
      {/if}

      {#if showMap && minimap}
        <div class="board-minimap" aria-hidden="true">
          <svg viewBox="0 0 {MAP_W} {MAP_H}" width={MAP_W} height={MAP_H}>
            {#each minimap.groups as group (group.id)}
              <rect class="mm-group" x={group.x} y={group.y} width={group.w} height={group.h} rx="2.5" />
            {/each}
            {#each minimap.cards as card (card.id)}
              <rect
                class="mm-card mm-{card.tone}"
                x={card.x}
                y={card.y}
                width={card.w}
                height={card.h}
                rx="1.5"
              />
            {/each}
            <rect class="mm-view" x={minimap.view.x} y={minimap.view.y} width={minimap.view.w} height={minimap.view.h} rx="2" />
          </svg>
        </div>
      {/if}

      <div class="zoom-bar" role="group" aria-label="Board zoom">
        <button
          type="button"
          class={{ "zb-text": true, active: showMap }}
          aria-pressed={showMap}
          onclick={() => (showMap = !showMap)}
        >
          Map
        </button>
        <span class="zb-sep" aria-hidden="true"></span>
        <button type="button" class="zb-text" title="Fit board to view" onclick={fitView}>Fit</button>
        <span class="zb-sep" aria-hidden="true"></span>
        <button type="button" class="zb-btn" title="Zoom out" aria-label="Zoom out" onclick={() => stepZoom(-1)}>
          <ScIcon name="minus" size={12} />
        </button>
        <span class="zb-readout" aria-live="polite">{zoomPercent}%</span>
        <button type="button" class="zb-btn" title="Zoom in" aria-label="Zoom in" onclick={() => stepZoom(1)}>
          <ScIcon name="plus" size={12} />
        </button>
      </div>
    </div>
  </div>
</ShowcaseShell>

<style>
  .board-page {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    background: var(--sc-pane);
  }

  .board-topbar {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 44px;
    padding: 0 16px;
    flex-shrink: 0;
  }

  .board-title-input {
    width: min(280px, 55%);
    height: 28px;
    padding: 0 6px;
    margin-left: -6px;
    border: 1px solid transparent;
    border-radius: 6px;
    background: transparent;
    color: var(--sc-text);
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 600;
    letter-spacing: -0.01em;
    outline: none;
  }

  .board-title-input:hover {
    background: var(--sc-bg);
  }

  .board-title-input:focus {
    background: var(--sc-bg);
    border-color: var(--sc-border-strong);
  }

  .board-badge {
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--sc-bg);
    border: 1px solid var(--sc-border);
    color: var(--sc-muted);
    font-size: 11px;
    font-weight: 500;
  }

  .board-saved {
    margin-left: auto;
    font-size: 11.5px;
    color: var(--sc-muted);
  }

  /* ---------- Viewport & world ---------- */
  .board-viewport {
    --board-bg: #fbfcfa;
    --board-dot: rgba(15, 20, 16, 0.13);
    --board-stroke: #1f2937;
    --board-link: #8a94a6;

    position: relative;
    height: 560px;
    overflow: hidden;
    touch-action: pan-y;
    background-color: var(--board-bg);
    background-image: radial-gradient(var(--board-dot) 1px, transparent 1.2px);
    background-size: 20px 20px;
    background-position: 10px 10px;
    cursor: grab;
    user-select: none;
  }

  :global([data-theme="dark"]) .board-viewport {
    --board-bg: #0e1210;
    --board-dot: rgba(255, 255, 255, 0.12);
    --board-stroke: #e5e7eb;
    --board-link: #7b8699;
  }

  .board-viewport.tool-hand {
    cursor: grab;
    touch-action: none;
  }

  .board-viewport.tool-draw {
    cursor: crosshair;
    touch-action: none;
  }

  .board-viewport.link-mode {
    cursor: crosshair;
  }

  .board-world {
    position: absolute;
    left: 0;
    top: 0;
    width: 0;
    height: 0;
    transform-origin: 0 0;
  }

  .board-svg {
    position: absolute;
    left: 0;
    top: 0;
    width: 1px;
    height: 1px;
    overflow: visible;
    pointer-events: none;
  }

  .board-stroke {
    fill: var(--board-stroke);
    stroke: none;
  }

  .board-link {
    fill: none;
    stroke: var(--board-link);
    stroke-width: 1.8;
    stroke-linecap: round;
  }

  /* ---------- Groups ---------- */
  .board-group {
    position: absolute;
    border-radius: 14px;
    border: 1.5px dashed color-mix(in srgb, var(--sc-text) 20%, transparent);
    background: color-mix(in srgb, var(--sc-text) 2.5%, transparent);
  }

  .group-label {
    position: absolute;
    left: 12px;
    top: -12px;
    display: inline-flex;
    align-items: center;
    height: 24px;
    padding: 0 8px;
    border-radius: 6px;
    background: var(--sc-pane);
    border: 1px solid var(--sc-border-strong);
    color: var(--sc-text-soft);
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.005em;
    white-space: nowrap;
    cursor: grab;
    max-width: calc(100% - 24px);
  }

  .group-input {
    width: 110px;
    height: 18px;
    padding: 0 2px;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--sc-text);
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 600;
    user-select: text;
  }

  /* ---------- Cards ---------- */
  .bcard {
    --bc-bg: #ffffff;
    --bc-border: rgba(15, 20, 16, 0.13);
    --bc-text: #17191b;
    --bc-soft: #3c4441;
    --bc-muted: #77807b;
    --bc-accent: #6d28d9;
    --bc-code-bg: rgba(15, 20, 16, 0.07);
    --bc-shadow: 0 1px 2px rgba(15, 20, 16, 0.05), 0 10px 24px -12px rgba(15, 20, 16, 0.18);

    position: absolute;
    display: flex;
    flex-direction: column;
    border-radius: 10px;
    background: var(--bc-bg);
    border: 1px solid var(--bc-border);
    box-shadow: var(--bc-shadow);
    color: var(--bc-text);
    text-align: left;
    cursor: grab;
  }

  :global([data-theme="dark"]) .bcard {
    --bc-bg: #181d1a;
    --bc-border: rgba(255, 255, 255, 0.1);
    --bc-text: #f1f4f2;
    --bc-soft: #c3cac5;
    --bc-muted: #8a938d;
    --bc-accent: #a78bfa;
    --bc-code-bg: rgba(255, 255, 255, 0.09);
    --bc-shadow: 0 1px 2px rgba(0, 0, 0, 0.3), 0 14px 30px -14px rgba(0, 0, 0, 0.55);
  }

  .bcard.selected,
  .bcard.editing {
    outline: 2px solid #3b82f6;
    outline-offset: 2px;
    z-index: 4;
  }

  .bcard.editing {
    cursor: default;
  }

  .bcard.link-target:hover {
    outline: 2px dashed #3b82f6;
    outline-offset: 2px;
    cursor: crosshair;
  }

  .bcard.kind-object {
    border-left: 3.5px solid var(--card-accent, #a78bfa);
  }

  .obj-head {
    display: flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
    padding: 6px 10px;
    border-bottom: 1px solid var(--sc-border);
    background: color-mix(in srgb, var(--sc-text) 2.5%, transparent);
    border-radius: 6px 9px 0 0;
    font-size: 10.5px;
    color: var(--sc-text-soft);
    flex-shrink: 0;
  }

  .obj-dot {
    width: 6px;
    height: 6px;
    border-radius: 2px;
    flex-shrink: 0;
  }

  .obj-type {
    font-weight: 600;
    flex-shrink: 0;
  }

  .obj-sep {
    opacity: 0.45;
    flex-shrink: 0;
  }

  .obj-meta {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--sc-muted);
  }

  .card-body {
    flex: 1;
    min-height: 0;
    padding: 9px 11px 10px;
    display: flex;
    flex-direction: column;
    gap: 3px;
    overflow: hidden;
    font-size: 12px;
    line-height: 1.45;
    color: var(--bc-soft);
  }

  .card-edit {
    flex: 1;
    width: 100%;
    min-height: 0;
    padding: 0;
    margin: 0;
    border: 0;
    outline: none;
    resize: none;
    background: transparent;
    color: var(--bc-text);
    font-family: var(--font-mono);
    font-size: 10.5px;
    line-height: 1.55;
    user-select: text;
    cursor: text;
  }

  .card-edit-btn {
    position: absolute;
    top: -11px;
    right: -11px;
    width: 24px;
    height: 24px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    border: 1px solid var(--sc-border-strong);
    background: var(--sc-pane);
    color: var(--sc-text-soft);
    box-shadow: 0 2px 6px rgba(15, 20, 16, 0.12);
    cursor: pointer;
  }

  .card-edit-btn:hover {
    color: var(--sc-text);
    border-color: var(--sc-text-soft);
  }

  /* Tone variants */
  .tone-blue {
    --bc-bg: #f1f6fe;
    --bc-border: rgba(59, 130, 246, 0.34);
    --bc-text: #172033;
    --bc-soft: #34445f;
    --bc-muted: #65799c;
    --bc-accent: #1d4ed8;
    --bc-code-bg: rgba(29, 78, 216, 0.1);
  }

  .tone-green {
    --bc-bg: #eff9f1;
    --bc-border: rgba(34, 197, 94, 0.32);
    --bc-text: #13251a;
    --bc-soft: #31493b;
    --bc-muted: #617d6b;
    --bc-accent: #15803d;
    --bc-code-bg: rgba(21, 128, 61, 0.1);
  }

  .tone-violet {
    --bc-bg: #f5f2ff;
    --bc-border: rgba(139, 92, 246, 0.32);
    --bc-text: #1f1833;
    --bc-soft: #43395f;
    --bc-muted: #776d97;
    --bc-accent: #6d28d9;
    --bc-code-bg: rgba(109, 40, 217, 0.1);
  }

  .tone-amber {
    --bc-bg: #fff4c9;
    --bc-border: rgba(180, 130, 20, 0.36);
    --bc-text: #3b2a06;
    --bc-soft: #5c4412;
    --bc-muted: #8a6c26;
    --bc-accent: #b45309;
    --bc-code-bg: rgba(180, 83, 9, 0.12);
    --bc-shadow: 0 1px 2px rgba(120, 84, 10, 0.08), 0 12px 26px -14px rgba(120, 84, 10, 0.35);
  }

  :global([data-theme="dark"]) .tone-blue {
    --bc-bg: #142033;
    --bc-border: rgba(96, 165, 250, 0.34);
    --bc-text: #e6eefc;
    --bc-soft: #b9c9e4;
    --bc-muted: #8198bc;
    --bc-accent: #93c5fd;
    --bc-code-bg: rgba(147, 197, 253, 0.14);
  }

  :global([data-theme="dark"]) .tone-green {
    --bc-bg: #13251b;
    --bc-border: rgba(74, 222, 128, 0.3);
    --bc-text: #e3f6e9;
    --bc-soft: #b4d4bf;
    --bc-muted: #7fa38d;
    --bc-accent: #86efac;
    --bc-code-bg: rgba(134, 239, 172, 0.14);
  }

  :global([data-theme="dark"]) .tone-violet {
    --bc-bg: #1e1832;
    --bc-border: rgba(167, 139, 250, 0.34);
    --bc-text: #efeafd;
    --bc-soft: #c8bfe4;
    --bc-muted: #978cba;
    --bc-accent: #c4b5fd;
    --bc-code-bg: rgba(196, 181, 253, 0.14);
  }

  :global([data-theme="dark"]) .tone-amber {
    --bc-bg: #2f2612;
    --bc-border: rgba(251, 191, 36, 0.36);
    --bc-text: #fde9b0;
    --bc-soft: #e6cd8e;
    --bc-muted: #b39858;
    --bc-accent: #fbbf24;
    --bc-code-bg: rgba(251, 191, 36, 0.16);
    --bc-shadow: 0 1px 2px rgba(0, 0, 0, 0.25), 0 14px 30px -14px rgba(0, 0, 0, 0.55);
  }

  .sticky-card {
    border-radius: 6px;
  }

  /* Markdown inside cards */
  .b-h {
    font-weight: 650;
    letter-spacing: -0.01em;
    line-height: 1.3;
    color: var(--bc-text);
  }

  .b-h1 {
    font-size: 15px;
  }

  .b-h2 {
    font-size: 13.5px;
  }

  .b-h3 {
    font-size: 12.5px;
  }

  .tone-amber .b-h3 {
    font-size: 14px;
    line-height: 1.25;
  }

  .b-p {
    margin: 0;
  }

  .b-li {
    display: flex;
    align-items: flex-start;
    gap: 6px;
  }

  .b-dot {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--bc-accent);
    flex-shrink: 0;
    margin-top: 6.5px;
  }

  .b-num {
    flex-shrink: 0;
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--bc-muted);
    margin-top: 1px;
  }

  .b-check {
    width: 13px;
    height: 13px;
    margin-top: 2.5px;
    padding: 0;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1.5px solid color-mix(in srgb, var(--bc-text) 30%, transparent);
    border-radius: 3.5px;
    background: transparent;
    color: #ffffff;
    cursor: pointer;
  }

  .b-check.done {
    background: var(--bc-accent);
    border-color: var(--bc-accent);
  }

  .b-check svg {
    width: 9px;
    height: 9px;
    fill: none;
    stroke: currentColor;
    stroke-width: 3.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .b-done {
    color: var(--bc-muted);
    text-decoration: line-through;
  }

  .b-quote {
    padding-left: 8px;
    border-left: 2px solid var(--bc-accent);
    font-style: italic;
  }

  .b-pre {
    margin: 0;
    padding: 5px 7px;
    border-radius: 5px;
    background: var(--bc-code-bg);
    font-family: var(--font-mono);
    font-size: 10px;
    overflow: hidden;
  }

  .b-code {
    font-family: var(--font-mono);
    font-size: 0.88em;
    padding: 0 3px;
    border-radius: 3px;
    background: var(--bc-code-bg);
    color: var(--bc-text);
    white-space: nowrap;
  }

  .b-p strong,
  .b-li strong {
    color: var(--bc-text);
    font-weight: 650;
  }

  .b-placeholder {
    color: var(--bc-muted);
    font-size: 11.5px;
  }

  /* ---------- Floating toolbar ---------- */
  .board-toolbar {
    position: absolute;
    top: 12px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 8;
    display: flex;
    align-items: center;
    gap: 2px;
    width: max-content;
    max-width: calc(100% - 20px);
    padding: 4px;
    border-radius: 11px;
    background: color-mix(in srgb, var(--sc-pane) 94%, transparent);
    border: 1px solid var(--sc-border-strong);
    box-shadow:
      0 1px 2px rgba(15, 20, 16, 0.05),
      0 10px 26px -10px rgba(15, 20, 16, 0.22);
  }

  :global([data-theme="dark"]) .board-toolbar {
    box-shadow:
      0 1px 2px rgba(0, 0, 0, 0.35),
      0 14px 30px -10px rgba(0, 0, 0, 0.6);
  }

  .tb-tools {
    display: inline-flex;
    align-items: center;
    gap: 1px;
  }

  .tb-tool {
    width: 29px;
    height: 29px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid transparent;
    border-radius: 7px;
    background: transparent;
    color: var(--sc-text-soft);
    cursor: pointer;
    transition: background 110ms ease, color 110ms ease, border-color 110ms ease;
  }

  .tb-tool:hover:not(:disabled) {
    background: var(--sc-hover);
    color: var(--sc-text);
  }

  .tb-tool.active {
    background: color-mix(in srgb, #3b82f6 14%, transparent);
    border-color: color-mix(in srgb, #3b82f6 40%, transparent);
    color: #2563eb;
  }

  :global([data-theme="dark"]) .tb-tool.active {
    color: #93c5fd;
  }

  .tb-tool:disabled {
    opacity: 0.35;
    cursor: default;
  }

  .tb-text {
    height: 29px;
    padding: 0 8px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 1px solid transparent;
    border-radius: 7px;
    background: transparent;
    color: var(--sc-text-soft);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
  }

  .tb-text:hover {
    background: var(--sc-hover);
    color: var(--sc-text);
  }

  .tb-text.active {
    background: color-mix(in srgb, #3b82f6 14%, transparent);
    border-color: color-mix(in srgb, #3b82f6 40%, transparent);
    color: #2563eb;
  }

  .tb-sep {
    width: 1px;
    height: 18px;
    margin: 0 4px;
    background: var(--sc-border);
  }

  /* ---------- Hint / minimap / zoom ---------- */
  .board-hint {
    position: absolute;
    top: 56px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 8;
    width: max-content;
    max-width: calc(100% - 28px);
    padding: 6px 11px;
    border-radius: 8px;
    background: #17191b;
    color: #f3f5f3;
    font-size: 11.5px;
    font-weight: 500;
    text-align: center;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
    pointer-events: none;
  }

  :global([data-theme="dark"]) .board-hint {
    background: #f1f4f2;
    color: #141715;
  }

  .board-minimap {
    position: absolute;
    left: 14px;
    bottom: 14px;
    z-index: 7;
    width: 168px;
    padding: 7px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--sc-pane) 94%, transparent);
    border: 1px solid var(--sc-border-strong);
    box-shadow: 0 10px 26px -12px rgba(15, 20, 16, 0.25);
    pointer-events: none;
  }

  .board-minimap svg {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 5px;
    background: var(--sc-bg);
  }

  .mm-group {
    fill: color-mix(in srgb, var(--sc-text) 4%, transparent);
    stroke: color-mix(in srgb, var(--sc-text) 24%, transparent);
    stroke-width: 0.8;
    stroke-dasharray: 2 1.5;
  }

  .mm-card {
    fill: color-mix(in srgb, var(--sc-text) 24%, transparent);
  }

  .mm-blue {
    fill: #60a5fa;
  }

  .mm-green {
    fill: #4ade80;
  }

  .mm-amber {
    fill: #fbbf24;
  }

  .mm-violet {
    fill: #a78bfa;
  }

  .mm-view {
    fill: rgba(59, 130, 246, 0.12);
    stroke: #3b82f6;
    stroke-width: 1.2;
  }

  .zoom-bar {
    position: absolute;
    right: 14px;
    bottom: 14px;
    z-index: 7;
    display: inline-flex;
    align-items: center;
    gap: 1px;
    height: 34px;
    padding: 3px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--sc-pane) 94%, transparent);
    border: 1px solid var(--sc-border-strong);
    box-shadow: 0 8px 22px -12px rgba(15, 20, 16, 0.24);
  }

  .zb-text {
    height: 26px;
    padding: 0 8px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--sc-text-soft);
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 500;
    cursor: pointer;
  }

  .zb-text:hover {
    background: var(--sc-hover);
    color: var(--sc-text);
  }

  .zb-text.active {
    background: color-mix(in srgb, #3b82f6 14%, transparent);
    color: #2563eb;
  }

  :global([data-theme="dark"]) .zb-text.active {
    color: #93c5fd;
  }

  .zb-sep {
    width: 1px;
    height: 16px;
    margin: 0 3px;
    background: var(--sc-border);
  }

  .zb-btn {
    width: 26px;
    height: 26px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--sc-text-soft);
    cursor: pointer;
  }

  .zb-btn:hover {
    background: var(--sc-hover);
    color: var(--sc-text);
  }

  .zb-readout {
    min-width: 40px;
    text-align: center;
    font-size: 11.5px;
    font-weight: 500;
    color: var(--sc-text-soft);
    font-variant-numeric: tabular-nums;
  }

  .tb-tool:focus-visible,
  .tb-text:focus-visible,
  .zb-text:focus-visible,
  .zb-btn:focus-visible,
  .card-edit-btn:focus-visible,
  .b-check:focus-visible,
  .board-title-input:focus-visible,
  .group-input:focus-visible {
    outline: 2px solid #3b82f6;
    outline-offset: 2px;
  }

  /* ---------- Responsive ---------- */
  @container sc-shell (max-width: 680px) {
    .board-viewport {
      height: 460px;
    }

    .board-topbar {
      height: 40px;
      padding: 0 12px;
    }

    .board-toolbar {
      top: 8px;
      padding: 3px;
    }

    .tb-tool {
      width: 27px;
      height: 27px;
    }

    .tb-text {
      height: 27px;
      padding: 0 5px;
      gap: 2px;
      font-size: 11px;
    }

    .tb-sep {
      margin: 0 2px;
    }

    .board-minimap {
      left: 10px;
      bottom: 12px;
      width: 132px;
    }

    .zoom-bar {
      right: 10px;
      bottom: 12px;
    }
  }

  @container sc-shell (max-width: 430px) {
    .board-toolbar {
      flex-wrap: wrap;
      justify-content: center;
      gap: 0;
      padding: 2px;
      max-width: calc(100% - 12px);
    }

    .tb-tools {
      gap: 0;
    }

    .tb-tool {
      width: 24px;
      height: 27px;
    }

    .tb-text {
      height: 27px;
      padding: 0 4px;
      gap: 2px;
      font-size: 10.5px;
    }

    .tb-sep {
      margin: 0 1px;
    }

    .board-hint {
      top: 50px;
      font-size: 11px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .tb-tool,
    .tb-text {
      transition: none;
    }
  }
</style>
