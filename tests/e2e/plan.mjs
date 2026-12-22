import { newPage, seed } from './lib.mjs';

const kid = (id, name) => ({ id, name, birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [] });
const KIDS = { version: 3, kids: [kid('k1', 'Mia Test'), kid('k2', 'Ben Beispiel'), kid('k3', 'Ida Probe')] };

async function createPlan(page, base, { venue = 'halle', mode = 'solo', focus = 'annahme' } = {}) {
  await page.goto(base + '#/planen/neu');
  await page.click(`[data-venue] [data-value="${venue}"]`);
  await page.click(`[data-mode] [data-value="${mode}"]`);
  await page.click(`[data-focus="${focus}"]`);
  await page.click('[data-create]');
  await page.waitForSelector('[data-plan-view]');
}

export default async ({ browser, base, test, assert, eq }) => {
  await test('Training anlegen zeigt Aufbauzeit und Mitnehmliste', async () => {
    const { context, page } = await newPage(browser);
    await createPlan(page, base);
    const min = +(await page.getAttribute('[data-setup-min]', 'data-setup-min'));
    assert(min >= 0 && min <= 5, 'Aufbau ' + min);
    assert((await page.textContent('[data-pack]')).includes('Bälle'), 'Mitnehmliste ohne Bälle');
    assert(/#\/planen\/[A-Za-z0-9_-]+$/.test(await page.evaluate(() => location.hash)), 'Route');
    await context.close();
  });

  await test('Tauschen ersetzt nur die Station', async () => {
    const { context, page } = await newPage(browser);
    await createPlan(page, base);
    const ids = () => page.$$eval('[data-ex-id]', (els) => els.map((e) => e.getAttribute('data-ex-id')));
    const before = await ids();
    await page.click('[data-swap-station="0"]');
    await page.waitForFunction((b) => document.querySelector('[data-ex-id]').getAttribute('data-ex-id') !== b, before[0]);
    const after = await ids();
    assert(after[0] !== before[0], 'Station gleich');
    eq(after.slice(1).join(','), before.slice(1).join(','), 'Funino verändert');
    await context.close();
  });

  await test('Anwesenheit speichert und übersteht Neuladen', async () => {
    const { context, page } = await newPage(browser);
    await seed(context, KIDS);
    await createPlan(page, base);
    await page.click('[data-att="k1"]');
    await page.waitForSelector('[data-att="k1"][aria-pressed="true"]');
    await page.reload();
    await page.waitForSelector('[data-plan-view]');
    eq(await page.getAttribute('[data-att="k1"]', 'aria-pressed'), 'true');
    eq(await page.getAttribute('[data-att="k2"]', 'aria-pressed'), 'false');
    await context.close();
  });

  await test('Zu zweit zeigt Gruppen A/B/C', async () => {
    const { context, page } = await newPage(browser);
    await seed(context, KIDS);
    await createPlan(page, base, { mode: 'team', focus: 'auto' });
    eq(await page.locator('[data-group]').count(), 3);
    eq(await page.locator('[data-ex-id]').count(), 4);
    await context.close();
  });

  await test('Speichern fehlgeschlagen zeigt Meldung', async () => {
    const { context, page } = await newPage(browser);
    await context.addInitScript(() => {
      const orig = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) { if (k === 'g1trainer.v2') throw new Error('QuotaExceededError'); return orig.call(this, k, v); };
    });
    await createPlan(page, base);
    await page.waitForSelector('[data-save-error]');
    await context.close();
  });
};
