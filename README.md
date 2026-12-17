# Moataz Ahmed | Full-Cycle Product Engineer

[![aiZee](https://img.shields.io/badge/aiZee-Sovereign_AI_OS-6C63FF?style=for-the-badge&logo=buffer&logoColor=white)](https://github.com/m3taz-ahmed/aizee)
[![Laravel](https://img.shields.io/badge/Laravel-12%2F13-FF2D20?style=for-the-badge&logo=laravel)](https://laravel.com)
[![Filament](https://img.shields.io/badge/Filament-v4%2Fv5-f97316?style=for-the-badge&logo=laravel)](https://filamentphp.com)
[![GitHub Pages](https://img.shields.io/badge/Deployment-GitHub_Pages-blue?style=for-the-badge&logo=github)](https://m3taz-ahmed.github.io/)

Bilingual portfolio for Moataz Ahmed — **one engineer, the whole product.** Discovery → architecture → design → build → deploy, owned by a single senior pair of hands. Powered by **aiZee** (Sovereign AI OS: 139 enforcement gates, 29 personas, 340+ skills, 75 workflows, 9,000+ tests). 15+ years Laravel 12/13, Filament v4/v5, PHP 8.3+ audit-ready systems.

## 🚀 Live Demo
Visit the live site here: [https://m3taz-ahmed.github.io/](https://m3taz-ahmed.github.io/)

## 🛠️ Tech Stack
- **Framework:** [Astro 7](https://astro.build/) with fully static export — zero client-side framework.
- **Interactions:** hand-rolled vanilla `app.js` — signal-line rail, station activation, magnetic cursor, mobile nav with focus trap, contact flow. No React, no GSAP, no Three.js.
- **Signature visual:** *The Pipeline* — a glowing deploy packet travels a fixed rail through 7 numbered stations (`data-station` 0–6), activating each section as it passes.
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) with a midnight "signal" design system (cyan accent, Space Grotesk display, IBM Plex Sans Arabic). Fonts are **self-hosted** (`site/public/fonts/`, OFL) with preloads.
- **Icons:** [Lucide icons](https://lucide.dev/) for lightweight SVG icons.
- **i18n:** Arabic + English (hreflang, `sitemap` i18n, `og:locale:alternate`, full RTL).
- **PWA:** `manifest.json` with real 192/512 icons + service worker that precaches the hashed CSS, fonts, pages and assets.
- **Security:** `Content-Security-Policy` meta with hashed JSON-LD and self-only scripts; no inline executable scripts; strict referrer policy on standalone pages.
- **SEO:** 1200×630 OG image (`og-image.png`), Twitter Cards, `Person`+`WebSite`+`ItemList` JSON-LD, `hreflang`, `robots.txt`, `sitemap-index.xml`.
- **Contact:** [Web3Forms](https://web3forms.com/) with honeypot + time-trap + validation.

## ✨ Key Features
- **Bilingual:** EN/AR with `hreflang` + `og:locale` + localized routes, equal-quality copy.
- **The Pipeline:** scroll-driven signal rail — a deploy packet ignites each station in order (Hero → Pipeline → Work → Profile → Engine → Contract → Contact).
- **Client-first narrative:** hero → 5-stage process (Discover/Architect/Design/Build/Ship with self-drawing SVG artifacts) → flagship deploy manifests → audit-log track record → aiZee engine → transparent engagement model + FAQ → contact.
- **Zero framework JS:** everything vanilla in a single `app.js`; no framework runtime.
- **aiZee stats from one source:** copy is rendered from `site/src/data/aizee.json`; a regression test keeps the CV HTML and README aligned and forbids pinning a version number (aiZee ships often).
- **Accessible:** `prefers-reduced-motion` respected, `.reveal` gated behind `html.js`, skip link, focus-visible rings, mobile-menu focus trap + `inert` background, RTL-aware.
- **Performance:** self-hosted WOFF2 fonts with preloads, lazy images, ~50 KB CSS, service-worker precache of hashed assets.

## 📂 Project Structure
```text
.
├── .github/workflows/deploy.yml  # CI (test + astro check + build) + Pages artifact deploy
├── .ai/                          # Agent context (repo-only, not published)
├── site/                         # Astro source project
│   ├── src/
│   │   ├── pages/                # Routes and 404
│   │   ├── components/           # Hero, Pipeline, Work, Profile, Engine, Contract, Contact, Nav, Footer, SignalLine
│   │   ├── layouts/              # Layout.astro (SEO, CSP, fonts, JSON-LD, rail mount)
│   │   ├── data/aizee.json       # Single source for aiZee numbers
│   │   ├── i18n/                 # en.ts + ar.ts (mirrored copy model)
│   │   └── styles/               # global.css (signal tokens + utilities)
│   ├── public/                   # app.js, theme.js, sw.js, manifest.json, fonts/, assets/ (CV, OG, icons, cards)
│   ├── scripts/postbuild.js      # relative paths, SW stamp/precache injection, HTML/CSP/link validation
│   ├── tests/                    # static regression tests
│   └── astro.config.mjs
└── dist/                         # Build output (ignored by git; uploaded by CI)
```

## 🛠️ Development
```bash
cd site
npm ci
npm run dev        # local dev server
npm test           # static regression tests
npm run check      # astro check (TypeScript + Astro diagnostics)
npm run build      # build to ../dist + postbuild validation
```

Pushing to `main` runs `.github/workflows/deploy.yml`: tests, `astro check`, build, then GitHub Pages deploys only the `dist/` artifact. Built output is no longer committed to the repository root, so internal repo files (`.ai/`, `site/`) are not served from the domain.

## 📄 CV
`site/public/assets/Moataz-Ahmed-CV.html` is the source; generate a selectable-text PDF with headless Chrome and update `site/public/assets/Moataz-Ahmed-CV.pdf`:
```bash
chrome --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf=site/public/assets/Moataz-Ahmed-CV.pdf \
  file:///.../site/public/assets/Moataz-Ahmed-CV.html
```

## 👨‍💻 About Moataz Ahmed
Full-Cycle Product Engineer based in Cairo, Egypt. Takes products from raw idea to production — discovery, architecture, design, frontend, backend, QA, deploy, and ongoing operation — and creator of aiZee, a Sovereign AI engineering control plane for LLM governance.

---
*Created with passion by [Moataz Ahmed](https://github.com/m3taz-ahmed)*
