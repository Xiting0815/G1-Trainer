import { newPage } from './lib.mjs';
export default async ({ browser, base, test, assert, eq }) => {
  await test('Navigation hat fünf Bereiche', async () => {
    const { context, page } = await newPage(browser);
    await page.goto(base);
    await page.waitForSelector('nav [data-tab]');
    const tabs = await page.$$eval('nav [data-tab]', (els) => els.map((e) => e.textContent.trim()));
    eq(tabs.join(','), 'Heute,Planen,Kinder,Spiele,Mehr');
    await page.click('nav [data-tab="kinder"]');
    await page.waitForFunction(() => location.hash === '#/kinder');
    await context.close();
  });
  await test('Dunkles Thema bei dunkler Systemeinstellung', async () => {
    for (const [scheme, bg] of [['dark', 'rgb(21, 23, 26)'], ['light', 'rgb(255, 255, 255)']]) {
      const { context, page } = await newPage(browser, { colorScheme: scheme });
      await page.goto(base);
      await page.waitForSelector('nav [data-tab]');
      eq(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), bg, scheme);
      await context.close();
    }
  });
  await test('Kein seitliches Scrollen bei 360px', async () => {
    const { context, page } = await newPage(browser, { viewport: { width: 360, height: 740 } });
    await page.goto(base);
    await page.waitForSelector('nav [data-tab]');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= 360), 'scrollWidth > 360');
    await context.close();
  });
};
