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
  await test('Schritt 2 antippen zeigt Beschriftung von Schritt 2', async () => {
    const { context, page } = await newPage(browser);
    await page.goto(base + '#/planen/uebungen/h-wand-pingpong');
    await page.waitForSelector('[data-sketch]');
    const c1 = await page.textContent('[data-caption]');
    await page.click('[data-step="2"]');
    await page.waitForFunction((c) => document.querySelector('[data-caption]').textContent !== c, c1);
    assert((await page.textContent('[data-caption]')).includes('Sohle'), 'Schritt 2 falsch');
    await context.close();
  });
  await test('Übung ohne Sketch zeigt alte Animation erst beim Hinscrollen', async () => {
    const { context, page } = await newPage(browser);
    await page.goto(base + '#/planen/uebungen');
    await page.waitForSelector('[data-ex-item]');
    await page.waitForTimeout(400);
    const n = await page.locator('[data-legacy-anim] svg').count();
    const total = await page.locator('[data-legacy-anim]').count();
    assert(total > 0 && n < total, `${n} von ${total} sofort gebaut`);
    for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 4000); await page.waitForTimeout(150); }
    const m = await page.locator('[data-legacy-anim] svg').count();
    assert(m > n, 'Beim Scrollen kommen keine Animationen dazu');
    await context.close();
  });
};
