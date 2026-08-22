// Screenshot the running Company Airport app across several storyboard steps, so
// the QC pass can compare each against the corresponding reference video frame.
// The 3D canvas needs a real (software) GL context, hence --no-sandbox + the
// SwiftShader-friendly flags; scenes also need a longer settle than a static page.
//
// Usage: node capture-app-states.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [, , baseUrl, outDir] = process.argv;
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=swiftshader', '--disable-gpu-sandbox'],
});
const context = await browser.newContext({ viewport: { width: 1600, height: 950 }, deviceScaleFactor: 1 });
const page = await context.newPage();

const pageErrors = [];
page.on('pageerror', (err) => pageErrors.push(err.message));
page.on('console', (msg) => {
  if (msg.type() === 'error') pageErrors.push(`console: ${msg.text()}`);
});

await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(6000);

async function shot(name) {
  await page.waitForTimeout(2500);
  const out = join(outDir, `${name}.png`);
  await page.screenshot({ path: out });
  console.log('wrote', out);
}

await shot('01-open');

// Walk the bottom toolbar's step buttons by their title attribute.
const steps = [
  ['Terminal · Crew Check-In', '02-checkin'],
  ['Tarmac · Gates & Fleet', '03-gates'],
];
for (const [title, name] of steps) {
  const button = page.locator(`button[title="${title}"]`).first();
  if ((await button.count()) > 0) {
    await button.click();
    await shot(name);
  } else {
    console.warn('missing toolbar button:', title);
  }
}

// Focus an aircraft to reach the project-scoped steps (they stay locked until
// something is selected).
const explore = page.locator('button:has-text("Explore")').first();
if ((await explore.count()) > 0) {
  await explore.click();
  await shot('04-selected');
} else {
  const mini = page.locator('[class*="cursor-pointer"]').first();
  if ((await mini.count()) > 0) {
    await mini.click();
    await shot('04-selected');
  }
}

for (const [title, name] of [
  ['Aircraft Breakdown · Tech Stack', '05-breakdown'],
  ['Departure Board', '06-board'],
  ['Control Tower · Analytics', '07-tower'],
]) {
  const button = page.locator(`button[title="${title}"]`).first();
  if ((await button.count()) > 0 && (await button.isEnabled())) {
    await button.click();
    await shot(name);
  }
}

await browser.close();
if (pageErrors.length > 0) {
  console.warn('PAGE ERRORS (fix before trusting the shots):');
  [...new Set(pageErrors)].forEach((e) => console.warn('  -', e));
} else {
  console.log('no page errors');
}
