// The departure board must scroll on its own, from the moment it is on screen, and must keep
// scrolling after a project has been selected — the pauses that used to latch are gone.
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
await sleep(5000);

// Phase 1 — untouched. Nothing but time passing.
for (let i = 0; i < 3; i++) {
  await page.screenshot({ path: `${OUT}-idle-${i}.png` });
  await sleep(8000);
}

// Phase 2 — select a row, then leave it alone again.
await page.mouse.move(400, 400);
await page.mouse.down(); await page.mouse.up();
// POLL, never a single read: the selection goes through the store and the panel appears on a
// later commit — the documented race that reports a stale DOM straight after a write.
const selected = await page
  .waitForFunction(() => document.querySelector('[data-board-project-panel]')?.getAttribute('data-project-panel') ?? null,
    null, { timeout: 20000, polling: 250 })
  .then((handle) => handle.jsonValue())
  .catch(() => null);
console.log('a row click still selects a project:', Boolean(selected), selected ?? '');
// Move the pointer well off the board so nothing is hovered either.
await page.mouse.move(700, 850);
await sleep(3000);
for (let i = 0; i < 3; i++) {
  await page.screenshot({ path: `${OUT}-after-${i}.png` });
  await sleep(8000);
}
console.log('panel still open at the end:', await page.evaluate(() =>
  Boolean(document.querySelector('[data-board-project-panel]'))));
console.log('errors:', errors.slice(0, 3));
await browser.close();
