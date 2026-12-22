/* Erzeugt app/src/content/exercises.json aus den alten Übungsdateien + neuen Quellen.
 * Ergänzt tech (Technik-Bereich) und setupMin (Aufbau in Minuten). Aufruf: node scripts/convert-content.mjs */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadLegacy } from './load-legacy.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ov = JSON.parse(readFileSync(join(root, 'app/src/content/tech-overrides.json'), 'utf8'));
const SETUP = { baelle: 0, leibchen: 0, huetchen: 2, reifen: 2, minitore: 3, stangen: 3, baenke: 4, kaesten: 4, matten: 4 };

function techFor(e) {
  if (ov.tech[e.id]) return ov.tech[e.id];
  if (e.tech && e.tech.length) return e.tech;
  if (e.focus.includes('torschuss')) return ['schuss'];
  if (e.spread || (e.funino && e.funino.type === 'spiel')) return ['ueberblick'];
  return ['dribbling'];
}
const setupFor = (e) => ov.setupMin[e.id] ?? e.setupMin ?? Math.max(0, ...e.material.map((m) => SETUP[m] ?? 2));

let list = loadLegacy(root);
const extra = join(root, 'data-src');
for (const f of existsSync(extra) ? readdirSync(extra).filter((f) => f.endsWith('.json')).sort() : []) list = list.concat(JSON.parse(readFileSync(join(extra, f), 'utf8')));
const sketchDir = join(extra, 'sketches');
const sketches = {};
for (const f of existsSync(sketchDir) ? readdirSync(sketchDir).filter((f) => f.endsWith('.json')).sort() : []) Object.assign(sketches, JSON.parse(readFileSync(join(sketchDir, f), 'utf8')));

const out = list.map((e) => {
  const x = { ...e, tech: techFor(e), setupMin: setupFor(e) };
  if (sketches[e.id]) x.sketch = sketches[e.id];
  return x;
});
writeFileSync(join(root, 'app/src/content/exercises.json'), JSON.stringify(out, null, 0).replace(/\},\{"id"/g, '},\n{"id"'));
console.log(`${out.length} Übungen, ${out.filter((e) => !e.retired).length} aktiv, ${out.filter((e) => e.sketch).length} mit Skizze`);
