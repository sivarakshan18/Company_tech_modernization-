// Prove the two action branches: Test flight -> the validation stand; Take off -> the
// delivery journey. Abandons the flight early so the project stays undelivered.
import { chromium } from 'playwright';
const FLIGHT_ID = process.argv[2];
const results = [];
const check = (label, ok, detail = '') => {
  results.push(ok);
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${label}${detail ? ` — ${detail}` : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(240000);
const settle = async () => {
  try { await page.waitForSelector('[data-transitioning]', { timeout: 8000 }); } catch {}
  await page.waitForSelector('[data-transitioning]', { state: 'detached', timeout: 240000 });
};
const click = (sel) => page.evaluate((s) => { document.querySelector(s)?.click(); }, sel);
const read = (sel, attr) =>
  page.evaluate(([s, a]) => document.querySelector(s)?.getAttribute(a) ?? null, [sel, attr]);
try {
  await page.goto('http://localhost:3000');
  await settle();
  await click('[data-rail-item="dashboard"]');
  await settle();
  await sleep(2000);
  await click(`[data-tower-project="${FLIGHT_ID}"]`);
  await settle();
  await click('[data-panel-tab="overview"]');
  await sleep(2000);

  const testDisabled = await page.evaluate(
    () => document.querySelector('[data-test-flight]')?.hasAttribute('disabled') ?? null);
  const takeoffDisabled = await page.evaluate(
    () => document.querySelector('[data-takeoff]')?.hasAttribute('disabled') ?? null);
  check('Test flight enabled at 100%', testDisabled === false, `disabled=${testDisabled}`);
  check('Take off enabled at 100%', takeoffDisabled === false, `disabled=${takeoffDisabled}`);

  // BRANCH 1: Test flight -> the validation stand.
  await click('[data-test-flight]');
  await settle();
  await sleep(2000);
  let verdict = null;
  for (let i = 0; i < 30 && verdict === null; i += 1) {
    verdict = await read('[data-test-flight-result]', 'data-test-flight-result');
    if (verdict === null) await sleep(500);
  }
  check('validation verdict shown', verdict === 'ready', `verdict=${verdict}`);
  const banner = await read('[data-clearance-banner]', 'data-clearance-banner');
  check('aircraft is at the validation stand (clearance banner present)', banner !== null, `banner=${banner}`);
  await sleep(20000);
  await page.screenshot({ path: 'verification-shots/demo-06-validation-stand.png' });
  console.log('       shot: demo-06-validation-stand.png');

  // BRANCH 2: Take off from the validation stand -> the journey begins.
  await click('[data-takeoff]');
  await settle();
  const seen = new Set();
  const deadline = Date.now() + 180000;
  while (Date.now() < deadline) {
    const s = await read('[data-departure-state]', 'data-departure-state');
    if (s) seen.add(s);
    if (seen.has('airborne')) break;
    await sleep(300);
  }
  check('the journey begins (taxi/airborne seen)', seen.has('taxiing') || seen.has('airborne'), [...seen].join(','));
  await page.screenshot({ path: 'verification-shots/demo-07-departure.png' });
  console.log('       shot: demo-07-departure.png');

  // Abandon so the demo project stays undelivered for the user.
  await click('[data-rail-item="fleet"]');
  await settle();
  let parked = null;
  for (let i = 0; i < 40; i += 1) {
    parked = await read('[data-departure-state]', 'data-departure-state');
    if (parked === 'parked') break;
    await sleep(500);
  }
  check('abandoning re-parks the aircraft, nothing recorded', parked === 'parked', `state=${parked}`);
} finally {
  await browser.close();
}
console.log(results.every(Boolean) ? '\nBRANCH CHECK PASSED.' : '\nBRANCH CHECK FAILED.');
process.exit(results.every(Boolean) ? 0 : 1);
