---
updated: 2026-12-17
---

# Active Context — m3taz-ahmed.github.io

## Last Milestone
**Hardened deployment, security, PWA, fonts, CI + expanded tests.** Site now deploys `dist/` only via GitHub Actions; internal repo files are not served from the domain.

## What Changed (2026-12-17, second pass)
- **Deployment:** switched GitHub Pages source to GitHub Actions workflow `.github/workflows/deploy.yml` (verify: `npm ci`, `npm test`, `npm run check`, `npm run build`; deploy: upload `dist/` artifact + `deploy-pages`). Removed root built files and `site/deploy.js`; `npm run build` runs `scripts/postbuild.js`.
- **Postbuild validation:** rewrites relative paths, stamps `sw.js`, injects hashed `_astro` CSS + all self-hosted fonts into precache, validates CSP presence/hash match, rejects unexpected inline scripts, checks local links and anchors.
- **Fonts:** self-hosted WOFF2 in `site/public/fonts/` (+ `fonts.css`, OFL) with preloads; Google Fonts links/preconnects removed; CSP `font-src 'self'`.
- **CSP:** meta policy on Astro pages with `default-src 'self'`, `script-src 'self'` + SHA-256 hash of JSON-LD, `style-src 'self' 'unsafe-inline'` (inline style attrs), `img-src 'self' data:`, `font-src 'self'`, `connect-src`/`form-action` limited to self + `https://api.web3forms.com`, `object-src 'none'`, `base-uri 'self'`. Theme bootstrap moved to external `public/theme.js`; contact timestamp inline script moved into `app.js`. Standalone `hajez-privacy.html` and CV HTML also have CSP + referrer meta.
- **PWA icons/OG:** real `icon-192.png` (192×192), `icon-512.png` (512×512, maskable), `apple-touch-icon.png` (180×180), `og-image.png` (1200×630); manifest updated; OG/Twitter dimensions/type/alt meta added; Person schema uses portrait photo.
- **Assets:** removed unused ~3.9 MB PNGs (`businessbelarabi.png`, `raunautica.png`, `skybridge.png`, `aizee-logo.png`, `ishraqmed.png`).
- **Accessibility:** mobile menu focus trap (Tab/Shift+Tab cycles hamburger + menu links) + `inert` on `main`/`footer`; `holder.replaceChildren()` instead of `innerHTML = ''`.
- **404 polish:** Nav section links on non-home pages (404) point back to home anchors; anchors validated at build.
- **Tests:** expanded `site/tests/static-regressions.test.mjs` to cover parity, work items, self-hosted fonts, CSP/no inline scripts, SW/postbuild, CI workflow, mobile menu focus trap, contact form localization, OG/icon dimensions, removed assets, and aiZee canonical stats.
- **aiZee stats:** single source `site/src/data/aizee.json` consumed by EN/AR copy; CV HTML + README checked against it; version pins removed from README/context.

## Earlier Milestone
**Copy refresh + 12 shipped projects + a11y/perf fixes.** SkyBridge QR access-gate module added; verified stack versions; new "More shipped work" grid (IAMS, Hajez, Wahaj, Qenaat, Hasa Tours v2, AppLane, OpenDM, Kashif, MUNDAS, 2hroshly, Trash Cleaner, RTL Works); CV HTML + selectable-text PDF regenerated; no-JS reveal fallback; counters render final values; RTL tracking reset + Arabic mono fallback; aurora/showcase ring fixes; Web3Forms wait message localization + success payload check; matchMedia fallback; 404 noindex/base; favicon MIME fix.

## Design System
- **Signature:** a glowing deploy packet travels a fixed signal rail through 7 stations (`data-station` 0–6), activating each section as it passes.
- **Tokens:** midnight `#0B0F17` base, signature cyan `--primary`, Space Grotesk display, Inter body, JetBrains Mono furniture, IBM Plex Sans Arabic for AR. All self-hosted.
- **Sections:** Hero (pipeline console) → Pipeline (5 stages w/ self-drawing SVG artifacts) → Work (4 flagship cards + archive index + "More shipped work" grid of 12 additional projects) → Profile (audit-log track record) → Engine (aiZee stats) → Contract (engagement model + FAQ + voices) → Contact.

## Stack
- Astro `^7.4.9`, Tailwind CSS `4.3.2`, `@astrojs/check` + TypeScript for diagnostics, zero framework JS. Interactions are vanilla in `public/app.js`.
- Deploy flow: push to `main` → GitHub Actions runs tests/check/build → uploads `dist/` → deploys Pages. Root built files are no longer tracked.
- CI Node: 24 (local Node 24.22).

## Verified Facts (updated 2026-12-17)
- aiZee: 29 personas, 340+ skills, 75 workflows, 9,000+ tests, 139 enforcement gates, 6★, `github.com/m3taz-ahmed/aizee` (no version pinned in copy/docs; canonical numbers in `site/src/data/aizee.json`).
- GitHub profile: 20 public repos (3 forks), 7 case-study briefs.
- Live links: facilitiesservices.sa/welcome (Laravel 12 / Filament 4 / Livewire 3 / MySQL 8.4 + gate/QR module), raunautica.com (Laravel 12 / Filament 5), businessbelarabi.com (Laravel 12 / Filament 4). `ishraqmed.net` dead — excluded.
- Web3Forms access key remains client-visible by design; rotation is a user decision.
- Contact form uses Web3Forms with honeypot + 2s time-trap only; no captcha widget is rendered.

## Open Items
- Keep aiZee numbers in sync: edit `site/src/data/aizee.json`, then update CV HTML + README (tests fail if out of sync). Do not add version pins.
- Consider dedicated case-study pages via Content Collections.
- Consider whether section 04 (Engine) should join the primary nav; it is currently omitted in favor of 5 links.
- Optional future polish: CSP `style-src` hashes instead of `'unsafe-inline'` (inline style attrs in Hero/Pipeline), Trusted Types, and self-hosted license file for fonts (OFL).
