/* Update-Weg: alte App (Wurzel, v16) → neue App (dist, v17) → v18. Eigener Server auf 8198 über ein Temp-Verzeichnis. */
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { execSync } from 'node:child_process';
import { join } from 'node:path';

// Letzter Stand der alten App (v16) auf main, aus Git ausgepackt
const V16 = '5e3c0dd';
const OLD = ['index.html', 'styles.css', 'sw.js', 'manifest.webmanifest', 'changelog.json', 'js', 'data', 'icons'];
const swap = (dir, from) => { for (const f of readdirSync(dir)) rmSync(join(dir, f), { recursive: true, force: true }); cpSync(from, dir, { recursive: true }); };

export default async ({ browser, root, serve, test, assert, eq }) => {
  const dir = mkdtempSync(join(tmpdir(), 'g1-upd-'));
  const srv = await serve(dir, 8198);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
  const p = await ctx.newPage();
  p.setDefaultTimeout(15000);
  p.on('dialog', (d) => d.accept());
  const v1 = readFileSync(join(root, 'tests/fixtures/v1-state.json'), 'utf8');
  try {
    await test('alte App v16 → neue App', async () => {
      execSync(`git archive ${V16} ${OLD.join(' ')} | tar -x -C "${dir}"`, { cwd: root, shell: '/bin/bash' });
      await p.goto('http://localhost:8198/index.html#mehr');
      await p.waitForFunction(() => navigator.serviceWorker.controller);
      await p.evaluate((s) => localStorage.setItem('g1trainer.v1', s), v1);
      await p.reload(); await p.waitForTimeout(500);
      await p.goto('http://localhost:8198/index.html#mehr'); await p.waitForSelector('[data-act=check-update]');
      const before = await p.evaluate(() => localStorage.getItem('g1trainer.v1')); // so, wie die alte App ihn hinterlässt
      swap(dir, join(root, 'dist'));
      // Die Fixture hat einen laufenden Timer, der die Seite überdeckt: direkt auslösen
      await p.evaluate(() => document.querySelector('[data-act=check-update]').click());
      await p.waitForSelector('#updateBanner:not([hidden])');
      assert((await p.textContent('#updateBanner')).includes('Neues Design'), 'Neuigkeiten v17 fehlen');
      await Promise.all([p.waitForEvent('load'), p.evaluate(() => document.querySelector('#updateBanner [data-act=apply-update]').click())]);
      await p.waitForSelector('nav [data-tab]');
      await p.click('nav [data-tab=kinder]');
      await p.waitForSelector('[data-kid]');
      assert((await p.textContent('main')).includes('Mia Test'), 'Kinder aus der alten App fehlen');
      eq(await p.evaluate(() => localStorage.getItem('g1trainer.v1')), before, 'v1-Daten verändert');
      eq(JSON.stringify(await p.evaluate(() => caches.keys())), '["g1-trainer-v17"]');
    });
    await test('neue App v17 → v18', async () => {
      await p.waitForFunction(() => navigator.serviceWorker.controller);
      const sw = join(dir, 'sw.js');
      writeFileSync(sw, readFileSync(sw, 'utf8').replace('g1-trainer-v17', 'g1-trainer-v18'));
      const cl = JSON.parse(readFileSync(join(dir, 'changelog.json'), 'utf8'));
      writeFileSync(join(dir, 'changelog.json'), JSON.stringify([{ version: 18, date: '2027-02-01', items: ['Testneuigkeit XY'] }, ...cl]));
      await p.goto('http://localhost:8198/#/mehr');
      await p.click('[data-check-update]');
      await p.waitForSelector('[data-update-banner]');
      const t = await p.textContent('[data-update-banner]');
      assert(t.includes('Testneuigkeit XY') && !t.includes('Neues Design'), t);
      await Promise.all([p.waitForEvent('load'), p.click('[data-apply-update]')]);
      await p.waitForSelector('nav [data-tab]');
      eq(JSON.stringify(await p.evaluate(() => caches.keys())), '["g1-trainer-v18"]');
      eq(await p.locator('[data-update-banner]').count(), 0, 'Banner nach dem Update');
    });
  } finally {
    await ctx.close(); srv.close(); rmSync(dir, { recursive: true, force: true });
  }
};
