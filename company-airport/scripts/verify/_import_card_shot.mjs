// Screenshot the front page's import affordance, empty and then loaded.
import { chromium } from 'playwright';
import path from 'node:path';

const APP = 'http://localhost:3000';
const WORKBOOK = path.resolve('public/data/aerodrome-data-template.xlsx');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.goto(APP, { waitUntil: 'domcontentloaded' });
await page.waitForSelector('[data-import-card]', { timeout: 120000 });
await sleep(20000);
await page.screenshot({ path: 'verification-shots/import-card-empty.png' });

// The top-right corner on its own, at native resolution.
await page.screenshot({
  path: 'verification-shots/import-card-corner.png',
  clip: { x: 1040, y: 0, width: 400, height: 190 },
});

// Then load data and shoot again — the card must survive a populated airport.
await page.evaluate(() => document.querySelector('[data-import-card]').click());
const input = await page.waitForSelector('[data-import-input]', { state: 'attached' });
await input.setInputFiles(WORKBOOK);
await page.waitForSelector('[data-import-result="ok"]', { timeout: 120000 });
await page.evaluate(() => document.querySelector('[aria-label="Close data panel"]')?.click());
await sleep(25000);
await page.screenshot({ path: 'verification-shots/import-card-loaded.png' });
console.log('shots written');
await browser.close();
