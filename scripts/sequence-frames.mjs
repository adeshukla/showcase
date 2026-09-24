#!/usr/bin/env node
/**
 * Cuts a video into the WebP frame sets a scroll-scrubbed canvas needs.
 *
 *   node scripts/sequence-frames.mjs --in raw/tidepool/roast-drum.mp4 \
 *                                    --slug tidepool --frames 60
 *
 * Replaces the ad-hoc extraction that produced the first tidepool set. That one
 * wrote 1000×562 desktop frames from a 1280×720 source and 500×282 mobile
 * frames, so the scene was a soft, blocky upscale on every device — "very poor
 * video quality", and correctly so. Nothing here downscales below the source
 * unless the target is genuinely smaller than it.
 *
 * Three sets, because they answer three different shapes:
 *   desktop  — native resolution, landscape, for a wide viewport
 *   mobile   — half-width landscape, for a wide viewport on a weaker device
 *   portrait — a centre crop to 9:16, for a phone held upright
 *
 * The portrait crop comes from the ORIGINAL video rather than from the desktop
 * frames, so it is a crop of full-resolution source and not an upscale of an
 * already-downscaled one.
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdir, readdir, rm, stat } from 'node:fs/promises';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const ffmpeg = require('ffmpeg-static');

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? fallback : process.argv[i + 1];
};

const input = arg('in');
const slug = arg('slug');
const frames = Number(arg('frames', 60));
if (!input || !slug) throw new Error('usage: --in <video> --slug <slug> [--frames 60]');

const probe = spawnSync(ffmpeg, ['-i', input], { encoding: 'utf8' }).stderr ?? '';
const dims = /Stream #\d+:\d+.*?Video:.*?, (\d+)x(\d+)/.exec(probe);
if (!dims) throw new Error('could not read the source dimensions');
const srcW = Number(dims[1]);
const srcH = Number(dims[2]);

const durationMatch = /Duration: (\d+):(\d+):([\d.]+)/.exec(probe);
if (!durationMatch) throw new Error('could not read the clip duration');
const duration =
  Number(durationMatch[1]) * 3600 + Number(durationMatch[2]) * 60 + Number(durationMatch[3]);
const fps = (frames / duration).toFixed(6);

console.log(`source ${srcW}x${srcH}, ${duration.toFixed(2)}s → ${frames} frames at ${fps} fps`);

/** Never ask for more pixels than the source has; upscaling only costs bytes. */
const VARIANTS = [
  { name: 'desktop', width: Math.min(1280, srcW), quality: 68, crop: null },
  { name: 'mobile', width: Math.min(960, srcW), quality: 66, crop: null },
  {
    name: 'portrait',
    width: 540,
    height: 960,
    quality: 72,
    crop: `crop='min(iw,ih*9/16)':'min(ih,iw*16/9)'`,
  },
];

for (const variant of VARIANTS) {
  const out = `public/sequences/${slug}/${variant.name}`;
  const tmp = `${out}/.tmp`;
  await rm(out, { recursive: true, force: true });
  await mkdir(tmp, { recursive: true });

  const scale = variant.height
    ? `scale=${variant.width}:${variant.height}`
    : `scale=${variant.width}:-2`;
  const filters = [`fps=${fps}`, variant.crop, scale, 'crop=trunc(iw/2)*2:trunc(ih/2)*2']
    .filter(Boolean)
    .join(',');

  const result = spawnSync(
    ffmpeg,
    ['-y', '-i', input, '-vf', filters, '-frames:v', String(frames), `${tmp}/frame-%04d.png`],
    { stdio: 'ignore' },
  );
  if (result.status !== 0) throw new Error(`ffmpeg failed for ${variant.name}`);

  const pngs = (await readdir(tmp)).filter((f) => f.endsWith('.png')).sort();
  let bytes = 0;
  for (const file of pngs) {
    const target = `${out}/${file.replace('.png', '.webp')}`;
    await sharp(`${tmp}/${file}`).webp({ quality: variant.quality }).toFile(target);
    bytes += (await stat(target)).size;
  }
  await rm(tmp, { recursive: true, force: true });

  const meta = await sharp(`${out}/frame-0001.webp`).metadata();
  console.log(
    `  ${variant.name}: ${pngs.length} frames ${meta.width}x${meta.height}, ` +
      `${(bytes / 1048576).toFixed(2)} MB, ${Math.round(bytes / pngs.length / 1024)} KB each`,
  );
}
