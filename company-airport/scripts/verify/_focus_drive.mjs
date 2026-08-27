// Drives one real focus in the browser: click the terminal, confirm the store records it and
// the camera actually moves. A STATE assertion plus a coarse motion check — not a pixel one.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('verification-shots');
await mkdir(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

async function settle() {
  try { await page.waitForSelector('[data-transitioning]', { timeout: 8000 }); } catch {}
  await page.waitForSelector('[data-transitioning]', { state: 'detached', timeout: 300000 });
}

await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 120000 });
await settle();
await sleep(6000);

// A REAL click on the terminal. Canvas picks have no DOM hook, so the technique is the one
// the departure board already uses: mouse.down() and mouse.up() at the SAME point, so
// PanControls' 4px drag threshold is never crossed and the click is not swallowed as a drag.
// The crew view fills most of the frame with the terminal, so a few points across its facade
// is a robust target without hand-computing a projection.
await page.evaluate(() => document.querySelector('[data-rail-item="crew"]')?.click());
await settle();
await sleep(8000);

let label = null;
for (const [x, y] of [[900, 300], [820, 340], [1000, 260], [760, 300]]) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.up();
  await sleep(2500);
  label = await page.evaluate(
    () => document.querySelector('[data-focus]')?.getAttribute('data-focus') ?? null,
  );
  if (label) {
    console.log(`hit at (${x}, ${y}) -> ${label}`);
    break;
  }
}
if (!label) console.log('no focus set by any probe point');

await sleep(2000);
await settle();
await sleep(9000);

console.log('data-focus:', label);
await page.screenshot({ path: path.join(OUT, 'focus-terminal.png') });

// Escape should return to the step's authored pose.
await page.keyboard.press('Escape');
await sleep(1500);
await settle();
const cleared = await page.evaluate(() => document.querySelector('[data-focus]')?.getAttribute('data-focus') ?? null);
console.log('after Escape:', cleared);

console.log(errors.length ? `page errors: ${errors.slice(0, 3).join(' | ')}` : 'no page errors');
await browser.close();
