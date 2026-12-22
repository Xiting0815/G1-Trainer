/* Schreibt dist/sw.js aus app/sw/sw.js: VERSION aus app/src/version.ts, Dateiliste aus dist/ */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
const ver = (readFileSync(join(root, 'app/src/version.ts'), 'utf8').match(/APP_VERSION\s*=\s*(\d+)/) || [])[1];
if (!ver) throw new Error('APP_VERSION nicht gefunden');
const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else files.push(relative(dist, p).split(sep).join('/')); } })(dist);
const assets = ['./', ...files.filter((f) => f !== 'sw.js' && !f.endsWith('.map')).sort().map((f) => './' + f)];
const out = readFileSync(join(root, 'app/sw/sw.js'), 'utf8').replace('__VERSION__', 'g1-trainer-v' + ver).replace('__ASSETS__', JSON.stringify(assets, null, 1));
writeFileSync(join(dist, 'sw.js'), out);
console.log(`sw.js: g1-trainer-v${ver}, ${assets.length} Dateien`);
