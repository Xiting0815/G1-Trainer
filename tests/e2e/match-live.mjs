import { newPage, seed } from './lib.mjs';
const kid = (id, name) => ({ id, name, birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [] });
const NAMES = ['Mia Test', 'Ben Beispiel', 'Ida Probe', 'Lio Muster', 'Ella Demo', 'Tom Probe', 'Noah Bei', 'Lia Spiel', 'Emil Rand', 'Paul Ort'];
const kids = NAMES.map((n, i) => kid('k' + i, n));
const ST = { version: 3, kids, matchdays: [{ id: 'md1', date: '2027-01-16', time: '09:15', place: 'Halle', teamCount: 2, startField: [4, 5],
  teams: [{ name: 'Hochstadt 1', order: ['k0', 'k1', 'k2', 'k3', 'k4'] }, { name: 'Hochstadt 2', order: ['k5', 'k6', 'k7', 'k8', 'k9'] }] }] };
const secs = (t) => { const m = /(\d+):(\d+)/.exec(t); return +m[1] * 60 + +m[2]; };

async function live(page, base) {
  await page.goto(base + '#/spiele/md1');
  await page.click('[data-go-live]');
  await page.click('[data-start-round]');
  await page.waitForSelector('[data-end-round]');
}

export default async ({ browser, base, test, assert, eq }) => {
  await test('Tor bei Mannschaft 1 ändert nur deren nächsten Wechsel', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await live(page, base);
    const n0 = await page.textContent('[data-team-panel="0"] [data-next-swap]'), n1 = await page.textContent('[data-team-panel="1"] [data-next-swap]');
    await page.click('[data-team-panel="0"] [data-goal="us"]');
    await page.waitForFunction((t) => document.querySelector('[data-team-panel="0"] [data-next-swap]').textContent !== t, n0);
    eq(await page.textContent('[data-team-panel="1"] [data-next-swap]'), n1);
    eq(await page.textContent('[data-team-panel="0"] [data-score]'), '1:0');
    eq(await page.locator('[data-team-panel="0"] [data-on="1"]').count(), 3);
    await page.click('[data-undo]');
    await page.waitForFunction((t) => document.querySelector('[data-team-panel="0"] [data-next-swap]').textContent === t, n0);
    await context.close();
  });
  await test('Spieltag beenden mitten in der Runde fragt nach und wertet die Runde', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await live(page, base);
    await page.waitForTimeout(1100);
    await page.click('[data-stop-match]');
    await page.waitForSelector('[data-stop-sheet]');
    eq(JSON.parse(await page.evaluate(() => localStorage.getItem('g1trainer.v2'))).liveMatch?.matchdayId, 'md1', 'schon beendet');
    await page.click('[data-stop-ok]');
    await page.waitForSelector('[data-summary]');
    const st = JSON.parse(await page.evaluate(() => localStorage.getItem('g1trainer.v2')));
    eq(st.matchdays[0].log.length, 2, 'Runde nicht gewertet');
    await context.close();
  });
  await test('Kind löschen während des Spieltags: Live-Ansicht läuft weiter', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await live(page, base);
    page.removeAllListeners('dialog'); page.on('dialog', (d) => d.accept());
    await page.goto(base + '#/kinder/k3/bearbeiten');
    await page.click('[data-delete-kid]');
    await page.goto(base + '#/spiele/md1/live');
    await page.waitForSelector('[data-team-panel="0"] [data-next-swap]');
    assert(!(await page.textContent('[data-team-panel="0"]')).includes('Lio'), 'gelöschtes Kind noch da');
    await page.click('[data-team-panel="0"] [data-swap]');
    eq(await page.locator('[data-team-panel="0"] [data-on="1"]').count(), 3);
    await context.close();
  });
  await test('Nachgemeldetes Kind erscheint sofort in der Live-Ansicht', async () => {
    const st = structuredClone(ST); st.kids.push(kid('k10', 'Finn Spät')); st.matchdays[0].teams[0].order = ['k0', 'k1', 'k2', 'k3'];
    const { context, page } = await newPage(browser); await seed(context, st);
    await live(page, base);
    await page.goto(base + '#/spiele/md1');
    eq(await page.locator('[data-teamcount]').count(), 0, 'Anzahl änderbar während live');
    await page.click('[data-bench-kid="k10"]');
    await page.goto(base + '#/spiele/md1/live');
    await page.waitForSelector('[data-team-panel="0"]');
    assert((await page.textContent('[data-team-panel="0"]')).includes('Finn'), 'Finn fehlt live');
    await context.close();
  });
  await test('Neuladen mitten in der Runde: Restzeit läuft weiter', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await live(page, base);
    await page.waitForTimeout(1200);
    const a = secs(await page.textContent('[data-live-clock]'));
    await page.reload(); await page.waitForSelector('[data-live-clock]');
    const b = secs(await page.textContent('[data-live-clock]'));
    assert(a - b >= 0 && a - b <= 2, `vorher ${a}, nachher ${b}`);
    assert(b < 7 * 60, 'Uhr lief nicht');
    await context.close();
  });
  await test('Runde beenden: Feldnummer passt sich an, 0:0 fragt Schere-Stein-Papier', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await live(page, base);
    await page.click('[data-team-panel="0"] [data-goal="us"]');
    await page.click('[data-end-round]');
    await page.click('[data-rps="1"] [data-value="lost"]');
    await page.click('[data-rps-ok]');
    await page.waitForSelector('[data-start-round]');
    eq(await page.getAttribute('[data-team-panel="0"] [data-field]', 'data-field'), '3');
    eq(await page.getAttribute('[data-team-panel="1"] [data-field]', 'data-field'), '6');
    assert((await page.textContent('[data-round]')).includes('Runde 2'), 'Runde 2');
    await context.close();
  });
  await test('Auswertung zeigt Minuten je Kind, Profil zeigt Spieltage', async () => {
    const { context, page } = await newPage(browser); await seed(context, ST);
    await live(page, base);
    await page.click('[data-team-panel="0"] [data-goal="them"]');
    await page.click('[data-team-panel="1"] [data-goal="us"]');
    await page.click('[data-end-round]');
    await page.waitForSelector('[data-start-round]');
    await page.click('[data-stop-match]');
    await page.click('[data-stop-ok]');
    await page.waitForSelector('[data-summary]');
    eq(await page.locator('[data-minutes]').count(), 10);
    await page.goto(base + '#/kinder/k0');
    assert((await page.textContent('[data-season-minutes]')).includes('Spieltage: 1'), 'Profil');
    await context.close();
  });
};
