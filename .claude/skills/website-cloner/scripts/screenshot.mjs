// Full-page screenshot of an already-running local URL (the served clone), at the
// exact same viewport/DPR/settle-delay as capture-reference.mjs used for the
// reference — consistency between the two is what makes the QC agent's visual
// diff meaningful.
//
// Usage: node screenshot.mjs <url> <outPngPath>
import { chromium } from 'playwright';
import { VIEWPORT, DEVICE_SCALE_FACTOR, NAV_TIMEOUT_MS, SETTLE_DELAY_MS } from './viewport.mjs';

const [, , url, outPath] = process.argv;
if (!url || !outPath) {
  console.error('Usage: node screenshot.mjs <url> <outPngPath>');
  process.exit(1);
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: DEVICE_SCALE_FACTOR });
const page = await context.newPage();

const pageErrors = [];
page.on('pageerror', (err) => pageErrors.push(err.message));

await page.goto(url, { waitUntil: 'networkidle', timeout: NAV_TIMEOUT_MS });
await page.waitForTimeout(SETTLE_DELAY_MS);
await page.screenshot({ path: outPath, fullPage: true });

await browser.close();

if (pageErrors.length > 0) {
  console.warn(`Page errors while rendering the clone (fix these before trusting the QC score):`);
  pageErrors.forEach((e) => console.warn(`  - ${e}`));
}
console.log(`Screenshot saved -> ${outPath}`);
