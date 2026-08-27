// Watch the take-off taxi phase: shots every few seconds plus the aircraft's own position
// per frame band, to see whether it follows the gate -> exit lane -> Alpha -> runway path.
import { chromium } from 'playwright';
const FLIGHT_ID = process.argv[2];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(240000);
const settle = async () => {
  try { await page.waitForSelector('[data-transitioning]', { timeout: 8000 }); } catch {}
  await page.waitForSelector('[data-transitioning]', { state: 'detached', timeout: 240000 });
};
const click = (sel) => page.evaluate((s) => { document.querySelector(s)?.click(); }, sel);
const read = (sel, attr) =>
  page.evaluate(([s, a]) => document.querySelector(s)?.getAttribute(a) ?? null, [sel, attr]);
await page.goto('http://localhost:3000');
await settle();
await click('[data-rail-item="dashboard"]');
await settle();
await sleep(2000);
await click(`[data-tower-project="${FLIGHT_ID}"]`);
await settle();
await click('[data-panel-tab="overview"]');
await sleep(1500);
console.log('pressing take off from step:', await page.evaluate(() => location.href));
await click('[data-takeoff]');
await settle();
for (let i = 0; i < 10; i += 1) {
  const state = await read('[data-departure-state]', 'data-departure-state');
  console.log(`t+${i * 4}s state=${state}`);
  await page.screenshot({ path: `verification-shots/taxi-${String(i).padStart(2, '0')}.png` });
  if (state === 'airborne' || state === 'landing' || state === 'arrived') break;
  await sleep(4000);
}
await browser.close();
