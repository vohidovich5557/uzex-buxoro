/** CPU profile of a phone scroll (4× slowdown): top functions by self time. */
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
await cdp.send('Profiler.enable');
await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
await cdp.send('Profiler.start');
await page.evaluate(async () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  for (let y = 0; y < max; y += 40) {
    window.scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(r));
  }
});
const { profile } = await cdp.send('Profiler.stop');
const byId = new Map(profile.nodes.map((n) => [n.id, n]));
const self = new Map();
const dt = profile.timeDeltas;
profile.samples.forEach((id, i) => {
  const n = byId.get(id);
  const f = n.callFrame;
  const key = `${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.lineNumber}`;
  self.set(key, (self.get(key) || 0) + (dt[i] || 0));
});
const total = [...self.values()].reduce((a, b) => a + b, 0);
[...self.entries()]
  .sort((a, b) => b[1] - a[1])
  .slice(0, 22)
  .forEach(([k, v]) =>
    console.log(((v / total) * 100).toFixed(1).padStart(5) + '%', k.slice(0, 110)),
  );
await browser.close();
