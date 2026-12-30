import { newPage, seed } from './lib.mjs';
const kid = (id, name, extra = {}) => ({ id, name, birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [], ...extra });
const obs = [1, 2, 3].map((i) => ({ date: `2026-12-0${i + 1}T10:00:00Z`, planId: 'p' + i, ok: true }));
const ST = { version: 3, kids: [kid('k1', 'Mia Test', { ratings: { ballgefuehl: 1 } }), kid('k2', 'Ben Beispiel', { ratings: { ballgefuehl: 3 }, goal: { area: 'ballgefuehl', call: 'x', since: '2026-12-01', status: 'offen' }, goalObs: obs }), kid('k3', 'Tom Muster', { ratings: { ballgefuehl: 5 } })] };
async function plan(page, base) {
  await page.goto(base + '#/planen/neu');
  await page.click('[data-venue] [data-value="halle"]'); await page.click('[data-mode] [data-value="solo"]'); await page.click('[data-create]');
  await page.waitForSelector('[data-einzel]');
}
export default async ({ browser, base, test, assert, eq }) => {
  await test('Einzeltraining im Plan: Gruppen nach Note, verschieben, Bereich wechseln, weglassen', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST); await plan(page, base);
    eq(await page.getAttribute('[data-einzel]', 'data-einzel'), 'ballgefuehl');
    for (const [n, name] of [[1, 'Mia'], [2, 'Ben'], [3, 'Tom']]) assert((await page.textContent(`[data-einzel-stage="${n}"]`)).includes(name), name + ' nicht in Stufe ' + n);
    await page.click('[data-einzel-kid="k1"]');
    await page.waitForSelector('[data-einzel-stage="2"] [data-einzel-kid="k1"]');
    await page.reload(); await page.waitForSelector('[data-einzel-stage="2"] [data-einzel-kid="k1"]');
    await page.click('[data-einzel] [data-value="koordination"]'); await page.waitForSelector('[data-einzel="koordination"]');
    const total = await page.textContent('.stats b');
    await page.click('[data-einzel-remove]'); await page.waitForSelector('[data-einzel-add]');
    eq(await page.locator('[data-block="einzel"]').count(), 0); eq(await page.textContent('.stats b'), total);
    await page.click('[data-einzel-add]'); await page.waitForSelector('[data-block="einzel"]');
    await context.close();
  });
  await test('Einzeltraining im Timer: Animation läuft, Schritt hält an, Stufe wechselt', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST); await plan(page, base);
    await page.click('[data-start]'); await page.click('[data-next]'); await page.click('[data-next]');
    await page.waitForSelector('[data-einzel-timer]');
    eq(await page.locator('[data-drill]').count(), 2);
    await page.waitForSelector('[data-drill] canvas[data-ms]');
    const svg = () => page.locator('[data-drill] canvas').first().evaluate((c) => c.toDataURL());
    const a = await svg(); await page.waitForTimeout(400); assert(a !== await svg(), 'Animation steht');
    await page.locator('[data-drill-step="2"]').first().click();
    eq(await page.locator('[data-drill]').first().getAttribute('data-playing'), '0');
    await page.waitForTimeout(400); const b = await svg(); await page.waitForTimeout(300); eq(b, await svg(), 'läuft weiter');
    await page.click('[data-einzel-timer] [data-value="3"]');
    assert((await page.textContent('[data-einzel-kids]')).includes('Tom'), 'Tom fehlt');
    await context.close();
  });
  await test('Profil: passende Stufe, Übung öffnen, Note erhöhen', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await page.goto(base + '#/kinder/k2'); await page.waitForSelector('[data-kid-drills]');
    eq(await page.getAttribute('[data-kid-drills]', 'data-stage'), '2');
    await page.click('[data-level-up]'); await page.waitForSelector('[data-kid-drills][data-stage="3"]');
    await page.click('[data-drill-card="bg-v-innen"]'); await page.waitForSelector('[data-drill="bg-v-innen"]');
    await page.waitForSelector('[data-drill] canvas[data-ms]');
    const pic = () => page.locator('[data-drill] canvas').evaluate((c) => c.toDataURL());
    await page.click('[data-drill-step="1"]'); await page.waitForTimeout(300); const front = await pic();
    await page.click('[data-drill-view="180"]'); await page.waitForTimeout(900); assert(front !== await pic(), 'Ansicht dreht nicht');
    eq(await page.locator('[data-drill-failed]').count(), 0);
    assert((await page.getAttribute('[data-drill-link]', 'href')).startsWith('https://'), 'Link fehlt');
    await context.close();
  });
  await test('Übungsliste zeigt die Einzelübungen aller sieben Bereiche, bei reduzierter Bewegung steht die Animation', async () => {
    const { context, page } = await newPage(browser, { reducedMotion: 'reduce' }); await seed(context, ST);
    await page.goto(base + '#/planen/uebungen'); await page.click('[data-value="einzel"]');
    eq(await page.locator('[data-drill-card]').count(), 12);
    for (const a of ['laufen', 'schuss', 'annahme', 'ueberblick', 'dribbling']) { await page.click(`[data-value="${a}"]`); eq(await page.locator('[data-drill-card]').count(), 6, a); }
    await page.click('[data-value="koordination"]'); eq(await page.locator('[data-drill-card]').count(), 9);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Seite breiter als das Handy');
    await page.click('[data-drill-card="ko-storch"]'); await page.waitForSelector('[data-drill="ko-storch"]');
    eq(await page.getAttribute('[data-drill]', 'data-playing'), '0');
    await context.close();
  });
};
