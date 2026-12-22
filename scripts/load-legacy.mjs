/* Lädt die alten Übungsdateien (window.EXERCISES.push …) ohne Browser. */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
export function loadLegacy(root) {
  const dir = existsSync(join(root, 'data-src/legacy')) ? join(root, 'data-src/legacy') : join(root, 'data');
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.js')).sort()) vm.runInContext(readFileSync(join(dir, f), 'utf8'), ctx, { filename: f });
  return JSON.parse(JSON.stringify(ctx.window.EXERCISES || []));
}
