// Drive the app to the Control Tower and screenshot the rebuilt dashboard.
// deviceScaleFactor MUST stay 1 — see the CLAUDE.md lagSmoothing gotcha.
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/tower';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));

await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 180000 });

// Wait for the opening cinematic to start, then to finish.
await page.waitForSelector('[data-transitioning]', { timeout: 180000 }).catch(() => {});
await page.waitForFunction(() => !document.querySelector('[data-transitioning]'), null, { timeout: 300000 });
console.log('settled');

await page.evaluate(() => document.querySelector('[data-rail-item="dashboard"]')?.click());
await page.waitForFunction(() => !document.querySelector('[data-transitioning]'), null, { timeout: 300000 });
await sleep(6000);

const stats = await page.evaluate(() =>
  Object.fromEntries([...document.querySelectorAll('[data-tower-stat]')].map((el) => [
    el.getAttribute('data-tower-stat'), el.getAttribute('data-tower-stat-value')])));
console.log('stats:', JSON.stringify(stats));
const lifecycleSum = Object.entries(stats).filter(([k]) => k.startsWith('lifecycle-'))
  .reduce((n, [, v]) => n + Number(v), 0);
console.log('lifecycle sum:', lifecycleSum, 'projects:', stats.projects);
console.log('tower-project rows:', await page.evaluate(() => document.querySelectorAll('[data-tower-project]').length));
console.log('any "skill" text on screen:', await page.evaluate(() => /skill/i.test(document.body.innerText)));

await page.screenshot({ path: `${OUT}-attention.png` });
await page.screenshot({ path: `${OUT}-attention-full.png`, fullPage: true });

for (const tab of ['delivery', 'capability']) {
  await page.evaluate((t) => document.querySelector(`[data-tower-tab="${t}"]`)?.click(), tab);
  await sleep(2500);
  await page.screenshot({ path: `${OUT}-${tab}.png` });
}

console.log('errors:', errors.slice(0, 3));
await browser.close();
