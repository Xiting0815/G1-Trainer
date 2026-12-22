import { readFile } from 'fs/promises';
import { newPage, seed } from './lib.mjs';
const kid = (id, name, extra = {}) => ({ id, name, birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [], ...extra });
const ST = { version: 3, kids: [kid('k1', 'Mia Test', { passNr: '0821-5112' }), kid('k2', 'Ben Beispiel')] };

export default async ({ browser, base, test, assert, eq }) => {
  await test('Thema Hell setzt data-theme=light und bleibt nach Neuladen', async () => {
    const { context, page } = await newPage(browser, { colorScheme: 'dark' }); await seed(context, ST);
    await page.goto(base + '#/mehr');
    await page.click('[data-theme-pref] [data-value="light"]');
    eq(await page.getAttribute('html', 'data-theme'), 'light');
    await page.reload(); await page.waitForSelector('[data-more]');
    eq(await page.getAttribute('html', 'data-theme'), 'light');
    await context.close();
  });
  await test('Abgebrochenes Teilen der Sicherung zählt nicht als Sicherung', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await context.addInitScript(() => { navigator.canShare = () => true; navigator.share = () => Promise.reject(Object.assign(new Error('abgebrochen'), { name: 'AbortError' })); });
    await page.goto(base + '#/mehr/daten');
    await page.click('[data-export-full]');
    await page.waitForSelector('[data-import-msg]');
    assert((await page.textContent('[data-import-msg]')).includes('Abgebrochen'), await page.textContent('[data-import-msg]'));
    eq(JSON.parse(await page.evaluate(() => localStorage.getItem('g1trainer.v2'))).settings.lastExport, null);
    await context.close();
  });
  await test('Kinderliste teilen erzeugt Datei ohne passNr', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await page.goto(base + '#/mehr/daten');
    await page.evaluate(() => { navigator.canShare = () => false; });
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-export-kids]')]);
    const txt = await readFile(await dl.path(), 'utf8');
    assert(txt.includes('Mia Test'), 'Name fehlt');
    assert(!txt.includes('passNr') && !txt.includes('0821'), 'Passnummer im Export');
    assert(dl.suggestedFilename().endsWith('.json'), dl.suggestedFilename());
    await context.close();
  });
  await test('Import einer Datei mit <script> im Namen zeigt Text, kein Dialog', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await page.goto(base + '#/mehr/daten');
    const file = JSON.stringify({ type: 'g1-kinderliste', version: 2, kids: [{ name: '<script>alert(1)</script><img src=x onerror=alert(2)>', year: 2020, eligible: true }] });
    await page.setInputFiles('[data-import] input[type=file]', { name: 'liste.json', mimeType: 'application/json', buffer: Buffer.from(file) });
    await page.waitForSelector('[data-import-msg]');
    assert((await page.textContent('[data-import-msg]')).includes('1 neu'), await page.textContent('[data-import-msg]'));
    await page.goto(base + '#/kinder');
    await page.waitForSelector('[data-kid]');
    eq(await page.locator('[data-kid]').count(), 3);
    eq(page.__dialog, undefined, 'Dialog erschienen');
    await context.close();
  });
  await test('Alles löschen verlangt zwei Bestätigungen', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await context.addInitScript(() => { if (!localStorage.getItem('g1trainer.v1')) localStorage.setItem('g1trainer.v1', '{"kids":[],"sessions":[]}'); });
    await page.goto(base + '#/mehr/daten');
    await page.click('[data-reset]');
    assert((await page.textContent('[data-reset-sheet]')).includes('Die Daten der alten App bleiben unberührt.'), 'Hinweis');
    await page.click('[data-reset-1]');
    eq(JSON.parse(await page.evaluate(() => localStorage.getItem('g1trainer.v2'))).kids.length, 2, 'nach Stufe 1 noch da');
    await page.click('[data-reset-2]');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('g1trainer.v2')).kids.length === 0);
    eq(await page.evaluate(() => localStorage.getItem('g1trainer.v1')), '{"kids":[],"sessions":[]}');
    assert(await page.evaluate(() => !!localStorage.getItem('g1trainer.v2.bak')), 'Sicherung angelegt');
    assert((await page.textContent('[data-import-msg]')).includes('Fotos und Taktik-Vorlagen nur aus einer Sicherungsdatei'), 'Meldung verspricht zu viel');
    assert(!(await page.textContent('[data-data-page]')).includes('enthält alles'), 'Sicherung verspricht alles');
    await context.close();
  });
};
