// empty -> import -> remove -> empty, in a real browser with no backend.
//
// The removal half is the point: it deletes the browser's only copy, so it has to leave the
// app in the same state a first visit does — no flights, no crew, session-only clearances
// forgotten, and the import prompt back.

import { chromium } from 'playwright';
import path from 'node:path';

const APP = process.env.APP_URL ?? 'http://localhost:3000';
const WORKBOOK = path.resolve('public/data/aerodrome-data-template.xlsx');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const results = [];
const check = (label, ok, detail = '') => {
  results.push({ label, ok, detail });
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${label}${detail ? ` — ${detail}` : ''}`);
};
const log = (m) => console.log(`\n== ${m} ==`);

const click = (page, sel) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return false;
    el.click();
    return true;
  }, sel);

const poll = async (fn, timeout = 90_000) => {
  const started = Date.now();
  for (;;) {
    const value = await fn();
    if (value !== null && value !== undefined && value !== false) return value;
    if (Date.now() - started > timeout) return null;
    await sleep(1000);
  }
};

/** The filter chips carry live counts; "All projects 37" -> 37. */
const chipCounts = (page) =>
  page.$$eval('[data-portfolio-filter]', (nodes) =>
    nodes.map((node) => (node.textContent ?? '').replace(/\s+/g, ' ').trim()),
  );

const dataStatus = (page) => page.getAttribute('[data-data-status]', 'data-data-status');

const crewCount = (page) =>
  page.$$eval('[data-employee-row]', (nodes) => nodes.length);

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const backendCalls = [];
  page.on('request', (r) => {
    if (/:3001|:8000|\/api\//.test(r.url())) backendCalls.push(r.url());
  });
  page.on('pageerror', (e) => console.log(`  [pageerror] ${e.message}`));

  log('Empty on first run');
  await page.goto(APP, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-import-card]', { timeout: 120_000 });
  await sleep(8000);

  check('the app reports an empty dataset', (await dataStatus(page)) === 'empty');
  const emptyChips = await chipCounts(page);
  check(
    'every filter chip reads 0 — no flights',
    emptyChips.every((text) => /(^|\D)0$/.test(text)),
    emptyChips.join(' | '),
  );
  await click(page, '[data-rail-item="crew"]');
  await sleep(3000);
  check('the crew roster is empty', (await crewCount(page)) === 0, `${await crewCount(page)} rows`);
  check('no remove control while there is nothing to remove', !(await page.$('[data-remove-dataset]')));
  await click(page, '[data-rail-item="overview"]');

  log('Import');
  await click(page, '[data-import-card]');
  const input = await page.waitForSelector('[data-import-input]', { state: 'attached' });
  await input.setInputFiles(WORKBOOK);
  check(
    'import reported success',
    (await poll(() => page.getAttribute('[data-import-result]', 'data-import-result'))) === 'ok',
  );
  await click(page, '[aria-label="Close data panel"]');
  await sleep(6000);

  const loadedChips = await chipCounts(page);
  check('the fleet arrives', loadedChips[0]?.endsWith('37'), loadedChips.join(' | '));
  await click(page, '[data-rail-item="crew"]');
  await sleep(4000);
  check('the crew arrives', (await crewCount(page)) === 28, `${await crewCount(page)} rows`);
  check('the status is ready', (await dataStatus(page)) === 'ready');
  await click(page, '[data-rail-item="overview"]');
  await sleep(2000);
  check('the remove control appears', Boolean(await page.$('[data-remove-dataset]')));

  log('Remove');
  await click(page, '[data-remove-dataset]');
  await sleep(800);
  check('removal asks first', Boolean(await page.$('[data-remove-dataset-confirm]')));
  await click(page, '[data-remove-dataset-cancel]');
  await sleep(600);
  check('cancelling leaves the data alone', !(await page.$('[data-remove-dataset-confirm]')));
  const stillThere = await chipCounts(page);
  check('and the fleet is untouched', stillThere[0]?.endsWith('37'), stillThere[0]);

  await click(page, '[data-remove-dataset]');
  await sleep(600);
  await click(page, '[data-remove-dataset-confirm]');

  check(
    'the status returns to empty',
    (await poll(async () => ((await dataStatus(page)) === 'empty' ? true : null))) === true,
  );
  const clearedChips = await chipCounts(page);
  check(
    'every filter chip is back to 0',
    clearedChips.every((text) => /(^|\D)0$/.test(text)),
    clearedChips.join(' | '),
  );
  await click(page, '[data-rail-item="crew"]');
  await sleep(3000);
  check('the crew roster is empty again', (await crewCount(page)) === 0, `${await crewCount(page)} rows`);

  log('And it stays removed across a reload');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-import-card]', { timeout: 120_000 });
  await sleep(8000);
  check('IndexedDB was cleared too', (await dataStatus(page)) === 'empty');
  check('no request reached a backend', backendCalls.length === 0, backendCalls.slice(0, 3).join(', '));

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length > 0) process.exit(1);
}

await main();
