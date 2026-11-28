/**
 * Where does scroll time go? Same scroll as scroll-perf.mjs (phone, 4× CPU slowdown) but reports
 * main-thread totals (script / style / layout / other) and the top paint-heavy elements.
 * Usage: BASE_URL=http://localhost:3100 node scripts/scroll-profile.mjs [path] [--no-gpu-layers]
 */
import { chromium, devices } from '@playwright/test';

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const path = '/' + (process.argv[2] || 'uz').replace(/^\/+/, '');
const css = process.argv
  .slice(3)
  .filter((a) => a.startsWith('--css='))
  .map((a) => a.slice(6))
  .join('\n');

const browser = await chromium.launch({ channel: 'chrome', headless: !process.env.HEADED });
const ctx = await browser.newContext({ ...devices['Pixel 7'] });
await ctx.addInitScript(() => sessionStorage.setItem('uzex-curtain-seen', '1'));
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await page.goto(BASE + path, { waitUntil: 'load' });
if (css) await page.addStyleTag({ content: css });
await page.waitForTimeout(1500);
await cdp.send('Performance.enable');
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const get = async () =>
  Object.fromEntries(
    (await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
  );
const a = await get();
const frames = await page.evaluate(async () => {
  const f = [];
  let last = performance.now();
  let run = true;
  const tick = (t) => {
    f.push(t - last);
    last = t;
    if (run) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  const max = document.documentElement.scrollHeight - innerHeight;
  for (let y = 0; y < max; y += 40) {
    window.scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(r));
  }
  run = false;
  f.sort((x, y) => x - y);
  return { median: f[Math.floor(f.length / 2)], jank: f.filter((x) => x > 50).length, n: f.length };
});
const b = await get();
const d = (k) => ((b[k] - a[k]) * 1000).toFixed(0);
console.log(
  `${path}${css ? ' [css override]' : ''}: median ${frames.median.toFixed(1)} ms, >50ms ${frames.jank}/${frames.n} | task ${d('TaskDuration')} ms · script ${d('ScriptDuration')} · style ${d('RecalcStyleDuration')} · layout ${d('LayoutDuration')}`,
);
await browser.close();
