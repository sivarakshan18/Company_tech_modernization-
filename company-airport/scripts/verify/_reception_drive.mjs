// Clicks the client reception in the establishing shot, confirms the store records the focus,
// and captures the framed building. Same technique as _focus_drive.mjs: mouse.down()/up() at
// the SAME point so PanControls' drag threshold is never crossed.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('verification-shots');
await mkdir(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = ['sunrise', 'day', 'sunset', 'night'];
const theme = THEMES.includes(process.argv[2]) ? process.argv[2] : 'night';
const tier = process.argv[3] || '';

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

async function settle() {
  try { await page.waitForSelector('[data-transitioning]', { timeout: 8000 }); } catch {}
  await page.waitForSelector('[data-transitioning]', { state: 'detached', timeout: 300000 });
}

await page.goto(`http://localhost:3000${tier ? `?tier=${tier}` : ''}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await settle();
await sleep(6000);

if (theme !== 'night') {
  // The store is not exposed on window; drive the real control, which is the honest test
  // anyway. One click per theme now that the switch is a four-way selector rather than a
  // toggle — `data-theme-toggle` went with it.
  await page.evaluate((name) => document.querySelector(`[data-theme-option="${name}"]`)?.click(), theme);
  await sleep(12000);
  await page.screenshot({ path: path.join(OUT, `reception-overview-${theme}.png`) });
}

// Projected centre at OVERVIEW_POSE: ndc (-0.725, -0.29) -> px (198, 580).
let label = null;
for (const [x, y] of [[205, 575], [190, 590], [225, 560], [180, 565], [240, 600]]) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.up();
  await sleep(2500);
  label = await page.evaluate(() => document.querySelector('[data-focus]')?.getAttribute('data-focus') ?? null);
  if (label && label.startsWith('clientReception')) break;
}
console.log('focus label:', label);
await settle();
await sleep(20000);
await page.screenshot({ path: path.join(OUT, `reception-focus-${theme}${tier ? `-${tier}` : ''}.png`) });
console.log('shot written');
if (errors.length) console.log('page errors:', errors.slice(0, 4).join(' | '));
else console.log('no page errors');
await browser.close();
