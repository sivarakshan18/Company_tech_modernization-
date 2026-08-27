// A CLOSE crop of one stand. At the fleet camera a person is ~12 screen pixels (the
// documented trap), so judging crew placement from the wide shot is not possible — zoom in
// with the viewer's own wheel control and look at the geometry.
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
await page.evaluate(() => document.querySelector('[data-rail-item="fleet"]')?.click());
await page.waitForFunction(() => !document.querySelector('[data-transitioning]'), null, { timeout: 300000 });
await sleep(Number(process.argv[3] ?? 75000));
// Wheel zoom, in steps — the zoom eases toward its store value, so it needs frames to land.
for (let i = 0; i < 14; i++) {
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, -240);
  await sleep(500);
}
await sleep(12000);
await page.screenshot({ path: `${OUT}-a.png` });
await sleep(9000);
await page.screenshot({ path: `${OUT}-b.png` });
console.log('errors:', errors.slice(0, 3));
await browser.close();
