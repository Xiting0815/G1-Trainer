import { newPage } from './lib.mjs';
export default async ({ browser, base, test, assert, eq }) => {
  await test('Filter Annahme zeigt nur Annahme-Übungen', async () => {
    const { context, page } = await newPage(browser);
    await page.goto(base + '#/planen/uebungen');
    await page.waitForSelector('[data-ex-item]');
    const all = await page.locator('[data-ex-item]').count();
    await page.click('[data-filter-tech="annahme"]');
    await page.waitForFunction((n) => document.querySelectorAll('[data-ex-item]').length < n, all);
    const techs = await page.$$eval('[data-ex-item]', (els) => els.map((e) => e.getAttribute('data-tech')));
    assert(techs.length > 0, 'leer');
    techs.forEach((t) => assert(t.split(',').includes('annahme'), t));
    await context.close();
  });
  await test('Karte zeigt Steckbrief-Chips (Technik, Aufbau, Kinder, Dauer, Material)', async () => {
    const { context, page } = await newPage(browser);
    await page.goto(base + '#/planen/uebungen/h-wand-pingpong');
    await page.waitForSelector('[data-steckbrief]');
    const t = await page.textContent('[data-steckbrief]');
    for (const w of ['Annahme', 'Aufbau', 'Kinder', 'min', 'Bälle']) assert(t.includes(w), w + ' fehlt in ' + t);
    await context.close();
  });
  await test('Übungsseite zeigt den 3D-Ablauf: läuft, hält an, springt zu Schritt 2', async () => {
    const { context, page } = await newPage(browser);
    await page.goto(base + '#/planen/uebungen/h-wand-pingpong');
    const sec = () => page.$eval('.pt-canvas', (c) => Number(c.dataset.sec || 0));
    await page.waitForFunction(() => Number(document.querySelector('.pt-canvas')?.dataset.sec) > 0.3, null, { timeout: 20000 });
    await page.click('[data-pitch-play]'); await page.waitForTimeout(400);
    const a = await sec(); await page.waitForTimeout(500); eq(await sec(), a, 'läuft nach Pause weiter');
    await page.click('[data-pitch-step="2"]'); await page.waitForFunction((v) => Number(document.querySelector('.pt-canvas').dataset.sec) !== v, a);
    assert(await page.$eval('[data-pitch-step="2"]', (b) => b.classList.contains('on')), 'Schritt 2 nicht markiert');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Seite ist zu breit');
    await context.close();
  });
  await test('3D-Ablauf ruht in der Pause und gibt den Grafikspeicher nach dem Schließen frei', async () => {
    const { context, page } = await newPage(browser);
    await context.addInitScript(() => {
      const raf = window.requestAnimationFrame; window.__raf = 0; window.requestAnimationFrame = (f) => { window.__raf++; return raf.call(window, f); };
      const g = HTMLCanvasElement.prototype.getContext; window.__gl = []; HTMLCanvasElement.prototype.getContext = function (t, ...a) { const c = g.call(this, t, ...a); if (c && /webgl/.test(t) && !window.__gl.includes(c)) window.__gl.push(c); return c; };
    });
    await page.clock.install();
    const runs = () => page.waitForFunction(() => Number(document.querySelector('.pt-canvas')?.dataset.sec) > 0.3, null, { timeout: 20000 });
    await page.goto(base + '#/planen/uebungen/h-wand-pingpong'); await runs();
    await page.click('[data-pitch-play]'); await page.waitForTimeout(500);
    const n = await page.evaluate(() => window.__raf); await page.waitForTimeout(500);
    eq(await page.evaluate(() => window.__raf), n, 'Schleife läuft in der Pause weiter');
    await page.evaluate(() => { location.hash = '#/planen/uebungen'; }); await page.waitForSelector('[data-ex-item]');
    await page.clock.fastForward(21000);
    assert(await page.evaluate(() => window.__gl.length === 1 && window.__gl[0].isContextLost()), 'Grafikspeicher noch belegt');
    await page.evaluate(() => { location.hash = '#/planen/uebungen/h-ballzauberer'; }); await runs();
    eq(await page.evaluate(() => window.__gl.length), 2);
    await context.close();
  });
  await test('Ohne 3D bleibt die Skizze', async () => {
    const { context, page } = await newPage(browser);
    await context.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    await page.goto(base + '#/planen/uebungen/h-wand-pingpong');
    await page.waitForSelector('[data-sketch]', { timeout: 20000 });
    await context.close();
  });
  await test('Schritt 2 antippen zeigt Beschriftung von Schritt 2', async () => {
    const { context, page } = await newPage(browser);
    await page.goto(base + '#/planen/uebungen/h-wand-pingpong');
    await page.click('[data-pitch-plan]');
    await page.waitForSelector('[data-sketch]');
    const c1 = await page.textContent('[data-caption]');
    await page.click('[data-step="2"]');
    await page.waitForFunction((c) => document.querySelector('[data-caption]').textContent !== c, c1);
    assert((await page.textContent('[data-caption]')).includes('Sohle'), 'Schritt 2 falsch');
    await context.close();
  });
  await test('Übungsliste zeigt nur noch Skizzen, keine alte Animation', async () => {
    const { context, page } = await newPage(browser);
    await page.goto(base + '#/planen/uebungen');
    await page.waitForSelector('[data-ex-item]');
    for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 4000); await page.waitForTimeout(150); }
    const legacy = await page.locator('[data-legacy-anim]').count();
    assert(legacy === 0, `${legacy} Übungen mit alter Animation`);
    await context.close();
  });
};
