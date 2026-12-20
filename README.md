# karsabase-web

Marketing landing page for **[karsabase](https://github.com/ghifarizuhir/karsabase)** — built with **Vite**, **Svelte 5**, and **TypeScript**.

## Source of Truth

- Product, brand, design tokens, and release metadata: [`docs/PRODUCT_BRIEF.md`](docs/PRODUCT_BRIEF.md)
- Centralized app links & release constants: [`src/data/product.ts`](src/data/product.ts)
- Brand assets: [`public/icon.svg`](public/icon.svg), [`public/icon-128.png`](public/icon-128.png)

## Development

```bash
npm install
npm run dev      # Local dev server (default port 4321)
npm run check    # svelte-check + TypeScript
npm run build    # Static production build to dist/
npm run preview  # Preview dist/ locally
```

## Deployment

The landing page is deployed to GitHub Pages on every push to `master` via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

- **Live URL:** https://ghifarizuhir.github.io/karsabase-web/
- `vite.config.ts` uses a relative `base` (`./`) so the built assets resolve correctly under the `/karsabase-web/` subpath.

## Motion demo (How it works)

The looping clip in the **How it works** section is rendered frame-by-frame from the same `AppWindow.svelte` component used in the hero:

- Source stage: `capture.html` → `src/capture/CaptureStage.svelte` (scripted cursor, clicks, doc switching, search palette, and view switching)
- Renderer: `scripts/render-how-it-works.mjs` (Vite dev server + headless Chrome CDP frames, then ffmpeg)
- Outputs: `public/videos/how-it-works-av1.mp4`, `public/videos/how-it-works-h264.mp4`, and `public/videos/how-it-works-poster.jpg` (21 s loop, 1280×720, 30 fps, silent)
- Chapters synced with the step cards: `0–7 s` choose a folder, `7–14 s` organize and view, `14–21 s` optional AI help

To regenerate the clip and poster (requires Chrome/Chromium and ffmpeg with `libx264` + `libaom-av1`):

```bash
npm run render:how-it-works        # optionally set CHROME_PATH / FFMPEG_PATH
```

## Interactive preview (Preview section)

The **Preview** section is a live, interactive recreation of the karsabase desktop app — no screenshots:

- `src/components/InteractiveShowcase.svelte` — tabbed app window; tabs mount on first visit and keep their state.
- `showcase/CollectionPreview.svelte` — All Objects collection: Table / Kanban (drag between columns) / List / Gallery, saved views, type chips + custom types, search, filter, sort, inline edits, rename and CSV export.
- `showcase/NotesPreview.svelte` + `showcase/MermaidDemo.svelte` — document editor page with a real Mermaid block (`mermaid` + `dompurify`, lazy-loaded): Code / Split / Preview, live re-render, zoom, Expand modal and Copy.
- `showcase/BoardPreview.svelte` — infinite board (`perfect-freehand` strokes): drag cards, pan, pen, eraser, add cards/groups, link cards, undo/redo, zoom/fit and minimap.
- `showcase/SyncPreview.svelte` — linked-folder demo: edit a Markdown file on disk and the karsabase object updates live (frontmatter title/status/priority, two-way checklists, file switching, reset).
- Demo data lives in `src/data/showcase.ts`; Markdown/frontmatter helpers in `src/lib/markdownLite.ts`.

## Notes

- Update `githubUrl`, `releasesUrl`, `issuesUrl`, and doc links in `src/data/product.ts` if your GitHub organization or repository URL differs.
- `v0.1.0` installer binaries are currently unsigned; the download section includes the `SHA-256` copy button and Windows SmartScreen note as specified in `docs/PRODUCT_BRIEF.md`.
