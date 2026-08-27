import { chromium } from 'playwright';
const FLIGHT_ID = process.argv[2];
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(240000);
page.on('console', (m) => { if (m.text().includes('dest-probe')) console.log(m.text()); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const settle = async () => {
  try { await page.waitForSelector('[data-transitioning]', { timeout: 8000 }); } catch {}
  await page.waitForSelector('[data-transitioning]', { state: 'detached', timeout: 240000 });
};
const click = (sel) => page.evaluate((s) => { document.querySelector(s)?.click(); }, sel);
await page.goto('http://localhost:3000');
await settle();
await click('[data-rail-item="dashboard"]');
await settle();
await sleep(2000);
await click(`[data-tower-project="${FLIGHT_ID}"]`);
await settle();
await click('[data-panel-tab="overview"]');
await sleep(1500);
await click('[data-takeoff]');
await settle();
await sleep(20000);
await browser.close();
