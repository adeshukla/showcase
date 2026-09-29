#!/usr/bin/env node
/**
 * A showreel of this site, recorded from this site.
 *
 *   node scripts/hub-reel.mjs http://localhost:PORT
 *
 * Twelve clips, one per page, each recorded while the page's *signature* is
 * scrolled through at a steady rate — so the reel is the actual scenes
 * running, not a slideshow of screenshots. They are concatenated into one
 * file, because twelve requests that each have to be swapped into a `<video>`
 * is twelve chances to stall, and one thirty-second file can be sought.
 *
 * Output: `public/video/hub-reel.webm` and `.mp4`, plus a poster.
 *
 * Re-run it after changing a page or the hub quietly shows old work. The
 * credits entry says so too.
 */
import { chromium } from '@playwright/test';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdir, rm, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { basename, join } from 'node:path';
import ffmpeg from 'ffmpeg-static';

const base = process.argv[2] ?? 'http://localhost:3000';
const RAW = 'raw/hub-reel';
const OUT = 'public/video';
/** Seconds of each page. Twelve of these is the whole reel. */
const HOLD = 2.6;
/* Crop the fixed back-to-hub chip off the top of every take before scaling:
 * it is this site's chrome, and a showreel of the work should not be twelve
 * shots of its own navigation. */
const CROP = 'crop=1280:648:0:60,scale=1120:-2';
const W = 1280;
const H = 720;

/** route → the element whose section is that page's argument, and how far to
 *  travel through it while recording. */
const SHOTS = [
  ['aether', '[data-scene]', 1800],
  ['verso', '#specimen-heading', 1500],
  ['tidepool', '.roast-stage', 2600],
  ['halcyon', '.wait-bar', 900],
  ['monolith', '[data-scene]', 2000],
  ['table', '[data-panel], figure', 1400],
  ['keystone', 'input[type="range"]', 900],
  ['cadence', 'figure', 1100],
  ['ledgerly', '.cash', 2400],
  ['offcut', '.stack__item', 1800],
  ['nocturne', '[data-rate]', 1400],
  ['meridian', '.trail-dark', 3400],
  ['wheelhouse', '.scrub', 2200],
  ['quoin', '.press', 1200],
  // The three WebGL pages need a long travel: each one's argument is a
  // transition through the whole pin, not a single frame of it.
  ['murmur', '[data-scene]', 2600],
  ['sillage', '[data-scene]', 2400],
  ['cairn', '[data-scene]', 2400],
];

await rm(RAW, { recursive: true, force: true });
await mkdir(RAW, { recursive: true });
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const clips = [];

for (const [slug, selector, travel] of SHOTS) {
  const dir = join(RAW, slug);
  await mkdir(dir, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: W, height: H },
    recordVideo: { dir, size: { width: W, height: H } },
  });
  const page = await context.newPage();

  try {
    await page.goto(`${base}/${slug}`, { waitUntil: 'load', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    // Walk once so every lazily mounted scene has claimed its place, then
    // come back and start just above the section we are filming.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
    });
    await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      window.scrollTo(0, el ? el.getBoundingClientRect().top + window.scrollY - 120 : 0);
    }, selector);
    await page.waitForTimeout(1200);

    // The take: a steady scroll for HOLD seconds, driven frame by frame so the
    // speed does not depend on how fast the machine happens to be.
    await page.evaluate(
      async ({ distance, seconds }) => {
        const start = window.scrollY;
        const began = performance.now();
        await new Promise((resolve) => {
          const step = () => {
            const t = Math.min(1, (performance.now() - began) / (seconds * 1000));
            window.scrollTo(0, start + distance * t);
            if (t < 1) requestAnimationFrame(step);
            else resolve();
          };
          requestAnimationFrame(step);
        });
      },
      { distance: travel, seconds: HOLD },
    );
    await page.waitForTimeout(250);
  } catch (error) {
    console.log(`✗ ${slug}: ${String(error).slice(0, 80)}`);
  }

  await context.close(); // flushes the video
  const files = await readdir(dir);
  const raw = files.find((f) => f.endsWith('.webm'));
  if (!raw) {
    console.log(`✗ ${slug}: no video written`);
    continue;
  }
  clips.push({ slug, path: join(dir, raw) });
  console.log(`✓ recorded ${slug}`);
}

await browser.close();

/* Trim each clip to exactly HOLD seconds so the reel's segments are uniform —
 * the hub works out which page is on screen by dividing the current time, and
 * that only holds if every segment is the same length. */
const trimmed = [];
for (const clip of clips) {
  const out = join(RAW, `${clip.slug}-cut.mp4`);
  execFileSync(ffmpeg, [
    '-y', '-i', clip.path,
    // From half a second in: the first frames of a Playwright recording are
    // the page before it has settled.
    '-ss', '0.5', '-t', String(HOLD),
    '-vf', `scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=25`,
    '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20',
    out,
  ], { stdio: 'ignore' });
  trimmed.push(out);
}

const list = join(RAW, 'list.txt');
// Basenames. ffmpeg's concat demuxer resolves relative paths against the
// list file's own directory, so a project-relative path points nowhere and
// the encode fails - silently, if you are only watching the recording
// lines, which is how a fourteen-take recording shipped a twelve-take reel.
await writeFile(list, trimmed.map((f) => "file '" + basename(f) + "'").join(String.fromCharCode(10)));

const encode = (args) => {
  const result = spawnSync(ffmpeg, ['-y', '-f', 'concat', '-safe', '0', '-i', list, ...args], {
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  if (result.status !== 0) throw new Error(`reel encode failed: ${args.join(' ')}`);
};

encode([
  '-c:v', 'libvpx-vp9', '-crf', '40', '-b:v', '0', '-row-mt', '1',
  '-vf', CROP, '-an', join(OUT, 'hub-reel.webm'),
]);
encode([
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-pix_fmt', 'yuv420p',
  '-movflags', '+faststart', '-vf', CROP, '-an', join(OUT, 'hub-reel.mp4'),
]);
execFileSync(ffmpeg, ['-y', '-i', join(OUT, 'hub-reel.mp4'), '-frames:v', '1', '-vf', 'scale=1120:-2',
  join(RAW, 'poster.png')], { stdio: 'ignore' });

const sharp = (await import('sharp')).default;
await sharp(join(RAW, 'poster.png')).webp({ quality: 72 }).toFile(join(OUT, 'hub-reel-poster.webp'));

for (const file of ['hub-reel.webm', 'hub-reel.mp4', 'hub-reel-poster.webp']) {
  const path = join(OUT, file);
  if (existsSync(path)) {
    const { size } = await (await import('node:fs/promises')).stat(path);
    console.log(`${file.padEnd(24)} ${(size / 1024 / 1024).toFixed(2)} MB`);
  }
}
console.log(`\nSegments: ${trimmed.length} x ${HOLD}s`);
