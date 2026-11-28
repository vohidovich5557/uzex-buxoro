/**
 * Screenshots each home-page section after scrolling it into view (animations settled).
 * Usage: BASE_URL=http://localhost:3100 SHOTS_DIR=./shots node scripts/shoot-sections.mjs [width] [path]
 */
import { chromium } from '@playwright/test';
import fs from 'node:fs';

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const OUT = process.env.SHOTS_DIR || 'audit-shots';
const width = Number(process.argv[2] || 1280);
// Pass the path without a leading slash (Git Bash rewrites "/uz" into a Windows path)
const path = '/' + (process.argv[3] || 'uz').replace(/^\/+/, '');
const ids = [
  'stats',
  'about',
  'services',
  'process',
  'why',
  'office',
  'platforms-title',
  'faq',
  'cta-title',
  'request',
];
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 800 : 900 } });
await ctx.addInitScript(() => sessionStorage.setItem('uzex-curtain-seen', '1'));
const page = await ctx.newPage();
await page.goto(BASE + path, { waitUntil: 'load' });
for (const id of ids) {
  const found = await page.evaluate((i) => {
    const el = document.getElementById(i);
    if (!el) return false;
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80);
    return true;
  }, id);
  if (!found) continue;
  await page.waitForTimeout(1400);
  await page.screenshot({ path: `${OUT}/${width}${path.replace(/\//g, '_')}__${id}.png` });
}
// Footer
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await page.waitForTimeout(1200);
await page.screenshot({ path: `${OUT}/${width}${path.replace(/\//g, '_')}__footer.png` });
await browser.close();
console.log('done');
