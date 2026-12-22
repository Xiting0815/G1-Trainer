import { newPage, seed } from './lib.mjs';
const kid = (id, name) => ({ id, name, birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [] });
const ST = { version: 3, kids: ['Mia Test', 'Ben Beispiel', 'Ida Probe', 'Lio Muster', 'Ella Demo'].map((n, i) => kid('k' + i, n)),
  matchdays: [{ id: 'md1', date: '2099-01-16', teamCount: 1, teams: [{ name: 'Hochstadt', order: ['k0', 'k1', 'k2', 'k3', 'k4'] }] }] };
const TABLET = { viewport: { width: 1180, height: 820 }, hasTouch: true };
const center = async (page, sel) => { const b = await page.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };

export default async ({ browser, base, test, assert, eq }) => {
  await test('Kind-Kreis ziehen → wird automatisch gespeichert, Position nach Neuladen erhalten', async () => {
    const { context, page } = await newPage(browser, TABLET); await seed(context, ST);
    await page.goto(base + '#/spiele/taktik/neu?md=md1&team=0');
    await page.waitForSelector('[data-token="tk0"]');
    eq(await page.locator('[data-token^="tk"]').count(), 5, '5 Kinder vorbelegt');
    const x0 = +(await page.getAttribute('[data-token="tk0"]', 'data-x'));
    const [cx, cy] = await center(page, '[data-token="tk0"]');
    await page.mouse.move(cx, cy); await page.mouse.down();
    for (let i = 1; i <= 10; i++) await page.mouse.move(cx + i * 40, cy);
    await page.mouse.up();
    const x1 = +(await page.getAttribute('[data-token="tk0"]', 'data-x'));
    assert(x1 > x0 + 20, `x ${x0} → ${x1}`);
    await page.waitForFunction(() => /taktik\/b/.test(location.hash));
    await page.waitForSelector('[data-save-status="saved"]');
    await page.reload();
    await page.waitForSelector('[data-token="tk0"]');
    eq(+(await page.getAttribute('[data-token="tk0"]', 'data-x')), x1);
    await context.close();
  });
  await test('Pfeil zeichnen → 1 Strich, Rückgängig → 0', async () => {
    const { context, page } = await newPage(browser, TABLET); await seed(context, ST);
    await page.goto(base + '#/spiele/taktik/neu');
    await page.waitForSelector('[data-board-svg]');
    await page.click('[data-tool="arrow"]');
    const b = await page.locator('[data-board-svg]').boundingBox();
    await page.mouse.move(b.x + b.width * 0.2, b.y + b.height * 0.3); await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(b.x + b.width * (0.2 + i * 0.05), b.y + b.height * 0.3);
    await page.mouse.up();
    eq(await page.locator('[data-stroke][data-stroke-tool="arrow"]').count(), 1);
    await page.click('[data-undo]');
    eq(await page.locator('[data-stroke]').count(), 0);
    await context.close();
  });
  await test('Vollbild blendet die Leiste aus', async () => {
    const { context, page } = await newPage(browser, TABLET); await seed(context, ST);
    await page.goto(base + '#/spiele/taktik/neu');
    await page.click('[data-show]');
    eq(await page.locator('[data-toolbar]').count(), 0);
    await page.click('[data-show-exit]');
    eq(await page.locator('[data-toolbar]').count(), 1);
    await context.close();
  });
  await test('Kind über die Leiste hinzufügen, Radierer entfernt Strich', async () => {
    const { context, page } = await newPage(browser, TABLET); await seed(context, ST);
    await page.goto(base + '#/spiele/taktik/neu');
    await page.click('[data-add-kids]');
    await page.click('[data-pick-kid="k2"]');
    await page.keyboard.press('Escape');
    eq(await page.locator('[data-token] >> nth=0').count(), 1);
    assert(await page.locator('g[aria-label="Ida Probe"]').count() === 1, 'Ida auf der Tafel');
    await page.click('[data-tool="pen"]');
    const b = await page.locator('[data-board-svg]').boundingBox();
    await page.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.7); await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(b.x + b.width * (0.5 + i * 0.03), b.y + b.height * (0.7 - (i % 2) * 0.05));
    await page.mouse.up();
    eq(await page.locator('[data-stroke]').count(), 1);
    await page.click('[data-tool="erase"]');
    await page.mouse.click(b.x + b.width * 0.5 + 1, b.y + b.height * 0.7);
    eq(await page.locator('[data-stroke]').count(), 0);
    await context.close();
  });
};
