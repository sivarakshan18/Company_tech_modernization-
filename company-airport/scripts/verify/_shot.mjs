// One-shot screenshot helper: open the app, wait for the opening cinematic to settle, and
// capture. Encodes the documented headless rules (deviceScaleFactor 1, settle on
// [data-transitioning] appearing then disappearing, long timeouts at ~1 fps).
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const [, , name = 'shot', railItem = '', dwellRaw = '9000'] = process.argv;
const OUT = path.resolve('verification-shots');
await mkdir(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 120000 });
try { await page.waitForSelector('[data-transitioning]', { timeout: 8000 }); } catch {}
await page.waitForSelector('[data-transitioning]', { state: 'detached', timeout: 300000 });

if (railItem) {
  await page.evaluate((sel) => document.querySelector(sel)?.click(), `[data-rail-item="${railItem}"]`);
  try { await page.waitForSelector('[data-transitioning]', { timeout: 8000 }); } catch {}
  await page.waitForSelector('[data-transitioning]', { state: 'detached', timeout: 300000 });
}

await sleep(Number(dwellRaw));
await page.screenshot({ path: path.join(OUT, `${name}.png`) });
console.log(`shot: ${name}.png`);
if (errors.length) console.log('page errors:', errors.slice(0, 4).join(' | '));
else console.log('no page errors');
await browser.close();
