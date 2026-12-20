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

## Notes

- Update `githubUrl`, `releasesUrl`, `issuesUrl`, and doc links in `src/data/product.ts` if your GitHub organization or repository URL differs.
- `v0.1.0` installer binaries are currently unsigned; the download section includes the `SHA-256` copy button and Windows SmartScreen note as specified in `docs/PRODUCT_BRIEF.md`.
