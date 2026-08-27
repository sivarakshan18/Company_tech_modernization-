import { chromium } from 'playwright';
const OUT = process.argv[2];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForSelector('[data-transitioning]', { timeout: 180000 }).catch(() => {});
await page.waitForFunction(() => !document.querySelector('[data-transitioning]'), null, { timeout: 300000 });
await page.evaluate(() => document.querySelector('[data-rail-item="departures"]')?.click());
await page.waitForFunction(() => !document.querySelector('[data-transitioning]'), null, { timeout: 300000 });
await sleep(8000);
await page.screenshot({ path: `${OUT}-0.png` });
for (let i = 1; i <= Number(process.argv[3] ?? 0); i++) {
  await sleep(Number(process.argv[4] ?? 7000));
  await page.screenshot({ path: `${OUT}-${i}.png` });
}
console.log('errors:', errors.slice(0, 3));
await browser.close();
