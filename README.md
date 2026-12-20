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

## Notes

- Update `githubUrl`, `releasesUrl`, `issuesUrl`, and doc links in `src/data/product.ts` if your GitHub organization or repository URL differs.
- `v0.1.0` installer binaries are currently unsigned; the download section includes the `SHA-256` copy button and Windows SmartScreen note as specified in `docs/PRODUCT_BRIEF.md`.
