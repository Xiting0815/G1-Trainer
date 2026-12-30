/* Offline: nach dem ersten Laden startet die App ohne Netz aus dem Cache. */
export default async ({ browser, base, test, assert, eq }) => {
  await test('App startet offline mit Schriften und 3D-Ablauf', async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
    const p = await ctx.newPage();
    p.setDefaultTimeout(10000);
    try {
      await p.goto(base);
      await p.waitForFunction(() => navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(() => true));
      await p.evaluate(() => navigator.serviceWorker.ready);
      await p.waitForFunction(() => caches.keys().then((k) => k.some((n) => n.startsWith('g1-trainer-v'))));
      await ctx.setOffline(true);
      await p.reload();
      await p.waitForSelector('nav [data-tab]');
      await p.evaluate(() => document.fonts.ready);
      assert(await p.evaluate(() => document.fonts.check('16px Inter')), 'Schrift Inter fehlt offline');
      await p.goto(base + '#/planen/uebungen/t-stangentor');
      await p.waitForFunction(() => Number(document.querySelector('.pt-canvas')?.dataset.sec) > 0.3, null, { timeout: 20000 });
      eq(await p.evaluate(() => navigator.onLine), false);
    } finally { await ctx.close(); }
  });
};
