import { newPage, seed } from './lib.mjs';
const kid = (id, name) => ({ id, name, birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [] });
const NAMES = ['Mia Test', 'Ben Beispiel', 'Ida Probe', 'Lio Muster', 'Ella Demo', 'Tom Probe', 'Noah Bei', 'Lia Spiel'];
const ST = { version: 3, kids: NAMES.map((n, i) => kid('k' + i, n)) };

async function create(page, base) {
  await page.goto(base + '#/spiele/neu');
  await page.fill('#mDate', '2027-01-16');
  await page.fill('#mTime', '09:15');
  await page.fill('#mPlace', 'Sporthalle Musterstadt');
  await page.fill('#mMeet', '9:00 Uhr am Halleneingang');
  await page.click('[data-save-match]');
  await page.waitForSelector('[data-match]');
}

export default async ({ browser, base, test, assert, eq }) => {
  await test('Spieltag anlegen, Schalter auf 2: beide Mannschaften mit Kindern', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await create(page, base);
    await page.click('[data-teamcount] [data-value="2"]');
    await page.waitForSelector('[data-team="1"] [data-team-kid]');
    eq(await page.locator('[data-team="0"] [data-team-kid]').count(), 4);
    eq(await page.locator('[data-team="1"] [data-team-kid]').count(), 4);
    eq(await page.locator('[data-match-warn]').count(), 0, 'Warnung bei 4+4');
    await context.close();
  });
  await test('Schalter auf 1: eine Mannschaft, Warnung sichtbar', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await create(page, base);
    await page.click('[data-teamcount] [data-value="2"]');
    await page.click('[data-teamcount] [data-value="1"]');
    await page.waitForFunction(() => document.querySelectorAll('[data-team]').length === 1);
    eq(await page.locator('[data-team="0"] [data-team-kid]').count(), 5);
    assert((await page.textContent('[data-match-warn]')).includes('3 Kinder haben keinen Platz'), 'Warnung fehlt');
    await page.click('[data-bench-kid]');
    eq(await page.locator('[data-team="0"] [data-team-kid]').count(), 6, 'Tippen holt Kind ins Team');
    await context.close();
  });
  await test('Teilen-Text enthält Treffpunkt, Termin als Datei', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await create(page, base);
    const t = await page.textContent('[data-share-text]');
    assert(t.includes('Treffpunkt: 9:00 Uhr am Halleneingang'), t);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-ics]')]);
    assert(dl.suggestedFilename().endsWith('.ics'), dl.suggestedFilename());
    await context.close();
  });
  await test('Checkliste speichert Haken', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await create(page, base);
    await page.click('[data-check="tore"]');
    await page.reload(); await page.waitForSelector('[data-match]');
    eq(await page.getAttribute('[data-check="tore"]', 'aria-checked'), 'true');
    await context.close();
  });
};
