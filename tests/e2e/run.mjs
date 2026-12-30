/* E2E-Runner: statischer Server über dist/ auf 8199, lädt tests/e2e/*.mjs (außer run.mjs/lib.mjs). */
import { createServer } from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json' };

export function serve(dir, port) {
  const srv = createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = join(dir, p);
    try {
      if (!(await stat(f)).isFile()) throw 0;
      res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      res.end(await readFile(f));
    } catch { res.writeHead(404); res.end('nf'); }
  });
  return new Promise((r) => srv.listen(port, () => r(srv)));
}

const results = [];
async function test(name, fn) {
  try { await fn(); results.push([true, name]); console.log('  ✓ ' + name); }
  catch (e) { results.push([false, name]); console.log('  ✗ ' + name + '\n      ' + (e && e.message ? e.message.split('\n')[0] : e)); }
}
function assert(c, m) { if (!c) throw new Error(m || 'Assertion fehlgeschlagen'); }
function eq(a, b, m) { if (a !== b) throw new Error((m || 'Erwartet gleich') + `: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`); }

const PORT = Number(process.env.E2E_PORT) || 8199; // eigener Port, damit Teile gleichzeitig laufen können
const only = process.argv.slice(2);
const srv = await serve(join(root, 'dist'), PORT);
const browser = await chromium.launch();
const base = `http://localhost:${PORT}/`;
const ctx = { browser, base, test, assert, eq, root, serve };
const files = (await readdir(here)).filter((f) => f.endsWith('.mjs') && !['run.mjs', 'lib.mjs'].includes(f) && (!only.length || only.some((o) => f.includes(o)))).sort();
for (const f of files) {
  console.log(f);
  const mod = await import(pathToFileURL(join(here, f)).href);
  await mod.default(ctx);
}
await browser.close();
srv.close();
const failed = results.filter((r) => !r[0]).length;
console.log(`\n${results.length - failed}/${results.length} bestanden`);
process.exit(failed ? 1 : 0);
