/* Vite-Plugin: schreibt nach dem Build dist/sw.js (siehe build-sw.mjs) */
import { execFileSync } from 'node:child_process';
export default function buildSw() {
  return { name: 'build-sw', apply: 'build', closeBundle() { execFileSync(process.execPath, ['scripts/build-sw.mjs'], { stdio: 'inherit' }); } };
}
