#!/usr/bin/env node
/**
 * A preview of each page's *signature*, for the hub's index.
 *
 *   node scripts/hub-previews.mjs http://localhost:PORT
 *
 * Not the hero: every hero is a heading and a paragraph, and twelve previews
 * of twelve headings would tell a visitor nothing about what is behind them.
 * Each route names the element that is the reason the page exists, and the
 * shot is taken with that element filling the frame.
 *
 * These are screenshots of this repository's own pages, so they are generated
 * rather than sourced and they cannot go stale silently — re-run this after a
 * page changes.
 */
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const base = process.argv[2] ?? 'http://localhost:3000';
const OUT = 'public/img/hub';

/** route → the selector whose section is the page's argument. */
const SIGNATURE = {
  aether: '[data-scene]',
  monolith: '[data-scene]',
  verso: '#specimen-heading',
  tidepool: '.roast-stage',
  halcyon: '.wait-bar',
  table: '[data-panel], figure',
  keystone: 'input[type="range"]',
  cadence: 'figure',
  ledgerly: '.cash',
  offcut: '.stack__item',
  nocturne: '[data-rate]',
  meridian: '.trail-dark',
  wheelhouse: '.scrub',
  quoin: '.press',
  murmur: '[data-scene]',
  coldset: '[data-scene]',
  cairn: '[data-scene]',
};

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

for (const [slug, selector] of Object.entries(SIGNATURE)) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.goto(`${base}/${slug}`, { waitUntil: 'load', timeout: 45000 });
    await page.evaluate(() => document.fonts.ready);
    // Walk once so every lazily mounted scene has taken its place.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
    });
    await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return;
      const box = el.getBoundingClientRect();
      // A third of the way into the section: past its heading, inside the work.
      window.scrollTo(0, box.top + window.scrollY + Math.min(box.height * 0.35, 600));
    }, selector);
    await page.waitForTimeout(1400);

    const shot = await page.screenshot({ timeout: 45000 });
    await sharp(shot)
      .extract({ left: 0, top: 56, width: 1440, height: 810 })
      .resize(900, 506, { fit: 'cover' })
      .webp({ quality: 74 })
      .toFile(`${OUT}/${slug}.webp`);
    console.log(`✓ ${slug}`);
  } catch (error) {
    console.log(`✗ ${slug}: ${String(error).slice(0, 90)}`);
  }
  await page.close();
}

await browser.close();
