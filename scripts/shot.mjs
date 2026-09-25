#!/usr/bin/env node
/**
 * Headless screenshots, for showing work rather than describing it.
 *
 *   node scripts/shot.mjs <baseURL> <out-dir> <route> <y>...
 *
 * The in-app browser pane stops painting when the window is behind another,
 * which makes its screenshots blank and its IntersectionObservers silent. This
 * is the honest way to look at a page.
 */
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const [base, outDir, route, ...ys] = process.argv.slice(2);
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);

// Walk the whole page once so every lazily mounted scene and every Reveal has
// been seen, then come back. Screenshotting a page that has never been
// scrolled photographs its armed, invisible state.
await page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 400) {
    window.scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }
});
await page.waitForTimeout(600);

const slug = route.replaceAll('/', '') || 'hub';
for (const y of ys) {
  await page.evaluate((to) => window.scrollTo(0, Number(to)), y);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${outDir}/${slug}-${y}.png` });
  process.stdout.write(`${outDir}/${slug}-${y}.png\n`);
}

await browser.close();
