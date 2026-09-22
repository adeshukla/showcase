#!/usr/bin/env node
/**
 * Renders Monolith's still images from the live 3D scene, so the poster, the
 * hero and the detail crops match the WebGL exactly (docs/experiences/
 * 02-monolith.md: "rendered from the same scene").
 *
 *   pnpm build && pnpm start      # in another terminal
 *   node scripts/render-monolith-stills.mjs
 *
 * Writes public/img/monolith/{hero-render,detail-chamfer,detail-dial,detail-base}.webp.
 * Plate picks them up automatically at build time — no code change.
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const BASE = process.env.PERF_BASE_URL ?? 'http://localhost:3000';
const OUT = 'public/img/monolith';

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({
  viewport: { width: 1600, height: 1200 },
  deviceScaleFactor: 2,
  reducedMotion: 'no-preference',
});

await page.goto(`${BASE}/monolith`);
// Hide the chrome that floats over the canvas.
await page.addStyleTag({ content: '.fixed, .progress-rail { display: none !important; }' });
await page.waitForTimeout(1200);
await page.mouse.move(800, 600);
for (let i = 0; i < 8; i++) {
  await page.mouse.wheel(0, 150);
  await page.waitForTimeout(80);
}
await page.waitForFunction(
  () => document.querySelector('[data-scene="monolith/turn"]')?.getAttribute('data-scene-state') === 'ready',
  null,
  { timeout: 20_000 },
);

const stageTop = await page.evaluate(
  () => document.querySelector('canvas').closest('[data-stage-active]').getBoundingClientRect().top + scrollY,
);
const range = await page.evaluate(() => window.innerHeight * 2.5);

/** Scroll to a progress between caption beats, so no caption is on screen. */
async function shoot(progress) {
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(stageTop + range * progress));
  await page.waitForTimeout(1600);
  return page.locator('canvas').screenshot({ type: 'png' });
}

await mkdir(OUT, { recursive: true });

const hero = await shoot(0.38);
await sharp(hero).resize(1600, 1200, { fit: 'cover' }).webp({ quality: 84 }).toFile(`${OUT}/hero-render.webp`);

// Detail crops from the same well-lit three-quarter view, at 2× device pixels.
// (A front-on angle faces away from the key light and renders nearly black.)
const detail = hero;
const meta = await sharp(detail).metadata();
const W = meta.width ?? 3200;
const H = meta.height ?? 2400;
const crop = async (name, left, top, size) => {
  // Square crops, clamped so the box never runs past the image edge.
  const side = Math.min(Math.round(W * size), W, H);
  const x = Math.min(Math.round(W * left), W - side);
  const y = Math.min(Math.round(H * top), H - side);
  return sharp(detail)
    .extract({ left: x, top: y, width: side, height: side })
    .resize(1200, 1200)
    .webp({ quality: 84 })
    .toFile(`${OUT}/${name}.webp`);
};

await crop('detail-chamfer', 0.58, 0.12, 0.2); // top-right edge
await crop('detail-dial', 0.3, 0.33, 0.24); // hand and marker
await crop('detail-base', 0.44, 0.7, 0.22); // lower edge

await browser.close();
console.log(`✓ Monolith stills written to ${OUT}. Add/confirm the credits entry, then rebuild.`);
