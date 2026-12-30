import { newPage, seed } from './lib.mjs';

const kid = (id, name, year = 2020) => ({ id, name, year, active: true });
const EVIL = '<img src=x onerror=window.__x=1>Aufbau';
const evilPlan = { id: 'pe', day: '2026-12-23', venue: 'halle', mode: 'solo', blocks: [{ type: 'ritual', key: 'aufbau', label: EVIL, minutes: 7 }, { type: 'ritual', key: 'begruessung', label: 'Begrüßung', minutes: 3 }] };

async function createAndStart(page, base, mode = 'solo') {
  await page.goto(base + '#/planen/neu');
  await page.click(`[data-mode] [data-value="${mode}"]`);
  await page.click('[data-create]');
  await page.waitForSelector('[data-plan-view]');
  await page.click('[data-start]');
  await page.waitForSelector('[data-timer]');
}
const clockSec = async (page) => {
  const t = (await page.textContent('[data-clock]')).trim();
  const [m, s] = t.replace('+', '').split(':').map(Number);
  return (t.startsWith('+') ? -1 : 1) * (m * 60 + s);
};

export default async ({ browser, base, test, assert, eq }) => {
  await test('Anderes Training starten fragt nach, wenn schon eins im Timer läuft', async () => {
    const { context, page } = await newPage(browser);
    const p = (id, day) => ({ id, day, venue: 'halle', mode: 'solo', blocks: [{ type: 'ritual', key: 'aufbau', label: 'Aufbau', minutes: 7 }] });
    await seed(context, { version: 3, planned: [p('pa', '2026-12-23'), p('pb', '2026-12-30')], liveTimer: { planId: 'pa', idx: 0, running: true, endsAt: Date.now() + 300000, remaining: 300, rem: {}, startedAt: Date.now() } });
    await page.goto(base + '#/planen/pb');
    await page.click('[data-start]');
    await page.waitForTimeout(300);
    assert(/läuft noch/.test(page.__dialog || ''), 'keine Rückfrage: ' + page.__dialog);
    assert(!page.url().includes('#/timer'), 'Timer wurde trotzdem geöffnet');
    await context.close();
  });
  await test('Animation im Timer lässt sich aufklappen, höchstens eine ist offen', async () => {
    const { context, page } = await newPage(browser);
    const plan = { id: 'pa', day: '2026-12-23', venue: 'halle', mode: 'team', stations: ['h-wand-pingpong', 'h-ballzauberer', 'h-garage-einparken'], blocks: [{ type: 'station', round: 1, label: 'Stationen', minutes: 12 }] };
    await seed(context, { version: 3, planned: [plan], liveTimer: { planId: 'pa', idx: 0, running: true, endsAt: Date.now() + 300000, remaining: 300, rem: {}, startedAt: Date.now() } });
    await page.goto(base + '#/timer');
    await page.waitForSelector('[data-ablauf]');
    eq(await page.locator('.pt-canvas').count(), 0, 'Animation schon offen');
    await page.click('[data-ablauf="h-wand-pingpong"]');
    await page.waitForFunction(() => Number(document.querySelector('.pt-canvas')?.dataset.sec) > 0.3, null, { timeout: 20000 });
    await page.click('[data-ablauf="h-ballzauberer"]');
    await page.waitForSelector('[data-pitch="h-ballzauberer"]');
    eq(await page.locator('.pt-canvas').count(), 1);
    await page.click('[data-ablauf="h-ballzauberer"]');
    eq(await page.locator('.pt-canvas').count(), 0);
    await context.close();
  });
  await test('Block-Titel mit HTML wird nur als Text gezeigt', async () => {
    const { context, page } = await newPage(browser);
    await seed(context, { version: 3, planned: [evilPlan], liveTimer: { planId: 'pe', idx: 0, running: false, endsAt: null, remaining: 420, rem: {}, startedAt: Date.now() } });
    await page.goto(base + '#/timer');
    await page.waitForSelector('[data-timer]');
    assert((await page.textContent('[data-block-title]')).includes('Aufbau'), 'Titel fehlt');
    eq(await page.evaluate(() => window.__x), undefined);
    eq(await page.locator('[data-timer] img[src="x"]').count(), 0);
    await context.close();
  });

  await test('Nach Neuladen weckt der erste Tipp den Ton', async () => {
    const { context, page } = await newPage(browser);
    await context.addInitScript(() => {
      const A = window.AudioContext; window.__acs = [];
      window.AudioContext = class extends A { constructor(...a) { super(...a); window.__acs.push(this); } };
    });
    await createAndStart(page, base);
    await page.click('[data-play]');
    await page.reload();
    await page.waitForSelector('[data-timer]');
    await page.click('[data-clock]');
    await page.waitForFunction(() => window.__acs.length && window.__acs[window.__acs.length - 1].state === 'running');
    await context.close();
  });

  await test('Gruppen bleiben stabil, wenn ein Kind nachträglich kommt', async () => {
    const { context, page } = await newPage(browser);
    await seed(context, { version: 3, kids: ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((x, i) => kid(x, 'Kind ' + x.toUpperCase(), 2019 + (i % 2))) });
    await page.goto(base + '#/planen/neu');
    await page.click('[data-mode] [data-value="team"]');
    await page.click('[data-create]');
    await page.waitForSelector('[data-plan-view]');
    for (const x of ['a', 'b', 'c', 'd', 'e', 'f']) await page.click(`[data-att="${x}"]`);
    await page.click('[data-start]');
    await page.waitForSelector('[data-timer]');
    const groups = () => page.evaluate(() => { const s = JSON.parse(localStorage.getItem('g1trainer.v2')); return s.planned[0].groupOverride; });
    const before = await groups();
    assert(before && before.flat().length === 6, 'Gruppen nicht eingefroren');
    await page.click('[data-open-att]');
    await page.click('[data-att="g"]');
    await page.waitForSelector('[data-att="g"][aria-pressed="true"]');
    const s = await page.evaluate(() => JSON.parse(localStorage.getItem('g1trainer.v2')).planned[0]);
    for (let g = 0; g < 3; g++) before[g].forEach((id) => assert(s.groupOverride[g].includes(id), id + ' gewechselt'));
    await context.close();
  });

  await test('Allein: Aufbau-Block sagt „du baust auf“', async () => {
    const { context, page } = await newPage(browser);
    await createAndStart(page, base, 'solo');
    assert((await page.textContent('[data-timer]')).includes('du baust'), 'Text fehlt');
    await context.close();
  });

  await test('Timer überlebt Neuladen (±2 s)', async () => {
    const { context, page } = await newPage(browser);
    await createAndStart(page, base);
    await page.click('[data-play]');
    const t0 = Date.now(); const a = await clockSec(page);
    await page.waitForTimeout(2500);
    await page.reload();
    await page.waitForSelector('[data-clock]');
    const b = await clockSec(page); const el = (Date.now() - t0) / 1000;
    assert(Math.abs((a - b) - el) <= 2, `vorher ${a}, nachher ${b}, vergangen ${el}`);
    eq(await page.getAttribute('[data-play]', 'aria-label'), 'Pause');
    await page.click('nav [data-tab="heute"]').catch(() => {});
    await context.close();
  });

  await test('Mini-Uhr in der Navigation, solange ein Timer läuft', async () => {
    const { context, page } = await newPage(browser);
    await createAndStart(page, base);
    await page.click('[data-close-timer]');
    await page.waitForSelector('[data-navtimer]');
    await page.click('[data-navtimer]');
    await page.waitForSelector('[data-timer]');
    await context.close();
  });
};
