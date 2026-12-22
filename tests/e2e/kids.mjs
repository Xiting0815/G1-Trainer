import { newPage, seed } from './lib.mjs';
const kid = (id, name, extra = {}) => ({ id, name, birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [], ...extra });
const ST = { version: 3, kids: [kid('k1', 'Mia Test', { passNr: '0821-5112' }), kid('k2', 'Ben Beispiel')] };
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('g1trainer.v2')));

export default async ({ browser, base, test, assert, eq }) => {
  await test('Langer Name: Förderziel und Anwesenheit bleiben einzeilig und im Kasten', async () => {
    const { context, page } = await newPage(browser);
    await page.setViewportSize({ width: 360, height: 800 });
    const goal = { area: 'annahme', call: 'Ball stoppen', since: '2026-11-01', status: 'offen' };
    await seed(context, { version: 3, kids: [kid('k1', 'Lena Maximiliane Testfrau', { goal, joined: '2026-09-01' })],
      sessions: [{ id: 's1', date: '2026-12-01', attendees: ['k1'] }, { id: 's2', date: '2026-12-08', attendees: [] }] });
    await page.goto(base + '#/kinder');
    await page.waitForSelector('[data-kid="k1"]');
    const m = await page.evaluate(() => {
      const row = document.querySelector('[data-kid="k1"]').getBoundingClientRect();
      const box = (el) => el && { ...el.getBoundingClientRect().toJSON(), lh: parseFloat(getComputedStyle(el).lineHeight) || 20, sw: el.scrollWidth, cw: el.clientWidth };
      const chip = box(document.querySelector('[data-kid="k1"] .small-chip')), rate = box(document.querySelector('[data-kid="k1"] .tnum'));
      return { row, chip, rate };
    });
    assert(m.chip.sw <= m.chip.cw + 1, 'Förderziel abgeschnitten');
    assert(m.chip.right <= m.row.right, 'Förderziel ragt heraus');
    if (m.rate) assert(m.rate.height < m.rate.lh * 1.6, 'Prozent bricht um');
    await context.close();
  });
  await test('Spieltag-Notiz erscheint im Kinderprofil', async () => {
    const { context, page } = await newPage(browser);
    await seed(context, { ...ST, matchdays: [{ id: 'md1', date: '2027-01-16', teamCount: 1, teams: [{ name: 'Hochstadt', order: ['k1', 'k2'] }], kidNotes: { k1: 'Erstes Tor mit links' } }] });
    await page.goto(base + '#/kinder/k1');
    await page.waitForSelector('[data-match-note]');
    assert((await page.textContent('[data-match-note]')).includes('Erstes Tor mit links'), 'Notiz fehlt');
    eq(await page.locator('[data-match-note]').count(), 1);
    await context.close();
  });
  await test('Passnummer sichtbar, änderbar, leerbar', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await page.goto(base + '#/kinder');
    await page.click('[data-kid="k1"]');
    await page.waitForSelector('[data-kid-profile]');
    assert((await page.textContent('[data-facts]')).includes('0821-5112'), 'Pass fehlt im Profil');
    await page.click('[data-edit-kid]');
    await page.fill('#kPass', '0999-1234'); await page.click('[data-save-kid]');
    await page.waitForSelector('[data-kid-profile]');
    eq((await stored(page)).kids.find((k) => k.id === 'k1').passNr, '0999-1234', 'nicht gespeichert');
    await page.click('[data-edit-kid]');
    await page.fill('#kPass', ''); await page.click('[data-save-kid]');
    await page.waitForSelector('[data-kid-profile]');
    assert(!(await stored(page)).kids.find((k) => k.id === 'k1').passNr, 'Pass nach Leeren noch da');
    await context.close();
  });
  await test('Ohne IndexedDB: Hinweis sichtbar, Kinder mit Initialen', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await context.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { value: undefined, configurable: true }); });
    await page.goto(base + '#/kinder');
    await page.waitForSelector('[data-photo-problem]');
    assert((await page.textContent('[data-photo-problem]')).includes('Fotos'), 'Hinweis');
    await page.goto(base + '#/heute');
    await page.waitForSelector('nav [data-tab]');
    eq(await page.locator('[data-photo-problem]').count(), 0, 'Hinweis auf Heute');
    await context.close();
  });
  await test('Kind ohne Foto zeigt Initialen', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await page.goto(base + '#/kinder');
    await page.waitForSelector('[data-kid="k2"]');
    eq((await page.textContent('[data-kid="k2"] .avatar')).trim(), 'BB');
    await context.close();
  });
  await test('Bewertung Annahme=2 erscheint im Netz-Diagramm', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await page.goto(base + '#/kinder/k2');
    await page.waitForSelector('[data-kid-profile]');
    await page.click('[data-rate="annahme"] [data-rv="2"]');
    await page.waitForSelector('[data-radar] [data-area="annahme"][data-value="2"]');
    eq((await stored(page)).kids.find((k) => k.id === 'k2').ratings.annahme, 2);
    await context.close();
  });
  await test('Neues Kind anlegen landet in der Liste', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await page.goto(base + '#/kinder/neu');
    await page.fill('#kName', 'Lio Neu');
    await page.selectOption('#kYear', '2020');
    await page.click('[data-save-kid]');
    assert((await page.textContent('[role=alert]')).includes('spielberechtigt'), 'Pflichtfrage fehlt');
    await page.click('[data-elig] [data-value="ja"]');
    await page.click('[data-save-kid]');
    await page.waitForSelector('[data-kid-profile]');
    eq((await stored(page)).kids.length, 3);
    await context.close();
  });
};
