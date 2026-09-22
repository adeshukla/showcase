#!/usr/bin/env node
/**
 * Generates a PLACEHOLDER image sequence for /aether — a stylised, logo-free
 * sneaker silhouette turning on a turntable — so the canvas-scrub engine can be
 * built, measured and tested before real product frames exist.
 *
 *   node scripts/generate-aether-placeholder.mjs
 *
 * Writes (the same paths real frames will use, so swapping them in is a file
 * copy, not a code change — see docs/11-asset-sourcing.md §2):
 *   public/sequences/aether/desktop/frame-0001.webp … frame-0090.webp  (1600×900)
 *   public/sequences/aether/mobile/frame-0001.webp  … frame-0090.webp  (800×450)
 *   public/img/aether/poster.webp                                      (frame 30)
 *
 * The "rotation" is a scaleX turn with shifting light — honest about being a
 * cut-out, not a render. It exists to prove the pipeline, not to sell a shoe.
 */
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const FRAMES = 90;
const W = 1600;
const H = 900;
const CX = 800;

const UPPER =
  'M330 560 C318 480 352 402 424 372 L520 352 C562 346 602 362 640 382 C700 412 762 402 822 390 C952 368 1082 420 1182 470 C1252 505 1277 540 1262 566 Z';
const SOLE =
  'M308 560 L1272 560 C1288 586 1272 612 1230 616 L360 616 C320 613 298 590 308 560 Z';
const LACES = [
  'M700 405 L742 372',
  'M752 398 L794 366',
  'M804 392 L846 362',
  'M856 390 L898 362',
];

function frameSvg(i) {
  const theta = (i / FRAMES) * Math.PI * 2;
  const c = Math.cos(theta);
  const sx = Math.sign(c || 1) * Math.max(Math.abs(c), 0.06);
  const facing = c >= 0;
  // Specular band slides across the upper as it turns.
  const shine = (0.5 + 0.45 * Math.sin(theta)).toFixed(3);
  const shadowRx = (140 + 440 * Math.abs(c)).toFixed(0);
  const upperA = facing ? '#e4e8ed' : '#b8bec7';
  const upperB = facing ? '#9aa3ae' : '#7d8590';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="45%" r="70%">
      <stop offset="0" stop-color="#1c2330"/>
      <stop offset="1" stop-color="#07090c"/>
    </radialGradient>
    <linearGradient id="up" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${upperB}"/>
      <stop offset="${shine}" stop-color="${upperA}"/>
      <stop offset="1" stop-color="${upperB}"/>
    </linearGradient>
    <radialGradient id="sh" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#000" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <ellipse cx="${CX}" cy="640" rx="${shadowRx}" ry="34" fill="url(#sh)"/>
  <g transform="translate(${CX} 0) scale(${sx.toFixed(4)} 1) translate(${-CX} 0)">
    <path d="${UPPER}" fill="url(#up)"/>
    <path d="${SOLE}" fill="#f2f4f3"/>
    <path d="M360 588 L1222 588" stroke="#4fd99a" stroke-width="6" stroke-linecap="round"/>
    ${LACES.map((d) => `<path d="${d}" stroke="#2a2f36" stroke-width="7" stroke-linecap="round"/>`).join('')}
    <path d="M430 380 C470 470 480 520 470 556" stroke="#4fd99a" stroke-width="3" fill="none" opacity="0.7"/>
  </g>
  <text x="${W - 40}" y="${H - 36}" text-anchor="end" font-family="monospace" font-size="20" fill="#4a5361">PLACEHOLDER FRAME ${String(i + 1).padStart(2, '0')} / ${FRAMES}</text>
</svg>`;
}

const sets = [
  { dir: 'public/sequences/aether/desktop', width: W, quality: 80 },
  { dir: 'public/sequences/aether/mobile', width: 800, quality: 78 },
];

for (const set of sets) await mkdir(set.dir, { recursive: true });
await mkdir('public/img/aether', { recursive: true });

for (let i = 0; i < FRAMES; i++) {
  const svg = Buffer.from(frameSvg(i));
  const name = `frame-${String(i + 1).padStart(4, '0')}.webp`;
  for (const set of sets) {
    await sharp(svg).resize({ width: set.width }).webp({ quality: set.quality }).toFile(`${set.dir}/${name}`);
  }
  if (i === 29) {
    await sharp(svg).webp({ quality: 85 }).toFile('public/img/aether/poster.webp');
  }
}

console.log(`✓ ${FRAMES} placeholder frames × 2 sets, plus poster.`);
console.log('  Measure: pnpm frames --measure public/sequences/aether/desktop');
