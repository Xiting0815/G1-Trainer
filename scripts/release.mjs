/* Veröffentlichen: legt den Build aus dist/ in die Wurzel (GitHub Pages liefert main/(root) aus).
 *   node scripts/release.mjs          – kopiert dist/ in die Wurzel (einmalig: räumt die alte App weg)
 *   node scripts/release.mjs --check  – prüft, dass die Wurzel byte-gleich zu dist/ ist */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
const DEPLOY = ['index.html', 'assets', 'sw.js', 'changelog.json', 'manifest.webmanifest', 'icons'];
const OLD = ['js', 'styles.css', 'tests/unit.test.js', 'tests/e2e.test.js', 'tests/harness.js', 'docs/animator-demo.html'];

const files = (d) => { const out = []; (function walk(x) { for (const f of readdirSync(x)) { const p = join(x, f); statSync(p).isDirectory() ? walk(p) : out.push(relative(d, p).split(sep).join('/')); } })(d); return out.sort(); };

function check() {
  const bad = [];
  for (const f of files(dist)) {
    const r = join(root, f);
    if (!existsSync(r) || !readFileSync(r).equals(readFileSync(join(dist, f)))) bad.push('abweichend: ' + f);
  }
  for (const d of ['assets', 'icons']) for (const f of existsSync(join(root, d)) ? files(join(root, d)) : []) if (!existsSync(join(dist, d, f))) bad.push('übrig: ' + d + '/' + f);
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  console.log(`Wurzel = dist (${files(dist).length} Dateien)`);
}

if (process.argv.includes('--check')) check();
else {
  if (!existsSync(join(dist, 'index.html')) || !existsSync(join(dist, 'sw.js'))) throw new Error('dist/ fehlt – erst npm test bzw. npm run build');
  // Einmalig: alte Übungsdateien als Quelle für convert-content.mjs aufheben, alte App entfernen
  if (existsSync(join(root, 'data'))) {
    mkdirSync(join(root, 'data-src/legacy'), { recursive: true });
    for (const f of readdirSync(join(root, 'data'))) renameSync(join(root, 'data', f), join(root, 'data-src/legacy', f));
    rmSync(join(root, 'data'), { recursive: true });
  }
  for (const f of OLD) rmSync(join(root, f), { recursive: true, force: true });
  for (const f of DEPLOY) { rmSync(join(root, f), { recursive: true, force: true }); cpSync(join(dist, f), join(root, f), { recursive: true }); }
  writeFileSync(join(root, '.nojekyll'), '');
  console.log('dist/ liegt jetzt in der Wurzel.');
}
