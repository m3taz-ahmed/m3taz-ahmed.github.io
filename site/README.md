# m3taz-ahmed.github.io — Astro source

Source project for the bilingual (EN/AR) portfolio at <https://m3taz-ahmed.github.io/>.

## Commands

```bash
npm ci
npm run dev       # local dev server
npm test          # node --test tests/*.test.mjs
npm run check     # astro check
npm run build     # astro build + postbuild -> ../dist (validated)
npm run preview   # preview production build
```

## Build + deploy pipeline

There is no root-copy deploy script. `npm run build` outputs to `../dist/` and automatically runs `scripts/postbuild.js`, which:

1. rewrites root-absolute asset links to page-relative paths,
2. stamps the service-worker cache version,
3. injects hashed `_astro/*.css` files and self-hosted `fonts/*.woff2` into `sw.js` precache,
4. validates every built HTML page: CSP meta present, inline scripts limited to hashed JSON-LD, local links and anchors resolve.

`.github/workflows/deploy.yml` runs `npm ci`, `npm test`, `npm run check`, `npm run build` on every push/PR, and on `main` uploads `dist/` with `actions/upload-pages-artifact` and deploys it with `actions/deploy-pages`. GitHub Pages is configured to deploy from GitHub Actions, so repository files outside `dist/` are never published.

## Layout

- `src/pages/` — `index.astro`, `ar/index.astro`, `404.astro` (noindex + base)
- `src/components/` — Hero, Pipeline, Work, Profile, Engine, Contract, Contact, Nav, Footer, SignalLine
- `src/layouts/Layout.astro` — SEO, CSP (hashed JSON-LD, self-only scripts), self-hosted fonts, JSON-LD, external `theme.js`
- `src/data/aizee.json` — canonical aiZee numbers used by en/ar copy; tests keep CV HTML + README in sync and forbid version pins
- `src/i18n/en.ts` + `src/i18n/ar.ts` — mirrored copy; keep the same key order in both files (enforced by `tests/static-regressions.test.mjs`)
- `src/styles/global.css` — design tokens, utilities, RTL and reduced-motion rules
- `public/` — `app.js` (mobile menu focus trap, contact form, animations), `theme.js` (pre-paint theme/js class), `sw.js`, `manifest.json`, `fonts/` (self-hosted WOFF2 + `fonts.css`), `assets/` (OG image, icons, CV HTML/PDF, cards)
- `scripts/postbuild.js` — relative paths, SW stamp/precache injection, HTML/CSP/link validation
- `tests/static-regressions.test.mjs` — translation parity, i18n/work content, fonts, CSP, SW, postbuild/workflow, mobile menu focus trap, icons/OG dimensions, removed assets, aiZee stats alignment

## Regenerating the CV PDF

`public/assets/Moataz-Ahmed-CV.html` is the source. Generate a text-based PDF (keep text selectable for ATS) with headless Chrome:

```bash
chrome --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf=public/assets/Moataz-Ahmed-CV.pdf \
  file:///.../site/public/assets/Moataz-Ahmed-CV.html
```

The PDF is published from `site/public/assets/` through the `dist/` artifact (there is no root `assets/` copy anymore).
