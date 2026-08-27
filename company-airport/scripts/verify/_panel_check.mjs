import { chromium } from 'playwright';
import path from 'node:path';
const OUT = path.resolve('verification-shots');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ args: ['--no-sandbox'] });
const page = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
async function settle() {
  try { await page.waitForSelector('[data-transitioning]', { timeout: 8000 }); } catch {}
  await page.waitForSelector('[data-transitioning]', { state: 'detached', timeout: 300000 });
}
await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 120000 });
await settle();
// Open the tower, pick a project from the clearance queue, land on its panel.
await page.evaluate(() => document.querySelector('[data-rail-item="dashboard"]')?.click());
await settle();
await sleep(2500);
const id = await page.evaluate(() => document.querySelector('[data-tower-project]')?.getAttribute('data-tower-project'));
await page.evaluate((s) => document.querySelector(s)?.click(), `[data-tower-project="${id}"]`);
await settle();
await sleep(9000);
console.log('panel:', await page.evaluate(() => document.querySelector('[data-project-panel]')?.getAttribute('data-project-panel') ?? 'none'));
await page.screenshot({ path: path.join(OUT, 'panel-check.png') });
console.log(errs.length ? `errors: ${errs.slice(0,2).join(' | ')}` : 'no page errors');
await b.close();
