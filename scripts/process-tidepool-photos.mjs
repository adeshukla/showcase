#!/usr/bin/env node
/**
 * Grades and crops Tidepool's photography so seven images from six different
 * photographers read as one shoot (docs/03-design-system.md §7).
 *
 *   node scripts/process-tidepool-photos.mjs
 *
 * Source files live in raw/tidepool/ (not committed); output goes to
 * public/img/tidepool/. The grade is deliberately mild: desaturate, warm the
 * midtones towards the theme's clay, lift nothing. Judge the set as a grid of
 * thumbnails, not one image at a time.
 */
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const OUT = 'public/img/tidepool';

/** id → [output name, width, height] */
const PLAN = [
  ['32419583', 'hero-valley', 1920, 1080],
  ['7125686', 'panel-origin', 1200, 800],
  ['28211567', 'panel-altitude', 1200, 800],
  ['37306877', 'panel-process', 1200, 800],
  ['4820734', 'panel-roast', 1200, 800],
  ['27860686', 'panel-cup', 1200, 800],
  ['4820680', 'beans-texture', 1400, 700],
];

/** A warm clay wash at low opacity, applied in soft-light. */
const wash = (w, h) =>
  Buffer.from(
    `<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="rgb(198,142,96)" fill-opacity="0.18"/></svg>`,
  );

await mkdir(OUT, { recursive: true });

for (const [id, name, w, h] of PLAN) {
  await sharp(`raw/tidepool/${id}.jpg`)
    .resize(w, h, { fit: 'cover', position: 'attention' })
    .modulate({ saturation: 0.78, brightness: 1.01 })
    .composite([{ input: wash(w, h), blend: 'soft-light' }])
    .webp({ quality: 82 })
    .toFile(`${OUT}/${name}.webp`);
  console.log(`${name}.webp  ${w}×${h}`);
}

console.log('\nDone. Confirm the credits entries, then rebuild.');
