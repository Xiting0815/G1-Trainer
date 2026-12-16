/* Browser-Tests (Playwright, vorinstalliert). Aufruf: node tests/e2e.test.js
   Startet selbst einen lokalen Server auf Port 8199. */
const path = require('path');
const { spawn } = require('child_process');
const { chromium, devices } = require('playwright');
const { test, assert, eq, summary } = require('./harness');
const ROOT = path.join(__dirname, '..');
const URL = 'http://localhost:8199/index.html';
const KIDS = Array.from({ length: 7 }, (_, i) => ({ id: 'k' + i, name: ['Mia', 'Ben', 'Lena', 'Noah', 'Emil', 'Ida', 'Paul'][i] + ' Test', year: 2020, active: true, eligible: true }));
const baseState = (extra) => Object.assign({ settings: { g2Removed: true, material: ['huetchen', 'baelle', 'minitore', 'leibchen', 'reifen', 'stangen', 'baenke', 'matten', 'kaesten'] }, kids: KIDS, sessions: [], planned: [], favorites: [] }, extra);

async function page(browser, state, opts = {}) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], locale: 'de-DE', serviceWorkers: opts.sw ? 'allow' : 'block' });
  const p = await ctx.newPage();
  p.errors = [];
  p.on('pageerror', (e) => p.errors.push(e.message));
  p.on('dialog', (d) => d.accept());
  if (opts.init) await p.addInitScript(opts.init);
  await p.goto(URL);
  if (state) { await p.evaluate((s) => localStorage.setItem('g1trainer.v1', JSON.stringify(s)), state); await p.reload(); }
  await p.waitForTimeout(300);
  return p;
}
async function planAndOpen(p, mode) {
  await p.click('a[data-tab=training]');
  await p.click('[data-act=plan-new] >> nth=0');
  if (mode) await p.click(`[data-mode=${mode}]`);
  await p.click('[data-act=generate]');
  await p.waitForTimeout(250);
}

(async () => {
  const server = spawn('python3', ['-m', 'http.server', '8199'], { cwd: ROOT, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 700));
  const browser = await chromium.launch({ args: ['--autoplay-policy=document-user-activation-required'] });
  console.log('App (Browser)');
  try {
    // Fängt: unescapter Block-Titel im Timer (XSS aus importierter Sicherung)
    await test('Timer führt kein HTML aus Block-Titeln aus', async () => {
      const evil = '<img src=x onerror=window.__x=1>';
      const plan = { id: 'p1', day: '2026-12-09', venue: 'halle', mode: 'solo', stations: [null], blocks: ['ritual', 'single', 'funino-learn', 'funino-play', 'pause'].map((t) => ({ type: t, key: t === 'ritual' ? 'begruessung' : (t === 'pause' ? 'trinken' : null), label: 'X ' + evil, minutes: 3 })) };
      const p = await page(browser, baseState({ planned: [plan] }));
      await p.click('[data-open-plan="p1"]'); await p.click('[data-act=start]');
      for (let i = 0; i < 5; i++) { await p.waitForTimeout(100); await p.click('#tNext'); }
      eq(await p.evaluate(() => window.__x), undefined, 'Skript wurde ausgeführt');
      await p.context().close();
    });

    // Fängt: Ton bleibt nach Neuladen stumm, weil der AudioContext „suspended“ bleibt
    await test('Nach Neuladen weckt der erste Tipp im Timer den Ton', async () => {
      const init = () => { const AC = window.AudioContext; window.__acs = []; window.AudioContext = function () { const a = new AC(); window.__acs.push(a); return a; }; };
      const p = await page(browser, baseState(), { init });
      await planAndOpen(p); await p.click('[data-act=start]'); await p.click('#tPlay'); await p.waitForTimeout(200);
      await p.reload(); await p.waitForTimeout(600);
      await p.click('.timer-title');
      await p.waitForTimeout(300);
      const st = await p.evaluate(() => window.__acs.map((a) => a.state).pop());
      eq(st, 'running', 'AudioContext');
      await p.context().close();
    });

    // Fängt: Gruppen werden mitten im Training neu gemischt, wenn ein Kind dazukommt
    await test('Gruppen bleiben im laufenden Training stabil', async () => {
      const p = await page(browser, baseState());
      await planAndOpen(p, 'team'); await p.click('[data-act=start]');
      const groups = () => p.evaluate(() => { const pl = JSON.parse(localStorage.getItem('g1trainer.v1')).planned[0]; return JSON.stringify(pl.groupOverride); });
      await p.click('#tAtt'); await p.waitForTimeout(150); await p.click('#aDone'); await p.waitForTimeout(150);
      const before = await groups();
      assert(before && before !== 'null', 'Gruppen beim Start nicht festgehalten');
      await p.click('#tAtt'); await p.waitForTimeout(150);
      await p.click('#aNewBox summary'); await p.fill('#aNewName', 'Neo Neu'); await p.selectOption('#aNewYear', '2020'); await p.click('#aNewElig [data-elig="1"]'); await p.click('#aNewAdd');
      await p.waitForTimeout(150); await p.click('#aDone'); await p.waitForTimeout(150);
      const after = JSON.parse(await groups());
      const b = JSON.parse(before);
      for (let g = 0; g < 3; g++) for (const id of b[g]) assert(after[g].includes(id), `Kind ${id} hat die Gruppe gewechselt`);
      assert(after.flat().length === b.flat().length + 1, 'Neues Kind keiner Gruppe zugeordnet');
      await p.context().close();
    });

    // Fängt: Timer spricht im Allein-Modus von „ihr“ und mehreren Stationen
    await test('Allein-Modus: Aufbau-Text spricht dich an', async () => {
      const p = await page(browser, baseState());
      await planAndOpen(p, 'solo'); await p.click('[data-act=start]');
      const t = await p.evaluate(() => document.querySelector('#timer').innerText);
      assert(/du baust/i.test(t), 'Kein „du baust“ im Aufbau-Text');
      assert(!/ihr baut/i.test(t), '„ihr baut“ im Allein-Modus');
      await p.context().close();
    });

    // Fängt: Animationen der Plan-Ansicht laufen hinter dem Timer weiter (Akku)
    await test('Plan-Animationen werden beim Timer-Start entfernt', async () => {
      const p = await page(browser, baseState());
      await planAndOpen(p); await p.click('[data-act=start]'); await p.waitForTimeout(200);
      eq(await p.evaluate(() => document.querySelectorAll('#view svg').length), 0, 'SVGs im Hintergrund');
      await p.context().close();
    });

    // Fängt: Übungsliste baut alle ~65 Animationen auf einmal
    await test('Übungsliste baut Animationen erst beim Hinscrollen', async () => {
      const p = await page(browser, baseState());
      await p.click('a[data-tab=uebungen]'); await p.waitForTimeout(400);
      const n = await p.evaluate(() => document.querySelectorAll('#exList svg').length);
      assert(n < 20, `${n} Animationen sofort gebaut`);
      await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(400);
      const m = await p.evaluate(() => document.querySelectorAll('#exList svg').length);
      assert(m > n, 'Beim Scrollen kommen keine Animationen dazu');
      await p.context().close();
    });

    // Fängt: Passnummer ist im Kinderprofil nicht sichtbar bzw. nicht bearbeitbar
    await test('Passnummer im Kinderprofil sichtbar und änderbar', async () => {
      const kids = KIDS.map((k, i) => (i === 0 ? Object.assign({}, k, { passNr: '0821-5112' }) : k));
      const p = await page(browser, baseState({ kids }));
      await p.click('a[data-tab=kinder]'); await p.click('[data-kid="k0"]'); await p.waitForTimeout(150);
      assert(/0821-5112/.test(await p.evaluate(() => document.getElementById('modalBody').innerText)), 'Passnummer fehlt im Profil');
      await p.click('#kEdit'); await p.waitForTimeout(150);
      await p.fill('#kPass', '0999-1234'); await p.click('#kidForm button[type=submit]'); await p.waitForTimeout(200);
      eq(await p.evaluate(() => JSON.parse(localStorage.getItem('g1trainer.v1')).kids.find((k) => k.id === 'k0').passNr), '0999-1234', 'Passnummer nicht gespeichert');
      // Fängt: geleertes Feld behält die alte Passnummer
      await p.click('#kEdit'); await p.waitForTimeout(150);
      await p.fill('#kPass', ''); await p.click('#kidForm button[type=submit]'); await p.waitForTimeout(200);
      assert(!(await p.evaluate(() => JSON.parse(localStorage.getItem('g1trainer.v1')).kids.find((k) => k.id === 'k0').passNr)), 'Passnummer nach Leeren noch da');
      await p.context().close();
    });

    // Regressionsschutz: kompletter Ablauf planen → Timer → abschließen
    await test('Planen, Timer und Abschluss funktionieren', async () => {
      const p = await page(browser, baseState());
      await planAndOpen(p); await p.click('[data-act=start]');
      for (let i = 0; i < 15; i++) { const t = await p.evaluate(() => document.getElementById('tNext').textContent); if (t.includes('Fertig')) break; await p.click('#tNext'); }
      await p.click('#tNext'); await p.waitForTimeout(200);
      await p.click('#aDone'); await p.waitForTimeout(200);
      await p.click('#fSave'); await p.waitForTimeout(200);
      const s = await p.evaluate(() => JSON.parse(localStorage.getItem('g1trainer.v1')));
      eq(s.sessions.length, 1, 'Training nicht gespeichert'); eq(s.liveTimer, null, 'Timer-Stand nicht gelöscht');
      eq(p.errors.length, 0, 'JS-Fehler: ' + p.errors.join(' | '));
      await p.context().close();
    });

    // Fängt: Updates werden nicht angezeigt bzw. lassen sich nicht aktivieren.
    // Arbeitet auf einer Kopie der App mit eigenem Server, auf der während des Tests eine neue Version erscheint.
    await test('Update wird erkannt, mit Neuigkeiten angezeigt und aktiviert', async () => {
      const fs = require('fs'), os = require('os');
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'g1-update-'));
      for (const f of ['index.html', 'styles.css', 'sw.js', 'manifest.webmanifest', 'changelog.json', 'js', 'data', 'icons']) fs.cpSync(path.join(ROOT, f), path.join(dir, f), { recursive: true });
      const srv = spawn('python3', ['-m', 'http.server', '8198'], { cwd: dir, stdio: 'ignore' });
      await new Promise((r) => setTimeout(r, 700));
      const ctx = await browser.newContext({ ...devices['iPhone 13'], locale: 'de-DE', serviceWorkers: 'allow' });
      try {
        const p = await ctx.newPage();
        p.on('dialog', (d) => d.accept());
        await p.goto('http://localhost:8198/index.html#mehr');
        await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 10000 });
        const current = await p.evaluate(() => window.APP_VERSION);
        assert(current, 'APP_VERSION fehlt');
        assert(await p.evaluate(() => /Version/.test(document.getElementById('view').innerText)), 'Versionsnummer unter „Mehr“ fehlt');
        // Neue Version „veröffentlichen“
        const next = current + 1;
        const swp = path.join(dir, 'sw.js');
        fs.writeFileSync(swp, fs.readFileSync(swp, 'utf8').replace(/g1-trainer-v\d+/, 'g1-trainer-v' + next));
        fs.writeFileSync(path.join(dir, 'js/version.js'), `window.APP_VERSION = ${next};`);
        fs.writeFileSync(path.join(dir, 'changelog.json'), JSON.stringify([{ version: next, date: '2026-12-09', items: ['Testneuigkeit XY'] }]));
        await p.click('[data-act=check-update]');
        await p.waitForSelector('#updateBanner:not([hidden])', { timeout: 15000 });
        const banner = await p.evaluate(() => document.getElementById('updateBanner').innerText);
        assert(/Testneuigkeit XY/.test(banner), 'Neuigkeiten fehlen im Hinweis: ' + banner);
        eq(await p.evaluate(() => window.APP_VERSION), current, 'Update wurde ohne Bestätigung aktiv');
        await Promise.all([p.waitForEvent('load', { timeout: 15000 }), p.click('#updateBanner [data-act=apply-update]')]);
        await p.waitForTimeout(500);
        eq(await p.evaluate(() => window.APP_VERSION), next, 'App läuft nicht auf neuer Version');
      } finally {
        await ctx.close(); srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
      }
    });

    // Regressionsschutz: App startet offline (Service Worker)
    await test('App startet offline aus dem Cache', async () => {
      const p = await page(browser, null, { sw: true });
      await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(800);
      await p.context().setOffline(true);
      await p.reload(); await p.waitForTimeout(800);
      assert(await p.evaluate(() => !!document.querySelector('#tabs') && document.getElementById('view').innerText.length > 20), 'App leer offline');
      await p.context().close();
    });
  } finally {
    await browser.close();
    server.kill();
  }
  process.exit(summary() ? 1 : 0);
})();
