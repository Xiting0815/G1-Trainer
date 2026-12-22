import { newPage, seed } from './lib.mjs';

export default async ({ browser, base, test, assert, eq }) => {
  await test('Block 2 auf Schuss → Startseite in jener Woche zeigt „Schwerpunkt Schuss“', async () => {
    const { context, page } = await newPage(browser); await seed(context, { version: 3, kids: [] });
    await page.clock.install({ time: new Date('2027-02-03T10:00:00') });
    await page.goto(base + '#/heute');
    assert((await page.textContent('[data-today-focus]')).includes('Schwerpunkt Annahme'), 'vorher Annahme');
    await page.goto(base + '#/planen/saison');
    await page.click('[data-season-tab] [data-value="bloecke"]');
    await page.click('[data-block="b2"] [data-block-tech="schuss"]');
    await page.goto(base + '#/heute');
    assert((await page.textContent('[data-today-focus]')).includes('Schwerpunkt Schuss'), await page.textContent('[data-today-focus]'));
    await context.close();
  });
  await test('Zeitachse zeigt Ferien, aktuelle Woche und Spielfest; Generalprobe beim Planen', async () => {
    const { context, page } = await newPage(browser);
    await seed(context, { version: 3, kids: [], matchdays: [{ id: 'md1', date: '2027-03-13', place: 'Halle' }] });
    await page.clock.install({ time: new Date('2027-03-08T10:00:00') });
    await page.goto(base + '#/planen/saison');
    await page.waitForSelector('[data-timeline] [data-week]');
    assert(await page.locator('.tl-week.now[data-week="2027-03-08"]').count() === 1, 'aktuelle Woche');
    assert((await page.textContent('[data-week="2027-03-08"]')).includes('Spielfest'), 'Spielfest-Markierung');
    assert((await page.textContent('[data-week="2027-03-22"]')).includes('Osterferien'), 'Ferien');
    await page.goto(base + '#/planen/neu');
    await page.fill('input[type="date"]', '2027-03-10');
    await page.waitForSelector('[data-probe]');
    await page.click('[data-create]');
    await page.waitForSelector('text=Spielfest-Generalprobe');
    await context.close();
  });
};
