import { newPage, seed } from './lib.mjs';
const kid = (id, name) => ({ id, name, birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [] });
const ST = { version: 3, kids: [kid('k1', 'Tom Probe'), kid('k2', 'Ella Demo'), kid('k3', 'Mia Test')] };

export default async ({ browser, base, test, assert, eq }) => {
  await test('Sohle-Stopp für zwei Kinder eintragen → Profil zeigt Abzeichen; Kinder alphabetisch', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await page.goto(base + '#/kinder/challenges');
    await page.click('[data-challenge="e-sohle"]');
    await page.waitForSelector('[data-entry]');
    const order = await page.$$eval('[data-ch-kid]', (els) => els.map((e) => e.getAttribute('data-ch-kid')));
    eq(order.join(','), 'k2,k3,k1', 'alphabetisch, nicht nach Punkten');
    eq(await page.getAttribute('[data-entry]', 'data-entry'), 'k2');
    for (let i = 0; i < 4; i++) await page.click('[data-plus]');
    await page.click('[data-save-attempt]');
    await page.waitForSelector('[data-entry="k3"]');
    await page.click('[data-plus]');
    await page.click('[data-save-attempt]');
    const after = await page.$$eval('[data-ch-kid]', (els) => els.map((e) => e.getAttribute('data-ch-kid')));
    eq(after.join(','), 'k2,k3,k1', 'Reihenfolge bleibt alphabetisch');
    await page.goto(base + '#/kinder/k2');
    await page.waitForSelector('[data-badge="e-sohle"]');
    eq(await page.getAttribute('[data-badge="e-sohle"] [data-level]', 'data-level'), 'silber');
    assert(await page.locator('[data-cert="e-sohle"]').count() === 1, 'Urkunde-Knopf');
    await page.goto(base + '#/kinder/k3');
    eq(await page.getAttribute('[data-badge="e-sohle"] [data-level]', 'data-level'), 'bronze');
    await context.close();
  });
  await test('Urkunde lässt sich erzeugen (Download-Fallback)', async () => {
    const { context, page } = await newPage(browser); await seed(context, { ...ST, attempts: [{ id: 'a1', kidId: 'k1', challengeId: 'e-tor', date: '2027-01-10', value: 5 }] });
    await page.goto(base + '#/kinder/k1');
    await page.evaluate(() => { navigator.canShare = () => false; });
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-cert="e-tor"]')]);
    assert(dl.suggestedFilename().endsWith('.png'), dl.suggestedFilename());
    await context.close();
  });
  await test('Paule: Dribbel geschafft zählt 10 Punkte', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await page.goto(base + '#/kinder/challenges/p-dribbel');
    await page.click('[data-result="10"]');
    await page.goto(base + '#/kinder/k2');
    eq(await page.getAttribute('[data-badge="paule"] [data-level]', 'data-level'), 'bronze');
    await context.close();
  });
};
