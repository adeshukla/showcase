#!/usr/bin/env node
/**
 * A contact sheet of one page, built from real viewport screenshots stitched
 * together — never `fullPage`.
 *
 *   node scripts/sweep.mjs <baseURL> <out-dir> <route> [width] [height]
 *
 * `page.screenshot({ fullPage: true })` resizes the viewport to the height of
 * the document. Every `animation-timeline: view()` on the page then has an
 * inactive timeline, so it renders at its *start* keyframe — which for this
 * site means every section heading is clipped away and the whole page appears
 * broken. It also resets every IntersectionObserver. An entire audit was spent
 * chasing that. This scrolls and shoots, the way a reader sees it.
 */
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const [base, outDir, route, width = '1440', height = '900'] = process.argv.slice(2);
await mkdir(outDir, { recursive: true });

const W = Number(width);
const H = Number(height);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.goto(`${base}${route}`, { waitUntil: 'load', timeout: 60000 });
await page.evaluate(() => document.fonts.ready);

// One pass to mount everything, then back to the top and shoot on the way down.
await page.evaluate(async () => {
  for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
    window.scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }
  window.scrollTo(0, 0);
});
await page.waitForTimeout(1000);

const total = await page.evaluate(() => document.documentElement.scrollHeight);
const shots = [];
for (let y = 0; y < total - H / 2 && shots.length < 14; y += H) {
  await page.evaluate((to) => window.scrollTo(0, to), y);
  await page.waitForTimeout(450);
  shots.push(await page.screenshot({ timeout: 45000 }));
}

const TILE = 460;
const tiles = await Promise.all(shots.map((s) => sharp(s).resize({ width: TILE }).toBuffer()));
const tileH = Math.round((H / W) * TILE);
const cols = Math.min(shots.length, 5);
const rows = Math.ceil(shots.length / cols);
const slug = route.replaceAll('/', '') || 'hub';
await sharp({ create: { width: TILE * cols, height: tileH * rows, channels: 3, background: '#222' } })
  .composite(tiles.map((input, i) => ({ input, left: (i % cols) * TILE, top: Math.floor(i / cols) * tileH })))
  .png({ compressionLevel: 9 })
  .toFile(`${outDir}/${slug}.png`);
console.log(`${outDir}/${slug}.png  ${shots.length} frames of ${total}px`);
await browser.close();
