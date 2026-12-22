import { newPage, seed } from './lib.mjs';
export default async ({ browser, base, test, assert, eq }) => {
  await test('Startseite zeigt geplantes Training und öffnet es', async () => {
    const { context, page } = await newPage(browser);
    await page.goto(base + '#/planen/neu');
    await page.click('[data-create]');
    await page.waitForSelector('[data-plan-view]');
    const id = (await page.evaluate(() => location.hash)).split('/').pop();
    await page.click('nav [data-tab="heute"]');
    await page.waitForSelector('[data-card="training"]');
    const t = await page.textContent('[data-card="training"]');
    assert(t.includes('Aufbau ca.'), 'Aufbau fehlt: ' + t);
    assert(/Halle|Draußen/.test(t), 'Ort fehlt');
    assert(/\d{2}\.\d{2}\./.test(t), 'Datum fehlt');
    await page.click('[data-card="training"] >> text=Training öffnen');
    await page.waitForFunction((x) => location.hash === '#/planen/' + x, id);
    await context.close();
  });
  await test('Ohne Training: Vorschlag führt zu Neu', async () => {
    const { context, page } = await newPage(browser);
    await seed(context, { version: 3, kids: [{ id: 'a', name: 'Mia Test', active: true }] });
    await page.goto(base);
    await page.waitForSelector('[data-card="training"]');
    assert((await page.textContent('[data-card="todo-unrated"]')).includes('1'), 'Todo fehlt');
    await page.click('[data-card="training"] >> text=vorbereiten');
    await page.waitForFunction(() => location.hash.startsWith('#/planen/neu'));
    await context.close();
  });
};
