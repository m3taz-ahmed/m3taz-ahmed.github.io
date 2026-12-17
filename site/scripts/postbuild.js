import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const distDir = fileURLToPath(new URL('../../dist', import.meta.url));
const buildVersion = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);

function getFiles(dir, predicate, files = []) {
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      getFiles(full, predicate, files);
    } else if (predicate(full)) {
      files.push(full);
    }
  }
  return files;
}

function relativePrefix(filePath) {
  const dir = dirname(filePath);
  const rel = relative(dir, distDir).replace(/\\/g, '/');
  return rel ? `${rel}/` : './';
}

function relativize(content, prefix) {
  let html = content;
  const bases = [];

  // Keep <base href="/"> untouched so 404 pages resolve assets from the origin root.
  html = html.replace(/<base\b[^>]*>/gi, (tag) => {
    bases.push(tag);
    return `<!--__BASE_${bases.length - 1}__-->`;
  });

  // Directory root routes: point to concrete index.html files
  html = html.replaceAll('href="/"', `href="${prefix}index.html"`);
  html = html.replaceAll("href='/'", `href='${prefix}index.html'`);
  html = html.replaceAll('href="/ar/"', `href="${prefix}ar/index.html"`);
  html = html.replaceAll("href='/ar/'", `href='${prefix}ar/index.html'`);

  // Remaining absolute src / href / action attributes
  html = html.replaceAll(/src="\/([^"]*)"/g, `src="${prefix}$1"`);
  html = html.replaceAll(/src='\/([^']*)'/g, `src="${prefix}$1"`);
  html = html.replaceAll(/href="\/([^"]*)"/g, `href="${prefix}$1"`);
  html = html.replaceAll(/href='\/([^']*)'/g, `href='${prefix}$1'`);

  html = html.replace(/<!--__BASE_(\d+)__-->/g, (_, index) => bases[Number(index)]);
  return html;
}

function toPosix(path) {
  return path.split(sep).join('/');
}

// 1. Rewrite root-absolute asset paths to page-relative paths.
const htmlFiles = getFiles(distDir, (file) => file.endsWith('.html'));
for (const file of htmlFiles) {
  const prefix = relativePrefix(file);
  const original = readFileSync(file, 'utf-8');
  const updated = relativize(original, prefix);
  if (updated !== original) writeFileSync(file, updated, 'utf-8');
}

// 2. Stamp the service worker, inject hashed build assets + self-hosted fonts.
const swFile = join(distDir, 'sw.js');
if (!existsSync(swFile)) throw new Error('postbuild: dist/sw.js not found');
let sw = readFileSync(swFile, 'utf-8');
if (!sw.includes('// __BUILD_ASSETS__')) throw new Error('postbuild: __BUILD_ASSETS__ marker missing in sw.js');

const buildAssets = [
  ...getFiles(join(distDir, '_astro'), (file) => /\.(css|js|mjs)$/.test(file)),
  ...getFiles(join(distDir, 'fonts'), (file) => file.endsWith('.woff2')),
]
  .map((file) => `/${toPosix(relative(distDir, file))}`)
  .sort();

sw = sw.replace(
  /^[ \t]*\/\/ __BUILD_ASSETS__[ \t]*$/m,
  buildAssets.map((asset) => `  '${asset}',`).join('\n')
);
sw = sw.replaceAll('__BUILD_VERSION__', buildVersion);
if (sw.includes('__BUILD_VERSION__') || sw.includes('__BUILD_ASSETS__')) {
  throw new Error('postbuild: unresolved placeholder in sw.js');
}
writeFileSync(swFile, sw, 'utf-8');

// 3. Validate HTML: CSP hashes, no unexpected inline scripts, local links + anchors.
function validateHtml(file) {
  const html = readFileSync(file, 'utf-8');
  const rel = toPosix(relative(distDir, file));
  const cspMatch = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)"/);
  if (!cspMatch) throw new Error(`postbuild: missing CSP meta in ${rel}`);
  const csp = cspMatch[1];

  // Inline <script> tags must be JSON-LD data blocks covered by a CSP hash.
  const inlineOpenings = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi)];
  for (const match of inlineOpenings) {
    const attrs = match[1];
    if (!/type="application\/ld\+json"/i.test(attrs)) {
      throw new Error(`postbuild: unexpected inline script in ${rel}`);
    }
    const hash = createHash('sha256').update(match[2]).digest('base64');
    if (!csp.includes(`'sha256-${hash}'`)) {
      throw new Error(`postbuild: CSP hash does not match JSON-LD in ${rel}`);
    }
  }

  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const url = match[1];
    if (/^(?:[a-z]+:|\/\/|#|data:|\s*$)/i.test(url)) {
      if (url.startsWith('#') && url.length > 1 && !ids.has(url.slice(1))) {
        throw new Error(`postbuild: missing anchor ${url} in ${rel}`);
      }
      continue;
    }
    const clean = decodeURIComponent(url.split('#')[0].split('?')[0]);
    const target = clean.startsWith('/') ? join(distDir, clean) : join(dirname(file), clean);
    if (!existsSync(target)) throw new Error(`postbuild: broken local link ${url} in ${rel}`);
  }
}

for (const file of htmlFiles) validateHtml(file);

console.log(
  `Postbuild complete: ${htmlFiles.length} HTML pages, ${buildAssets.length} hashed/font assets precached (cache ${buildVersion}).`
);
