// One-off driver: prove the demo project PRJ-CLIE-01 end to end.
// Select it -> both Test flight and Take off enabled -> Test flight shows the server's
// verdict -> Take off flies the whole journey (client boarding included) -> Delivered
// is recorded automatically in Postgres.
import { chromium } from 'playwright';
import path from 'node:path';

const APP = 'http://localhost:3000';
const API = 'http://localhost:3001';
const SHOTS = '/home/finstein-emp/Documents/AERIS/company-airport/verification-shots';
const FLIGHT_ID = process.argv[2];
if (!FLIGHT_ID) throw new Error('usage: node demo-drive.mjs <flightId>');

const results = [];
const check = (label, ok, detail = '') => {
  results.push({ label, ok });
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${label}${detail ? ` — ${detail}` : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function settle(page, timeout = 240000) {
  try {
    await page.waitForSelector('[data-transitioning]', { timeout: 8000 });
  } catch {}
  await page.waitForSelector('[data-transitioning]', { state: 'detached', timeout });
}
const clickHook = async (page, sel) => {
  const found = await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return false;
    el.click();
    return true;
  }, sel);
  if (!found) throw new Error(`hook not found: ${sel}`);
};
const readHook = (page, sel, attr) =>
  page.evaluate(([s, a]) => document.querySelector(s)?.getAttribute(a) ?? null, [sel, attr]);
const shot = async (page, name, dwell = 9000) => {
  await sleep(dwell);
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
  console.log(`       shot: ${name}.png`);
};

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(240000);
try {
  await page.goto(APP);
  await settle(page);

  // Select the demo project through the tower's queue.
  await clickHook(page, '[data-rail-item="dashboard"]');
  await settle(page);
  await sleep(2000);
  await clickHook(page, `[data-tower-project="${FLIGHT_ID}"]`);
  await settle(page);
  await clickHook(page, '[data-panel-tab="overview"]');
  await sleep(2000);

  const status = await readHook(page, `[data-project-panel="${FLIGHT_ID}"]`, 'data-flight-status');
  const pct = await readHook(page, `[data-project-panel="${FLIGHT_ID}"]`, 'data-progress-pct');
  check('the demo project is selected at 100%', pct === '100', `status=${status} pct=${pct}`);

  const testDisabled = await page.evaluate(
    () => document.querySelector('[data-test-flight]')?.hasAttribute('disabled') ?? null,
  );
  const takeoffDisabled = await page.evaluate(
    () => document.querySelector('[data-takeoff]')?.hasAttribute('disabled') ?? null,
  );
  check('Test flight is enabled', testDisabled === false, `disabled=${testDisabled}`);
  check('Take off is enabled', takeoffDisabled === false, `disabled=${takeoffDisabled}`);
  await shot(page, 'demo-01-panel', 3000);

  // Test flight -> the server's validation verdict.
  // Click-and-poll WITH retry: a click on a button briefly disabled by `busy` is silently
  // dropped, which reads exactly like a broken verdict. Re-clicking an enabled button is
  // idempotent — it just asks the server again.
  let verdict = null;
  for (let attempt = 0; attempt < 6 && verdict === null; attempt += 1) {
    await clickHook(page, '[data-test-flight]');
    for (let i = 0; i < 10 && verdict === null; i += 1) {
      verdict = await readHook(page, '[data-test-flight-result]', 'data-test-flight-result');
      if (verdict === null) await sleep(500);
    }
  }
  check('Test flight returns the validation verdict', verdict === 'ready', `verdict=${verdict}`);
  const verdictText = await page.evaluate(
    () => document.querySelector('[data-test-flight-result]')?.textContent ?? '',
  );
  check(
    'the verdict never mentions delivery health',
    !/delivery health/i.test(verdictText),
    verdictText.slice(0, 80),
  );
  await shot(page, 'demo-02-test-verdict', 2000);

  // Take off -> the whole journey.
  await clickHook(page, '[data-takeoff]');
  await settle(page);
  const seen = new Set();
  const deadline = Date.now() + 420000;
  while (Date.now() < deadline) {
    const state = await readHook(page, '[data-departure-state]', 'data-departure-state');
    if (state) seen.add(state);
    if (state === 'atDestination' || state === 'delivered') break;
    if (seen.has('boarding') && !seen.has('onward')) await shot(page, 'demo-03-boarding', 0);
    await sleep(300);
  }
  console.log('       states seen:', [...seen].join(' -> '));
  check('flies to the client', seen.has('airborne'));
  check('the client receives and boards', seen.has('arrived') || seen.has('boarding'), [...seen].join(','));
  check(
    'continues to the destination',
    seen.has('onward') || seen.has('finalApproach') || seen.has('atDestination') || seen.has('delivered'),
    [...seen].join(','),
  );
  check('journey completes', seen.has('atDestination') || seen.has('delivered'), [...seen].join(','));
  await shot(page, 'demo-04-destination');

  // The automatic record.
  let row = null;
  const dbDeadline = Date.now() + 60000;
  while (Date.now() < dbDeadline) {
    const all = await fetch(`${API}/projects`).then((r) => r.json());
    row = all.find((p) => p.id === FLIGHT_ID);
    if (row?.status === 'Delivered') break;
    await sleep(2000);
  }
  check('Delivered recorded automatically', row?.status === 'Delivered', `status=${row?.status}`);
  check('delivery date stamped', Boolean(row?.actualDeliveryDate), String(row?.actualDeliveryDate));
  const toast = await readHook(page, '[data-delivery-toast]', 'data-delivery-toast');
  check('the recorder toast confirms it', toast === 'recorded', `toast=${toast}`);
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.ok).length;
console.log(failed === 0 ? '\nDEMO DRIVE PASSED.' : `\n${failed} CHECK(S) FAILED.`);
process.exit(failed === 0 ? 0 : 1);
