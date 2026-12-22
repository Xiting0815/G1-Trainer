/* Helfer für E2E-Tests */
export async function newPage(browser, opts = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', ...opts });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror', (e) => console.log('      [pageerror] ' + e.message));
  page.on('dialog', (d) => { page.__dialog = d.message(); d.dismiss(); });
  return { context, page };
}
/** Setzt v2-State vor dem Laden */
export async function seed(context, state) {
  await context.addInitScript((s) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('g1trainer.v2', JSON.stringify(s)); sessionStorage.setItem('seeded', '1'); } }, state);
}
