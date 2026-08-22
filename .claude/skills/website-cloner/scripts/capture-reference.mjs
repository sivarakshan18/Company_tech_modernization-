// Captures everything needed to ground a high-fidelity clone: a full-page
// screenshot, the live (post-JS) rendered HTML, and every image/font/stylesheet
// asset the page actually uses, downloaded locally with a URL->local-path manifest.
//
// Usage: node capture-reference.mjs <url> <outDir>
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { VIEWPORT, DEVICE_SCALE_FACTOR, NAV_TIMEOUT_MS, SETTLE_DELAY_MS } from './viewport.mjs';

const [, , url, outDir] = process.argv;
if (!url || !outDir) {
  console.error('Usage: node capture-reference.mjs <url> <outDir>');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
mkdirSync(join(outDir, 'assets'), { recursive: true });

function guessExtFromContentType(ct) {
  if (!ct) return '.bin';
  if (ct.includes('css')) return '.css';
  if (ct.includes('woff2')) return '.woff2';
  if (ct.includes('woff')) return '.woff';
  if (ct.includes('svg')) return '.svg';
  if (ct.includes('png')) return '.png';
  if (ct.includes('jpeg')) return '.jpg';
  if (ct.includes('gif')) return '.gif';
  if (ct.includes('webp')) return '.webp';
  if (ct.includes('x-icon') || ct.includes('vnd.microsoft.icon')) return '.ico';
  return '.bin';
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: DEVICE_SCALE_FACTOR });
const page = await context.newPage();

await page.goto(url, { waitUntil: 'networkidle', timeout: NAV_TIMEOUT_MS });
await page.waitForTimeout(SETTLE_DELAY_MS);

await page.screenshot({ path: join(outDir, 'reference.png'), fullPage: true });

const html = await page.content();
writeFileSync(join(outDir, 'reference.html'), html);

const domUrls = await page.evaluate(() => {
  const urls = new Set();
  const abs = (u) => {
    try {
      return new URL(u, document.baseURI).href;
    } catch {
      return null;
    }
  };
  document.querySelectorAll('img[src]').forEach((img) => {
    const u = abs(img.getAttribute('src'));
    if (u) urls.add(u);
  });
  document.querySelectorAll('img[srcset], source[srcset]').forEach((el) => {
    (el.getAttribute('srcset') || '').split(',').forEach((entry) => {
      const u = abs(entry.trim().split(/\s+/)[0]);
      if (u) urls.add(u);
    });
  });
  document.querySelectorAll('link[rel~="icon"]').forEach((el) => {
    const u = abs(el.getAttribute('href'));
    if (u) urls.add(u);
  });
  document.querySelectorAll('link[rel="stylesheet"]').forEach((el) => {
    const u = abs(el.getAttribute('href'));
    if (u) urls.add(u);
  });
  return Array.from(urls);
});

// Pull url(...) references out of every reachable stylesheet (same-origin
// cssRules + inline <style>) so background-images/@font-face sources get
// downloaded too. Cross-origin stylesheets can't be read this way, but their
// <link href> is already in domUrls and gets scanned as raw text below once
// downloaded.
const inlineCssText = await page.evaluate(() => {
  const texts = [];
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      for (const rule of Array.from(sheet.cssRules || [])) texts.push(rule.cssText);
    } catch {
      // cross-origin — inaccessible, skip
    }
  }
  return texts.join('\n');
});

function extractCssUrls(cssText, baseUrl) {
  const found = new Set();
  const pattern = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
  let m;
  while ((m = pattern.exec(cssText))) {
    const raw = m[2];
    if (raw.startsWith('data:') || raw.startsWith('blob:')) continue;
    try {
      found.add(new URL(raw, baseUrl).href);
    } catch {
      // malformed url(), skip
    }
  }
  return found;
}

const allUrls = new Set([...domUrls, ...extractCssUrls(inlineCssText, url)]);

const manifest = {}; // originalUrl -> local path relative to outDir
const cssDownloads = []; // { url, localPath } — re-scanned for nested url(...) after download
let counter = 0;

for (const assetUrl of allUrls) {
  if (assetUrl.startsWith('data:') || assetUrl.startsWith('blob:')) continue;
  try {
    const response = await context.request.get(assetUrl);
    if (!response.ok()) {
      console.warn(`skip (${response.status()}): ${assetUrl}`);
      continue;
    }
    const buffer = await response.body();
    const contentType = response.headers()['content-type'] || '';
    const urlPath = new URL(assetUrl).pathname;
    const ext = extname(urlPath) || guessExtFromContentType(contentType);
    const safeName = `asset-${counter++}${ext}`;
    const localPath = join('assets', safeName);
    writeFileSync(join(outDir, localPath), buffer);
    manifest[assetUrl] = localPath;
    if (ext === '.css') cssDownloads.push({ url: assetUrl, localPath, text: buffer.toString('utf-8') });
  } catch (err) {
    console.warn(`failed to download ${assetUrl}: ${err.message}`);
  }
}

// Second pass: fonts/images referenced *inside* downloaded external stylesheets
// (e.g. a Google Fonts CSS file's @font-face url()s) weren't visible to the DOM
// scan above — fetch those too.
for (const { url: cssUrl, text } of cssDownloads) {
  const nested = extractCssUrls(text, cssUrl);
  for (const assetUrl of nested) {
    if (manifest[assetUrl]) continue;
    try {
      const response = await context.request.get(assetUrl);
      if (!response.ok()) continue;
      const buffer = await response.body();
      const urlPath = new URL(assetUrl).pathname;
      const ext = extname(urlPath) || guessExtFromContentType(response.headers()['content-type']);
      const safeName = `asset-${counter++}${ext}`;
      const localPath = join('assets', safeName);
      writeFileSync(join(outDir, localPath), buffer);
      manifest[assetUrl] = localPath;
    } catch (err) {
      console.warn(`failed to download nested asset ${assetUrl}: ${err.message}`);
    }
  }
}

writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

await browser.close();
console.log(`Captured reference.png + reference.html + ${Object.keys(manifest).length} assets -> ${outDir}`);
console.log(`Manifest: ${join(outDir, 'manifest.json')}`);
