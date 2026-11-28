/**
 * Scroll smoothness check on an emulated phone with 4× CPU slowdown (mid-range Android).
 * Scrolls the page top → bottom with touch-like steps and reports frame times.
 * Usage: BASE_URL=http://localhost:3100 node scripts/scroll-perf.mjs [path-without-leading-slash]
 */
import { chromium, devices } from '@playwright/test';

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const path = '/' + (process.argv[2] || 'uz').replace(/^\/+/, '');

const browser = await chromium.launch({ channel: 'chrome', headless: !process.env.HEADED });
const ctx = await browser.newContext({ ...devices['Pixel 7'] });
await ctx.addInitScript(() => sessionStorage.setItem('uzex-curtain-seen', '1'));
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await page.goto(BASE + path, { waitUntil: 'load' });
await page.waitForTimeout(1500);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

const result = await page.evaluate(async () => {
  const frames = [];
  let last = performance.now();
  let running = true;
  const tick = (t) => {
    frames.push(t - last);
    last = t;
    if (running) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  const max = document.documentElement.scrollHeight - innerHeight;
  for (let y = 0; y < max; y += 40) {
    window.scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(r));
  }
  running = false;
  frames.sort((a, b) => a - b);
  const pct = (p) => frames[Math.floor(frames.length * p)];
  return {
    frames: frames.length,
    median: pct(0.5),
    p95: pct(0.95),
    jank: frames.filter((f) => f > 50).length,
  };
});
console.log(
  `${path}: ${result.frames} frames · median ${result.median.toFixed(1)} ms · p95 ${result.p95.toFixed(1)} ms · frames > 50 ms: ${result.jank}`,
);
await browser.close();
