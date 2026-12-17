import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const readProjectFile = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const readRepoFile = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const projectExists = (path) => existsSync(new URL(`../${path}`, import.meta.url));
const repoExists = (path) => existsSync(new URL(`../../${path}`, import.meta.url));

const pngDimensions = (path) => {
  const buf = readFileSync(new URL(`../${path}`, import.meta.url));
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${path} is not a PNG`);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
};

const objectKeySequence = (source) =>
  [...source.matchAll(/^\s*([A-Za-z][A-Za-z0-9]*)\s*:/gm)].map((match) => match[1]);

test('Arabic translation mirrors the English translation key structure', () => {
  const en = readProjectFile('src/i18n/en.ts');
  const ar = readProjectFile('src/i18n/ar.ts');

  assert.deepEqual(objectKeySequence(ar), objectKeySequence(en));
});

test('more shipped work keeps all 12 verified projects in both languages', () => {
  const en = readProjectFile('src/i18n/en.ts');
  const ar = readProjectFile('src/i18n/ar.ts');
  const names = ['IAMS', 'Hajez', 'Wahaj', 'Qenaat', 'Hasa Tours v2', 'AppLane', 'OpenDM', 'Kashif', 'MUNDAS', '2hroshly', 'Trash Cleaner', 'RTL Works'];

  for (const name of names) {
    assert.ok(en.includes(name), `EN copy missing ${name}`);
    assert.ok(ar.includes(name), `AR copy missing ${name}`);
  }
  assert.match(en, /Laravel 12', 'Filament v4', 'MySQL 8\.4', 'Livewire 3'/);
});

test('fonts are self-hosted and no third-party font requests remain', () => {
  const layout = readProjectFile('src/layouts/Layout.astro');
  const fontsCss = readProjectFile('public/fonts/fonts.css');
  const urls = [...fontsCss.matchAll(/url\('([^']+)'\)/g)].map((match) => match[1]);

  assert.doesNotMatch(layout, /fonts\.googleapis|fonts\.gstatic/);
  assert.match(layout, /<link rel="stylesheet" href="\/fonts\/fonts\.css"/);
  assert.ok(urls.length >= 5, 'expected self-hosted font files');
  for (const url of urls) {
    assert.match(url, /^\/fonts\/[a-z0-9-]+\.woff2$/);
    assert.ok(projectExists(`public${url}`), `missing font file ${url}`);
  }
  for (const file of ['space-grotesk-latin.woff2', 'inter-latin.woff2', 'jetbrains-mono-latin.woff2', 'ibm-plex-sans-arabic-400-arabic.woff2']) {
    assert.ok(projectExists(`public/fonts/${file}`), `missing ${file}`);
  }
  const sources = [
    layout,
    readProjectFile('public/theme.js'),
    readProjectFile('public/app.js'),
    readProjectFile('public/sw.js'),
    readProjectFile('src/styles/global.css'),
  ];
  for (const source of sources) {
    assert.doesNotMatch(source, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
  }
});

test('CSP locks scripts to same-origin plus hashed JSON-LD data', () => {
  const layout = readProjectFile('src/layouts/Layout.astro');

  assert.match(layout, /http-equiv="Content-Security-Policy"/);
  assert.match(layout, /"default-src 'self'"/);
  assert.match(layout, /createHash\('sha256'\)/);
  assert.match(layout, /script-src 'self'/);
  assert.match(layout, /connect-src 'self' https:\/\/api\.web3forms\.com/);
  assert.match(layout, /form-action 'self' https:\/\/api\.web3forms\.com/);
  assert.match(layout, /font-src 'self'/);
  assert.match(layout, /object-src 'none'/);
  assert.match(layout, /base-uri 'self'/);

  // No executable inline scripts remain in components (JSON-LD data block in Layout is exempt).
  const componentDir = new URL('../src/components/', import.meta.url);
  for (const name of readdirSync(componentDir).filter((file) => file.endsWith('.astro'))) {
    const source = readProjectFile(`src/components/${name}`);
    assert.doesNotMatch(
      source,
      /<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")/,
      `${name} contains an inline script not covered by CSP`
    );
  }
  assert.match(layout, /<script is:inline src="\/theme\.js"><\/script>/);
  assert.match(layout, /<script is:inline src="\/app\.js"><\/script>/);
  assert.ok(projectExists('public/theme.js'));
  assert.doesNotMatch(layout, /unsafe-eval/);
  assert.doesNotMatch(layout, /script-src[^"]*unsafe-inline/);
  assert.match(readProjectFile('public/hajez-privacy.html'), /Content-Security-Policy/);
  assert.match(readProjectFile('public/assets/Moataz-Ahmed-CV.html'), /Content-Security-Policy/);
});

test('service worker stays same-origin and does not masquerade HTML as assets', () => {
  const sw = readProjectFile('public/sw.js');

  assert.match(sw, /url\.origin !== self\.location\.origin/);
  assert.match(sw, /Response\.error\(\)/);
  assert.match(sw, /Promise\.allSettled\(PRECACHE_ASSETS\.map\(\(asset\) => cache\.add\(asset\)\)\)/);
  assert.match(sw, /\/\/ __BUILD_ASSETS__/);
  assert.match(sw, /'\/fonts\/fonts\.css'/);
  assert.match(sw, /'\/theme\.js'/);
});

test('postbuild stamps the SW, injects hashed/font assets and validates HTML', () => {
  const postbuild = readProjectFile('scripts/postbuild.js');

  assert.match(postbuild, /_astro/);
  assert.match(postbuild, /fonts/);
  assert.match(postbuild, /replaceAll\('__BUILD_VERSION__'/);
  assert.match(postbuild, /Content-Security-Policy/);
  assert.match(postbuild, /sha256/);
  assert.match(postbuild, /broken local link/);

  const pkg = JSON.parse(readProjectFile('package.json'));
  assert.equal(pkg.scripts.postbuild, 'node scripts/postbuild.js');
  assert.equal(pkg.scripts.check, 'astro check');
  assert.equal(pkg.scripts.deploy, undefined);
  assert.ok(!projectExists('deploy.js'));
});

test('CI builds dist and deploys it through GitHub Pages Actions only', () => {
  assert.ok(repoExists('.github/workflows/deploy.yml'));
  const workflow = readRepoFile('.github/workflows/deploy.yml');

  assert.match(workflow, /npm ci/);
  assert.match(workflow, /npm test/);
  assert.match(workflow, /npm run check/);
  assert.match(workflow, /npm run build/);
  assert.match(workflow, /upload-pages-artifact/);
  assert.match(workflow, /path: dist/);
  assert.match(workflow, /deploy-pages/);
  assert.match(workflow, /pages: write/);
  assert.match(workflow, /id-token: write/);
  assert.doesNotMatch(workflow, /deploy\.js/);
});

test('404 page keeps an origin-root base allowed by CSP base-uri self', () => {
  const layout = readProjectFile('src/layouts/Layout.astro');
  const postbuild = readProjectFile('scripts/postbuild.js');

  assert.match(layout, /<base href="\/" \/>/);
  assert.doesNotMatch(layout, /<base href=\{`\$\{site\}/);
  assert.match(postbuild, /<base\\b\[\^>\]\*>/i);
  assert.match(postbuild, /__BASE_/);
});

test('mobile menu contract remains present with focus trap', () => {
  const app = readProjectFile('public/app.js');

  assert.match(app, /keydown[\s\S]*Escape/);
  assert.match(app, /matchMedia\('\(min-width: 1024px\)'\)/);
  assert.match(app, /document\.documentElement\.dir === 'rtl'/);
  assert.match(app, /e\.key !== 'Tab'[\s\S]*menuFocusables/);
  assert.match(app, /active === hamburger[\s\S]*last\.focus\(\)/);
  assert.match(app, /active === last[\s\S]*hamburger\.focus\(\)/);
  assert.match(app, /el\.setAttribute\('inert'/);
  assert.match(app, /replaceChildren\(\)/);
});

test('contact form uses localized data attributes and no inline timestamp script', () => {
  const contact = readProjectFile('src/components/Contact.astro');
  const app = readProjectFile('public/app.js');

  assert.doesNotMatch(contact, /<script/);
  assert.match(contact, /data-wait=\{t\.contact\.form\.wait\}/);
  assert.match(app, /if \(ts\) ts\.value = String\(Date\.now\(\)\)/);
  assert.match(app, /form\.dataset\.wait/);
});

test('OG image and PWA icons have real verified dimensions', () => {
  const manifest = JSON.parse(readProjectFile('public/manifest.json'));
  const og = pngDimensions('public/assets/og-image.png');
  assert.deepEqual(og, { width: 1200, height: 630 });

  const icon192 = manifest.icons.find((icon) => icon.src === '/assets/icon-192.png');
  const icon512 = manifest.icons.find((icon) => icon.src === '/assets/icon-512.png');
  assert.ok(icon192 && icon512, 'manifest must declare 192 and 512 icons');
  assert.equal(icon192.sizes, '192x192');
  assert.equal(icon512.sizes, '512x512');
  assert.equal(icon512.purpose, 'any maskable');
  assert.deepEqual(pngDimensions('public/assets/icon-192.png'), { width: 192, height: 192 });
  assert.deepEqual(pngDimensions('public/assets/icon-512.png'), { width: 512, height: 512 });
  assert.deepEqual(pngDimensions('public/assets/apple-touch-icon.png'), { width: 180, height: 180 });

  const layout = readProjectFile('src/layouts/Layout.astro');
  assert.match(layout, /apple-touch-icon" href="\/assets\/apple-touch-icon\.png"/);
  assert.match(layout, /og:image:width" content="1200"/);
  assert.match(layout, /og:image:height" content="630"/);
  for (const lang of ['en', 'ar']) {
    assert.match(readProjectFile(`src/i18n/${lang}.ts`), /image: '\/assets\/og-image\.png'/);
    assert.match(readProjectFile(`src/i18n/${lang}.ts`), /personImage: '\/assets\/moataz-ahmed-pic\.jpg'/);
  }
  assert.doesNotMatch(readProjectFile('public/manifest.json'), /moataz-ahmed-pic\.jpg|398x398/);
});

test('unused multi-megabyte PNG assets are removed and unreferenced', () => {
  const removed = ['businessbelarabi.png', 'raunautica.png', 'skybridge.png', 'aizee-logo.png', 'ishraqmed.png'];
  for (const name of removed) {
    assert.ok(!projectExists(`public/assets/${name}`), `${name} should be removed`);
  }
  const sources = [
    readProjectFile('src/layouts/Layout.astro'),
    readProjectFile('src/i18n/en.ts'),
    readProjectFile('src/i18n/ar.ts'),
    readProjectFile('public/assets/Moataz-Ahmed-CV.html'),
  ].join('\n');
  for (const name of removed) assert.ok(!sources.includes(name), `${name} is still referenced`);
});

test('aiZee stats have one canonical source and no version is pinned in docs', () => {
  const stats = JSON.parse(readProjectFile('src/data/aizee.json'));
  const en = readProjectFile('src/i18n/en.ts');
  const ar = readProjectFile('src/i18n/ar.ts');

  for (const [key, value] of Object.entries(stats)) {
    assert.ok(['number', 'string'].includes(typeof value), `unexpected ${key} type`);
  }
  for (const source of [en, ar]) {
    assert.match(source, /import aizee from '\.\.\/data\/aizee\.json'/);
    assert.match(source, /\$\{aizee\.gates\}/);
    assert.match(source, /\$\{aizee\.tests\}/);
    assert.doesNotMatch(source, /\b139\b/);
    assert.doesNotMatch(source, /9,000\+/);
  }

  const readme = readRepoFile('README.md');
  const cv = readProjectFile('public/assets/Moataz-Ahmed-CV.html');
  const expected = [
    `${stats.gates} enforcement gates`,
    `${stats.personas} personas`,
    `${stats.skills} skills`,
    `${stats.workflows} workflows`,
    `${stats.tests} tests`,
  ];
  for (const fragment of expected) {
    assert.ok(readme.includes(fragment), `README.md out of sync with aizee.json: ${fragment}`);
    assert.ok(cv.includes(fragment), `CV HTML out of sync with aizee.json: ${fragment}`);
  }
  assert.doesNotMatch(readme, /aiZee[-_ ]?v?\d+\.\d+/i);
  assert.doesNotMatch(readme, /aizee-logo\.png/i);
  assert.doesNotMatch(readRepoFile('.ai/active-context.md'), /aiZee:\s*v?\d+\.\d+/i);
});
