# m3taz-ahmed.github.io — Astro source

Source project for the bilingual (EN/AR) portfolio at <https://m3taz-ahmed.github.io/>.

## Commands

```bash
npm install
npm run dev       # local dev server
npm test          # node --test tests/*.test.mjs
npm run build     # astro build + relative-path rewrite -> ../dist
npm run deploy    # build + copy dist to repo root + stamp sw cache version
```

## How deployment works

GitHub Pages serves from the repository root on `main` (`.nojekyll` is enabled). `npm run build` writes the static site to `../dist/`; `node deploy.js` copies that output to the repository root, removes stale hashed files in `_astro/`, and stamps the service-worker cache version in `sw.js`. Commit and push the root output together with the source changes.

## Layout

- `src/pages/` — `index.astro`, `ar/index.astro`, `404.astro`, `hajez-privacy.astro`
- `src/components/` — Hero, Pipeline, Work, Profile, Engine, Contract, Contact, Nav, Footer, SignalLine
- `src/layouts/Layout.astro` — SEO/meta, JSON-LD, fonts, inline theme + `js` class script
- `src/i18n/en.ts` + `src/i18n/ar.ts` — mirrored copy; keep the same key order in both files (enforced by `tests/static-regressions.test.mjs`)
- `src/styles/global.css` — design tokens, utilities, RTL and reduced-motion rules
- `public/` — `app.js`, `sw.js`, `manifest.json`, assets (CV HTML/PDF, images, cards)
- `tests/static-regressions.test.mjs` — translation parity, service-worker and mobile-menu contract checks
- `deploy.js` — copies `dist/` to the repository root; also stamps `sw.js`
- `scripts/relative-paths.js` — rewrites root-absolute paths to relative ones after build

## Regenerating the CV PDF

`public/assets/Moataz-Ahmed-CV.html` is the source. Generate a text-based PDF (keep text selectable for ATS) with headless Chrome:

```bash
chrome --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf=public/assets/Moataz-Ahmed-CV.pdf \
  file:///.../site/public/assets/Moataz-Ahmed-CV.html
```

Then copy the same PDF to the repository root `assets/Moataz-Ahmed-CV.pdf` (it is published from there).
