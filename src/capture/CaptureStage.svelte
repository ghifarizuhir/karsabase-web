<script lang="ts">
  import { onMount, tick } from "svelte";
  import AppWindow from "../components/AppWindow.svelte";

  type DocId = "welcome" | "boards" | "editor" | "objects" | "ai";
  type ViewId = "table" | "kanban" | "list" | "gallery";

  interface Chapter {
    start: number;
    num: string;
    label: string;
  }

  interface Point {
    x: number;
    y: number;
  }

  interface CursorKey {
    t: number;
    sel?: string;
    point?: Point;
  }

  interface ClickEvent {
    t: number;
    sel: string;
  }

  interface StateEvent {
    t: number;
    apply: () => void;
  }

  const DURATION = 21;
  const FPS = 30;
  const RIPPLE = 0.45;

  const CHAPTERS: Chapter[] = [
    { start: 0, num: "01", label: "Choose a folder" },
    { start: 7, num: "02", label: "Organize and view your way" },
    { start: 14, num: "03", label: "Add AI help only if you want it" },
  ];

  const stateEvents: StateEvent[] = [
    { t: 2.15, apply: () => { demo.activeId = "boards"; } },
    { t: 3.85, apply: () => { demo.activeId = "editor"; } },
    { t: 7.15, apply: () => { demo.activeId = "objects"; } },
    { t: 8.45, apply: () => { demo.activeView = "kanban"; } },
    { t: 9.65, apply: () => { demo.activeView = "list"; } },
    { t: 10.85, apply: () => { demo.activeView = "gallery"; } },
    { t: 12.0, apply: () => { demo.activeView = "table"; } },
    { t: 13.15, apply: () => { demo.searchOpen = true; demo.query = ""; } },
    { t: 14.55, apply: () => { demo.query = "a"; } },
    { t: 14.75, apply: () => { demo.query = "ai"; } },
    { t: 15.45, apply: () => { demo.activeId = "ai"; demo.searchOpen = false; demo.query = ""; } },
    { t: 19.95, apply: () => { demo.activeId = "welcome"; } },
  ];

  const clicks: ClickEvent[] = [
    { t: 2.15, sel: '[data-doc="boards"]' },
    { t: 3.85, sel: '[data-doc="editor"]' },
    { t: 7.15, sel: '[data-doc="objects"]' },
    { t: 8.45, sel: '[data-view="kanban"]' },
    { t: 9.65, sel: '[data-view="list"]' },
    { t: 10.85, sel: '[data-view="gallery"]' },
    { t: 12.0, sel: '[data-view="table"]' },
    { t: 13.15, sel: '[data-search]' },
    { t: 15.45, sel: '[data-palette-doc="ai"]' },
    { t: 19.95, sel: '[data-doc="welcome"]' },
  ];

  const START_POINT: Point = { x: 1190, y: 650 };

  const keys: CursorKey[] = [
    { t: 0.45, point: START_POINT },
    { t: 0.85, point: START_POINT },
    { t: 1.95, sel: '[data-doc="boards"]' },
    { t: 2.55, sel: '[data-doc="boards"]' },
    { t: 3.65, sel: '[data-doc="editor"]' },
    { t: 4.35, sel: '[data-doc="editor"]' },
    { t: 5.35, sel: ".code-sample" },
    { t: 6.4, sel: ".code-sample" },
    { t: 7.15, sel: '[data-doc="objects"]' },
    { t: 7.6, sel: '[data-doc="objects"]' },
    { t: 8.45, sel: '[data-view="kanban"]' },
    { t: 9.0, sel: '[data-view="kanban"]' },
    { t: 9.65, sel: '[data-view="list"]' },
    { t: 10.2, sel: '[data-view="list"]' },
    { t: 10.85, sel: '[data-view="gallery"]' },
    { t: 11.4, sel: '[data-view="gallery"]' },
    { t: 12.0, sel: '[data-view="table"]' },
    { t: 12.45, sel: '[data-view="table"]' },
    { t: 13.15, sel: "[data-search]" },
    { t: 13.65, sel: "[data-search]" },
    { t: 14.95, sel: ".palette-input-row input" },
    { t: 15.45, sel: '[data-palette-doc="ai"]' },
    { t: 15.95, sel: '[data-palette-doc="ai"]' },
    { t: 16.95, sel: ".key-list" },
    { t: 18.5, sel: ".key-list" },
    { t: 19.95, sel: '[data-doc="welcome"]' },
    { t: 20.3, sel: '[data-doc="welcome"]' },
    { t: 20.9, point: START_POINT },
    { t: 21.0, point: START_POINT },
  ];

  let stageEl: HTMLDivElement;
  let demo = $state({
    activeId: "welcome" as DocId,
    folderOpen: true,
    searchOpen: false,
    query: "",
    activeView: "table" as ViewId,
  });

  let chapter = $state<Chapter>(CHAPTERS[0]);
  let cursor = $state({ x: START_POINT.x, y: START_POINT.y, opacity: 0, scale: 1 });
  let ripples = $state<{ id: number; x: number; y: number; size: number; opacity: number }[]>([]);

  const pointCache = new Map<string, Point>();

  const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
  const easeInOut = (value: number) => (value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2);

  function resolveTarget(key: CursorKey): Point {
    if (key.point) return key.point;
    if (key.sel && stageEl) {
      const el = stageEl.querySelector(key.sel);
      if (el) {
        const rect = el.getBoundingClientRect();
        const stageRect = stageEl.getBoundingClientRect();
        const point = {
          x: rect.left - stageRect.left + rect.width / 2,
          y: rect.top - stageRect.top + rect.height / 2,
        };
        pointCache.set(key.sel, point);
        return point;
      }
      return pointCache.get(key.sel) ?? { x: 640, y: 360 };
    }
    return { x: 640, y: 360 };
  }

  async function seek(time: number) {
    const t = Math.min(Math.max(time, 0), DURATION);

    // Reset to loop start, then apply every event up to t.
    demo.activeId = "welcome";
    demo.folderOpen = true;
    demo.searchOpen = false;
    demo.query = "";
    demo.activeView = "table";
    for (const event of stateEvents) {
      if (t >= event.t) event.apply();
    }
    chapter = [...CHAPTERS].reverse().find((item) => t >= item.start) ?? CHAPTERS[0];
    await tick();

    // Cursor movement.
    const prev = [...keys].reverse().find((key) => key.t <= t) ?? keys[0];
    const next = keys.find((key) => key.t > t) ?? prev;
    let x: number;
    let y: number;
    if (prev === next || next.t === prev.t) {
      const point = resolveTarget(prev);
      x = point.x;
      y = point.y;
    } else {
      const from = resolveTarget(prev);
      const to = resolveTarget(next);
      const eased = easeInOut(clamp01((t - prev.t) / (next.t - prev.t)));
      x = from.x + (to.x - from.x) * eased;
      y = from.y + (to.y - from.y) * eased;
    }

    let opacity = 1;
    if (t < 0.85) opacity = clamp01((t - 0.45) / 0.4);
    else if (t > 20.55) opacity = 1 - clamp01((t - 20.55) / 0.4);

    const pressed = clicks.some((click) => t >= click.t && t < click.t + 0.14);
    cursor = { x, y, opacity, scale: pressed ? 0.86 : 1 };

    // Click ripples.
    ripples = [];
    for (const click of clicks) {
      const age = t - click.t;
      if (age >= 0 && age < RIPPLE) {
        const point = resolveTarget({ t: click.t, sel: click.sel });
        const progress = age / RIPPLE;
        ripples.push({
          id: click.t,
          x: point.x,
          y: point.y,
          size: 10 + 38 * (1 - Math.pow(1 - progress, 2)),
          opacity: 1 - progress,
        });
      }
    }

    await tick();
    return { t, x: Math.round(x), y: Math.round(y) };
  }

  onMount(() => {
    document.fonts.ready.then(async () => {
      await seek(0);
      (window as unknown as Record<string, unknown>).__capture = {
        seek,
        meta: { duration: DURATION, fps: FPS, width: 1280, height: 720, chapters: CHAPTERS },
      };
      (window as unknown as Record<string, unknown>).__captureReady = true;
    });
  });
</script>

<div class="capture-stage" bind:this={stageEl}>
  <div class="stage-bg" aria-hidden="true">
    <div class="stage-orb"></div>
  </div>

  <div class="stage-pill">
    <span class="pill-num">{chapter.num} / 03</span>
    <span class="pill-divider"></span>
    <span class="pill-label">{chapter.label}</span>
  </div>

  <div class="stage-frame">
    <div class="stage-inner">
      <AppWindow
        activeId={demo.activeId}
        folderOpen={demo.folderOpen}
        searchOpen={demo.searchOpen}
        query={demo.query}
        activeView={demo.activeView}
      />
    </div>
  </div>

  {#each ripples as ripple (ripple.id)}
    <span
      class="ripple"
      style="left:{ripple.x}px; top:{ripple.y}px; width:{ripple.size}px; height:{ripple.size}px; opacity:{ripple.opacity};"
    ></span>
  {/each}

  <div
    class="cursor"
    style="left:{cursor.x}px; top:{cursor.y}px; opacity:{cursor.opacity}; transform: scale({cursor.scale});"
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" width="26" height="26">
      <path
        d="M0 0L0 17.2L4.4 13.4L7.3 19.8L10 18.6L7.2 12.3L12.8 12.3Z"
        fill="#101211"
        stroke="#ffffff"
        stroke-width="1.3"
        stroke-linejoin="round"
      />
    </svg>
  </div>
</div>

<style>
  :global(html),
  :global(body) {
    margin: 0;
    padding: 0;
    background: #eef0ec;
    overflow: hidden;
  }

  :global(.capture-stage .doc-content) {
    animation: none !important;
  }

  :global(.capture-stage .doc-content *),
  :global(.capture-stage button) {
    transition: none !important;
  }

  .capture-stage {
    position: relative;
    width: 1280px;
    height: 720px;
    overflow: hidden;
    background: #f1f3f1;
    font-family: var(--font-sans);
    color: var(--text-primary);
  }

  .stage-bg {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(15, 20, 16, 0.05) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(15, 20, 16, 0.05) 1px, transparent 1px);
    background-size: 36px 36px;
  }

  .stage-orb {
    position: absolute;
    right: -120px;
    top: -200px;
    width: 640px;
    height: 640px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(10, 10, 10, 0.075), rgba(10, 10, 10, 0.018) 52%, transparent 74%);
  }

  .stage-pill {
    position: absolute;
    z-index: 5;
    top: 20px;
    left: 133px;
    height: 34px;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 0 15px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.74);
    border: 1px solid rgba(255, 255, 255, 0.9);
    box-shadow:
      0 8px 24px rgba(15, 20, 16, 0.08),
      0 0 0 1px rgba(15, 20, 16, 0.06);
    -webkit-backdrop-filter: blur(10px);
    backdrop-filter: blur(10px);
    font-size: 12.5px;
    font-weight: 500;
    color: #17191b;
    white-space: nowrap;
  }

  .pill-num {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.02em;
    color: #6d28d9;
  }

  .pill-divider {
    width: 1px;
    height: 12px;
    background: rgba(15, 20, 16, 0.16);
  }

  .stage-frame {
    position: absolute;
    z-index: 2;
    left: 133px;
    top: 68px;
    width: 1014px;
    padding: 6px;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.55);
    border: 1px solid rgba(255, 255, 255, 0.82);
    -webkit-backdrop-filter: blur(12px);
    backdrop-filter: blur(12px);
    box-shadow:
      0 2px 4px rgba(15, 20, 16, 0.06),
      0 22px 44px -14px rgba(15, 20, 16, 0.22),
      0 56px 96px -28px rgba(15, 20, 16, 0.24);
  }

  .stage-inner {
    width: 1000px;
    border-radius: 11px;
    overflow: hidden;
    border: 1px solid rgba(15, 20, 16, 0.08);
    background: #ffffff;
  }

  .ripple {
    position: absolute;
    z-index: 19;
    border-radius: 50%;
    border: 1.5px solid rgba(109, 40, 217, 0.7);
    background: rgba(109, 40, 217, 0.1);
    transform: translate(-50%, -50%);
    pointer-events: none;
  }

  .cursor {
    position: absolute;
    z-index: 20;
    width: 26px;
    height: 26px;
    transform-origin: 0 0;
    pointer-events: none;
    filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.28));
  }

  .cursor svg {
    display: block;
  }
</style>
