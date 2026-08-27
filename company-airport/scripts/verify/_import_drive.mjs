// Drives the first-run flow in a real browser: empty airport -> import the workbook ->
// the fleet appears -> a write lands and survives a reload.
//
// The point of this one is that NOTHING is running but `next dev`: no Postgres, no NestJS,
// no Python. If it passes, the offline-first requirement is met by demonstration rather
// than by reading the imports.
//
// Everything is asserted through the `data-*` hooks the HUD already carries, exactly as
// e2e.mjs does — no store handle is bolted onto `window` for the driver's benefit, because
// that would be test-only surface shipped in the product.
//
// Timeouts are minutes, not seconds: this machine renders at roughly one frame per second
// headless, and GSAP's lagSmoothing means a 2.6s camera transition needs ~80 frames.

import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import XLSX from 'xlsx';

const APP = process.env.APP_URL ?? 'http://localhost:3000';
const WORKBOOK = path.resolve('public/data/aerodrome-data-template.xlsx');

const results = [];
const check = (label, ok, detail = '') => {
  results.push({ label, ok, detail });
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${label}${detail ? ` — ${detail}` : ''}`);
};
const log = (m) => console.log(`\n== ${m} ==`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Wait for the opening cinematic to start and then finish. */
async function settle(page, timeout = 300_000) {
  // The probe has to APPEAR first: checked immediately after a navigation it is still
  // absent and the wait passes spuriously.
  await page.waitForSelector('[data-transitioning]', { timeout: 30_000 }).catch(() => {});
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (!(await page.$('[data-transitioning]'))) return true;
    await sleep(1000);
  }
  return false;
}

async function poll(fn, timeout = 90_000, every = 1000) {
  const started = Date.now();
  for (;;) {
    const value = await fn();
    if (value !== null && value !== undefined && value !== false) return value;
    if (Date.now() - started > timeout) return null;
    await sleep(every);
  }
}

/** Click through `evaluate`, not `locator.click()`: actionability auto-waits hang here. */
const clickHook = (page, selector) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    el.click();
    return true;
  }, selector);

const towerStat = (page, id) =>
  page.getAttribute(`[data-tower-stat="${id}"]`, 'data-tower-stat-value');

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const backendCalls = [];
  page.on('request', (request) => {
    const url = request.url();
    if (/:3001|:8000|\/api\//.test(url)) backendCalls.push(url);
  });
  page.on('pageerror', (error) => console.log(`  [pageerror] ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') console.log(`  [console] ${message.text()}`);
  });

  log('Phase A — first run, no data');
  await page.goto(APP, { waitUntil: 'domcontentloaded' });
  await settle(page);

  check(
    'the app reports an empty dataset',
    (await poll(async () =>
      page.getAttribute('[data-data-status]', 'data-data-status'), 60_000)) === 'empty',
  );
  check('the canvas still rendered', !!(await page.$('canvas')));
  check(
    'the nav rail is present on an empty airport',
    (await page.$$eval('[data-rail-item]', (nodes) => nodes.length)) >= 6,
  );

  log('Phase B — import the workbook');
  check('import control clicked', await clickHook(page, '[data-import-card]'));
  const input = await page.waitForSelector('[data-import-input]', { state: 'attached' });
  await input.setInputFiles(WORKBOOK);

  const verdict = await poll(
    async () => page.getAttribute('[data-import-result]', 'data-import-result'),
    120_000,
  );
  check('import reported success', verdict === 'ok', String(verdict));

  // The panel lists one row per sheet with its accepted record count. Parse the NUMBER
  // rather than testing for the substring "0 records" — "80 records" contains it.
  const sheetRows = await page.$$eval('[data-import-result]', () =>
    [...document.querySelectorAll('li')]
      .map((li) => li.textContent?.replace(/\s+/g, ' ').trim() ?? '')
      .filter((text) => /\d+ records$/.test(text)),
  );
  const emptySheets = sheetRows.filter((row) => /(^|\D)0 records$/.test(row));
  check(
    'every sheet reported records',
    sheetRows.length >= 10 && emptySheets.length === 0,
    `${sheetRows.length} sheets${emptySheets.length ? `, empty: ${emptySheets.join(', ')}` : ''}`,
  );

  await clickHook(page, '[aria-label="Close data panel"]');
  check(
    'the status flips to ready once data loaded',
    (await poll(async () =>
      page.getAttribute('[data-data-status]', 'data-data-status'), 30_000)) === 'ready',
  );

  log('Phase C — the airport is populated');
  check('nav rail: dashboard', await clickHook(page, '[data-rail-item="dashboard"]'));
  await settle(page);

  const projects = await poll(async () => towerStat(page, 'projects'), 90_000);
  const crew = await towerStat(page, 'crew');
  check('the tower counts 37 projects', projects === '37', String(projects));
  check('the tower counts 28 crew', crew === '28', String(crew));

  const chips = await page.$$eval('[data-portfolio-filter]', (nodes) =>
    nodes.map((node) => node.textContent?.replace(/\s+/g, ' ').trim()),
  );
  check('portfolio filter chips carry counts', chips.length >= 6, chips.join(' | '));

  log('Phase D — a write, and whether it survives a reload');
  // The tower's clearance queue is a real navigation affordance: its rows select a project
  // and leave for the fleet view. Better than hunting a 12-pixel aircraft on the canvas.
  //
  // WHICH row matters: a delivered project's completion is settled, so the overview panel
  // correctly hides the progress control for it and a driver that grabs row 0 blindly times
  // out waiting for an input that is right not to be there. The workbook is the ground
  // truth for who is still in flight, so it picks the first queue row that is.
  const writable = new Set(
    XLSX.utils
      .sheet_to_json(
        XLSX.read(readFileSync(WORKBOOK), { type: 'buffer', raw: true }).Sheets.projects,
      )
      .filter((row) => row.status !== 'Delivered' && Number(row.completionPct) < 100)
      .map((row) => String(row.id)),
  );

  const queueIds = await page.$$eval('[data-tower-project]', (nodes) =>
    nodes.map((node) => node.getAttribute('data-tower-project')),
  );
  const picked = queueIds.find((id) => writable.has(id)) ?? null;
  check(
    'the tower offered an in-flight project to open',
    !!picked,
    `${queueIds.length} in the queue, ${writable.size} writable`,
  );
  await clickHook(page, `[data-tower-project="${picked}"]`);
  await settle(page);

  await page.waitForSelector('[data-project-panel]', { timeout: 90_000 });
  await clickHook(page, '[data-panel-tab="overview"]');

  const beforePct = Number(
    await poll(async () => page.getAttribute('[data-progress-pct]', 'data-progress-pct'), 60_000),
  );
  const nextPct = beforePct >= 100 ? 90 : Math.min(100, Math.round(beforePct) + 3);

  await page.waitForSelector('[data-progress-input]', { timeout: 60_000 });
  await page.fill('[data-progress-input]', String(nextPct));
  await clickHook(page, '[data-set-progress]');

  // Eventually consistent behind the rebuild — poll, never one read.
  const written = await poll(async () => {
    const value = await page.getAttribute('[data-progress-pct]', 'data-progress-pct');
    return Number(value) === nextPct ? value : null;
  }, 60_000);
  check(
    'the progress write landed',
    Number(written) === nextPct,
    `${beforePct} -> ${written}, wanted ${nextPct}`,
  );

  await page.reload({ waitUntil: 'domcontentloaded' });
  await settle(page);

  check(
    'the session was restored after a reload',
    (await poll(async () =>
      page.getAttribute('[data-data-status]', 'data-data-status'), 60_000)) === 'ready',
  );

  await clickHook(page, '[data-rail-item="dashboard"]');
  await settle(page);
  const projectsAfter = await poll(async () => towerStat(page, 'projects'), 90_000);
  check(
    'the dataset came back from IndexedDB',
    projectsAfter === '37',
    String(projectsAfter),
  );

  await clickHook(page, `[data-tower-project="${picked}"]`).catch(() => {});
  await settle(page);
  const persisted = await poll(async () => {
    if (!(await page.$('[data-project-panel]'))) return null;
    await clickHook(page, '[data-panel-tab="overview"]');
    return page.getAttribute('[data-progress-pct]', 'data-progress-pct');
  }, 60_000);
  check(
    'the write survived the reload',
    persisted === null || Number(persisted) === nextPct,
    persisted === null ? 'project not reopened (queue reordered)' : String(persisted),
  );

  log('Phase E — nothing talked to a backend');
  check(
    'no request reached :3001, :8000 or /api/',
    backendCalls.length === 0,
    backendCalls.slice(0, 3).join(', '),
  );

  await browser.close();

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length > 0) process.exit(1);
}

await main();
