import { newPage, seed } from './lib.mjs';
const goal = { area: 'annahme', call: 'Sohle drauf!', since: '2026-12-01', status: 'offen' };
const kid = (id, name, extra = {}) => ({ id, name, birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [], ...extra });
const ST = { version: 3, kids: [kid('k1', 'Mia Test', { ratings: { annahme: 1 }, goal }), kid('k2', 'Ben Beispiel', { ratings: { annahme: 3 } })] };

async function toAnnahmeBlock(page, base) {
  await page.goto(base + '#/planen/neu');
  await page.click('[data-venue] [data-value="halle"]');
  await page.click('[data-mode] [data-value="solo"]');
  await page.click('[data-focus="annahme"]');
  await page.click('[data-create]');
  await page.waitForSelector('[data-plan-view]');
  await page.click('[data-start]');
  await page.waitForSelector('[data-timer]');
  for (let i = 0; i < 12; i++) {
    if (await page.locator('[data-kidhints] [data-goal-kid="k1"]').count()) return true;
    await page.click('[data-next]');
  }
  return false;
}

export default async ({ browser, base, test, assert, eq }) => {
  await test('Timer zeigt Kind mit Ziel unter „leichter“ samt Zuruf, Tipp wechselt dauerhaft', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    assert(await toAnnahmeBlock(page, base), 'keine Annahme-Übung mit Hinweisen gefunden');
    assert((await page.textContent('[data-variant-group="leichter"]')).includes('Mia'), 'Mia nicht unter leichter');
    assert((await page.textContent('[data-goal-kid="k1"]')).includes('Sohle drauf!'), 'Zuruf fehlt');
    await page.click('[data-kid-variant="k1"]');
    await page.waitForFunction(() => document.querySelector('[data-kid-variant="k1"]').textContent.includes('normal'));
    await page.reload();
    await page.waitForSelector('[data-kid-variant="k1"]');
    eq((await page.textContent('[data-kid-variant="k1"]')).trim(), 'normal');
    eq(await page.locator('[data-variant-group="leichter"]').count(), 0, 'leichter-Gruppe noch da');
    await context.close();
  });
  await test('Abschluss: „klappt“ erscheint im Profil', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await toAnnahmeBlock(page, base);
    await page.evaluate(() => { window.confirm = () => true; });
    for (let i = 0; i < 20; i++) {
      await page.waitForSelector('[data-finish], [data-next]');
      if (await page.locator('[data-finish]').count()) break;
      await page.click('[data-next]');
      await page.waitForTimeout(50);
    }
    await page.waitForSelector('[data-finish]');
    await page.click('[data-obs="k1"] [data-ok="1"]');
    await page.click('[data-finish-save]');
    await page.goto(base + '#/kinder/k1');
    await page.waitForSelector('[data-goal-obs]');
    assert((await page.textContent('[data-goal-obs]')).includes('1× klappt'), await page.textContent('[data-goal-obs]'));
    await context.close();
  });
  await test('Profil: Ziel aus Vorschlag setzen und als erreicht markieren', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await page.goto(base + '#/kinder/k2');
    await page.waitForSelector('[data-goal-suggest]');
    await page.click('[data-goal-suggest]');
    await page.waitForSelector('[data-goal-call]');
    eq((await page.textContent('[data-goal-call]')).includes('Sohle drauf!'), true);
    await page.click('[data-goal-reached]');
    await page.waitForSelector('[data-goal-suggest]');
    const k = (await page.evaluate(() => JSON.parse(localStorage.getItem('g1trainer.v2')))).kids.find((x) => x.id === 'k2');
    eq(k.goal.status, 'erreicht');
    await context.close();
  });
  await test('Trainingsplan zeigt Förderziele je Übung und Kinder ohne passende Übung', async () => {
    const { context, page } = await newPage(browser);
    const g = (area) => ({ ...goal, area });
    await seed(context, { version: 3, kids: [kid('k1', 'Mia Test', { goal: g('annahme') }), kid('k2', 'Ben Beispiel', { goal: g('schuss') }), kid('k3', 'Tom Muster')],
      planned: [{ id: 'p1', day: '2027-01-12', venue: 'halle', mode: 'solo', minutes: 60, attendees: null, stations: ['t-pingpong-bank'], funinoLearn: null, funinoPlay: null, blocks: [{ type: 'single', label: 'Station', minutes: 15 }] }] });
    await page.goto(base + '#/planen/p1');
    await page.waitForSelector('[data-plan-view]');
    assert((await page.textContent('[data-ex-id="t-pingpong-bank"] [data-goal-fit]')).includes('Mia'), 'Mia fehlt an der Übung');
    const miss = await page.textContent('[data-goal-missing]');
    assert(miss.includes('Ben') && miss.includes('Schuss'), miss);
    assert(!(await page.textContent('[data-plan-view]')).includes('Tom ('), 'Kind ohne Ziel genannt');
    await page.click('[data-att="k1"]');
    await page.waitForFunction(() => !document.querySelector('[data-goal-missing]'));
    eq(await page.locator('[data-goal-fit]').count(), 1);
    await context.close();
  });
  await test('Gleiche Vornamen sind im Trainingsplan unterscheidbar', async () => {
    const { context, page } = await newPage(browser);
    await seed(context, { version: 3, kids: [kid('k1', 'Ben Alt', { goal }), kid('k2', 'Ben Baum', { goal: { ...goal, area: 'schuss' } }), kid('k3', 'Mia Test')],
      planned: [{ id: 'p1', day: '2027-01-12', venue: 'halle', mode: 'solo', minutes: 60, attendees: null, stations: ['t-pingpong-bank'], funinoLearn: null, funinoPlay: null, blocks: [{ type: 'single', label: 'Station', minutes: 15 }] }] });
    await page.goto(base + '#/planen/p1');
    await page.waitForSelector('[data-goal-fit]');
    assert((await page.textContent('[data-goal-fit]')).includes('Ben A.'), 'Übung');
    assert((await page.textContent('[data-goal-missing]')).includes('Ben B.'), 'ohne Übung');
    assert((await page.textContent('[data-att="k2"]')).includes('Ben B.'), 'Anwesenheit');
    assert(!(await page.textContent('[data-att="k3"]')).includes('Mia T'), 'Mia braucht keinen Zusatz');
    await context.close();
  });
};
