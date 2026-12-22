/* Update-Weg: alte App (Wurzel, v16) → neue App (dist, aktuelle Version V) → V+1. Eigener Server auf 8198 über ein Temp-Verzeichnis. */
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
  const V = Number(readFileSync(join(root, 'app/src/version.ts'), 'utf8').match(/APP_VERSION = (\d+)/)[1]);
  const news = JSON.parse(readFileSync(join(root, 'dist/changelog.json'), 'utf8'))[0].items[0];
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
      assert((await p.textContent('#updateBanner')).includes(news), `Neuigkeiten v${V} fehlen`);
      await Promise.all([p.waitForEvent('load'), p.evaluate(() => document.querySelector('#updateBanner [data-act=apply-update]').click())]);
      await p.waitForSelector('nav [data-tab]');
      await p.click('nav [data-tab=kinder]');
      await p.waitForSelector('[data-kid]');
      assert((await p.textContent('main')).includes('Mia Test'), 'Kinder aus der alten App fehlen');
      eq(await p.evaluate(() => localStorage.getItem('g1trainer.v1')), before, 'v1-Daten verändert');
      eq(JSON.stringify(await p.evaluate(() => caches.keys())), `["g1-trainer-v${V}"]`);
    });
    await test(`neue App v${V} → v${V + 1}`, async () => {
      await p.waitForFunction(() => navigator.serviceWorker.controller);
      const sw = join(dir, 'sw.js');
      writeFileSync(sw, readFileSync(sw, 'utf8').replace(`g1-trainer-v${V}`, `g1-trainer-v${V + 1}`));
      const cl = JSON.parse(readFileSync(join(dir, 'changelog.json'), 'utf8'));
      writeFileSync(join(dir, 'changelog.json'), JSON.stringify([{ version: V + 1, date: '2027-02-01', items: ['Testneuigkeit XY'] }, ...cl]));
      await p.goto('http://localhost:8198/#/mehr');
      await p.click('[data-check-update]');
      await p.waitForSelector('[data-update-banner]');
      const t = await p.textContent('[data-update-banner]');
      assert(t.includes('Testneuigkeit XY') && !t.includes(news), t);
      await Promise.all([p.waitForEvent('load'), p.click('[data-apply-update]')]);
      await p.waitForSelector('nav [data-tab]');
      eq(JSON.stringify(await p.evaluate(() => caches.keys())), `["g1-trainer-v${V + 1}"]`);
      eq(await p.locator('[data-update-banner]').count(), 0, 'Banner nach dem Update');
    });
  } finally {
    await ctx.close(); srv.close(); rmSync(dir, { recursive: true, force: true });
  }
};
