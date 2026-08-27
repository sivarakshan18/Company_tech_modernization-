// Reopen a DELIVERED project in step 9 and screenshot the destination arrival pose.
import { chromium } from 'playwright';
const FLIGHT_ID = process.argv[2];
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(240000);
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
const state = await page.evaluate(() =>
  document.querySelector('[data-departure-state]')?.getAttribute('data-departure-state'));
console.log('departure-state:', state);
await sleep(30000); // long dwell before trusting the frame
await page.screenshot({ path: 'verification-shots/demo-05-destination-reopen.png' });
console.log('shot: demo-05-destination-reopen.png');
await browser.close();
