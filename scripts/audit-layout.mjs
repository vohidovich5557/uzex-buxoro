/**
 * Layout audit: loads every page at 360 / 390 / 768 / 1024 / 1280 / 1920 px, scrolls through it,
 * and reports horizontal overflow, h1 count, missing alt texts and console errors.
 * Usage: BASE_URL=http://localhost:3100 node scripts/audit-layout.mjs [--shots]
 */
import { chromium } from '@playwright/test';
import fs from 'node:fs';

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const SHOTS = process.argv.includes('--shots');
const OUT = process.env.SHOTS_DIR || 'audit-shots';
const widths = [360, 390, 768, 1024, 1280, 1920];
const pages = [
  '/uz',
  '/ru',
  '/uz/xizmatlar',
  '/uz/xizmatlar/avtoraqam',
  '/ru/uslugi/gosudarstvennye-auktsiony',
  '/uz/biz-haqimizda',
  '/uz/aloqa',
  '/ru/kontakty',
];

if (SHOTS) fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
let problems = 0;

for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 768 ? 800 : 900 } });
  await ctx.addInitScript(() => sessionStorage.setItem('uzex-curtain-seen', '1'));
  for (const path of pages) {
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE + path, { waitUntil: 'load' });
    // Scroll through to trigger in-view animations / lazy content
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 600) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(40);
    }
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => {
      const doc = document.documentElement;
      const overflow = doc.scrollWidth - doc.clientWidth;
      const wide = [];
      if (overflow > 0) {
        for (const el of document.querySelectorAll('body *')) {
          const b = el.getBoundingClientRect();
          if (
            b.right > doc.clientWidth + 1 &&
            b.width > 0 &&
            getComputedStyle(el).position !== 'fixed'
          ) {
            wide.push(
              `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} → ${Math.round(b.right)}`,
            );
            if (wide.length > 4) break;
          }
        }
      }
      return {
        overflow,
        wide,
        h1: document.querySelectorAll('h1').length,
        noAlt: [...document.querySelectorAll('img:not([alt])')].length,
      };
    });
    const bad = r.overflow > 0 || r.h1 !== 1 || r.noAlt > 0 || errors.length;
    if (bad) {
      problems++;
      console.log(`✖ ${w}px ${path}: overflow=${r.overflow} h1=${r.h1} noAlt=${r.noAlt}`);
      r.wide.forEach((x) => console.log('    wide:', x));
      errors.slice(0, 3).forEach((e) => console.log('    console:', e.slice(0, 200)));
    }
    if (SHOTS && (w === 390 || w === 1440 || w === 1280)) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/${w}${path.replace(/\//g, '_')}.png` });
    }
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log(
  problems
    ? `\n${problems} page/width combination(s) with problems`
    : '\n✔ all pages OK at all widths',
);
process.exit(problems ? 1 : 0);
