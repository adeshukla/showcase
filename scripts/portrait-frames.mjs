#!/usr/bin/env node
/**
 * Builds the portrait frame set a phone actually needs.
 *
 *   node scripts/portrait-frames.mjs --in raw/tidepool/roast-drum.mp4 \
 *                                    --slug tidepool --frames 60
 *
 * A 16:9 frame in a 9:19.5 viewport has no good answer. Cover-fit throws away
 * two thirds of the shot and magnifies what is left past its own resolution;
 * letterboxing leaves the subject a postage stamp in a field of background.
 * Both were tried on a phone and both looked broken. The answer is the one
 * Apple ships: a second sequence, framed for the device.
 *
 * This is a centre crop, because the subject of these clips is in the middle of
 * frame — 9:16 out of the middle is the shot without the sides. It comes from
 * the original video rather than from the desktop frames, so it is a crop of
 * full-resolution source and not an upscale of an already-downscaled one.
 *
 * A rendered sequence re-renders with a portrait camera instead; see
 * scripts/render-aether-sequence.mjs --portrait.
 *
 * Writes public/sequences/<slug>/portrait/frame-0001.webp … at 540×960.
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdir, readdir, rm, stat } from 'node:fs/promises';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? fallback : process.argv[i + 1];
};

const input = arg('in');
const slug = arg('slug');
const frames = Number(arg('frames', 60));
if (!input || !slug) throw new Error('usage: --in <video> --slug <slug> [--frames 60]');

const W = 540;
const H = 960;
const OUT = `public/sequences/${slug}/portrait`;
const TMP = `${OUT}/.tmp`;

await rm(OUT, { recursive: true, force: true });
await mkdir(TMP, { recursive: true });

const ffmpeg = require('ffmpeg-static');
const probe = spawnSync(ffmpeg, ['-i', input], { encoding: 'utf8' }).stderr ?? '';
const duration = (() => {
  const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(probe);
  if (!m) throw new Error('could not read the clip duration');
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
})();

// `fps` picked so the clip yields exactly the frame count the scroll maths uses.
const fps = (frames / duration).toFixed(6);
const result = spawnSync(
  ffmpeg,
  ['-y', '-i', input,
   // Crop the widest 9:16 box the source can give, from the centre, then scale.
   '-vf', `fps=${fps},crop='min(iw,ih*9/16)':'min(ih,iw*16/9)',scale=${W}:${H}`,
   '-frames:v', String(frames), '-q:v', '2', `${TMP}/frame-%04d.png`],
  { stdio: 'inherit' },
);
if (result.status !== 0) throw new Error('ffmpeg failed');

const pngs = (await readdir(TMP)).filter((f) => f.endsWith('.png')).sort();
let bytes = 0;
for (const file of pngs) {
  const out = `${OUT}/${file.replace('.png', '.webp')}`;
  await sharp(`${TMP}/${file}`).webp({ quality: 66 }).toFile(out);
  bytes += (await stat(out)).size;
}
await rm(TMP, { recursive: true, force: true });

const mb = bytes / 1024 / 1024;
console.log(`✓ ${pngs.length} portrait frames → ${OUT} (${mb.toFixed(2)} MB, ${Math.round(bytes / pngs.length / 1024)} KB each)`);
if (mb > 2.5) console.warn('⚠ over the 2.5 MB mobile budget — lower the quality or the frame count.');
