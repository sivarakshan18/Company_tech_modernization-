// Grab frames from a local video at given timestamps, by driving it in a browser
// (no ffmpeg needed). Usage: node video-frames.mjs <videoPath> <outDir> <t1,t2,t3...>
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';

const [, , videoPath, outDir, timesArg] = process.argv;
mkdirSync(outDir, { recursive: true });
const times = timesArg.split(',').map(Number);

const browser = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
await page.goto('file://' + resolve(videoPath));

const video = page.locator('video');
await video.waitFor();
await page.waitForFunction(() => { const v = document.querySelector('video'); return v && v.readyState >= 2; }, null, { timeout: 30000 });
const duration = await page.evaluate(() => document.querySelector('video').duration);
console.log('duration:', duration);

for (const t of times) {
  const target = Math.min(t, duration - 0.05);
  await page.evaluate((tt) => new Promise((res) => {
    const v = document.querySelector('video');
    v.pause();
    const onSeek = () => { v.removeEventListener('seeked', onSeek); res(); };
    v.addEventListener('seeked', onSeek);
    v.currentTime = tt;
  }), target);
  await page.waitForTimeout(300);
  const out = join(outDir, `frame-${String(t).padStart(5, '0')}s.png`);
  await video.screenshot({ path: out });
  console.log('wrote', out);
}
await browser.close();
