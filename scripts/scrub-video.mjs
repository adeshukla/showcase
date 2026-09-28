#!/usr/bin/env node
/**
 * Encodes a video that can be *seeked* frame-accurately from a scroll handler.
 *
 *   node scripts/scrub-video.mjs --id 5564618 --slug wheelhouse --name throw \
 *                                --in 0 --dur 11 [--fps 12] [--width 900] [--crf 30]
 *
 * **Why this is not `sequence-frames.mjs`.** That script cuts a clip into WebP
 * stills for `CanvasSequence`, which is the right answer when a scene has to
 * composite, tint or letterbox the frames itself. When all a section does is
 * show the footage, a video the browser can seek is smaller and simpler: 132
 * frames of this one are 1.2 MB as an all-intra MP4 and about 4 MB as WebP
 * stills, and there is one request instead of a hundred and thirty-two.
 *
 * The trick is `-g 1`: **every frame is a keyframe.** A normal encode puts one
 * every few seconds, and seeking between them means decoding forward from the
 * last one — which is exactly the stutter that gives scrubbed `<video>` its
 * reputation. All-intra costs roughly three times the bitrate and buys a seek
 * that lands on the frame you asked for.
 *
 * Twelve frames a second, not twenty-five: a scrub is driven by a scroll
 * wheel, and nobody has ever noticed the difference between 12 and 25 fps
 * while dragging one. It nearly halves the file.
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const ffmpeg = require('ffmpeg-static');

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  if (hit) return hit.split('=').slice(1).join('=');
  const flag = process.argv.indexOf(`--${name}`);
  return flag > -1 ? process.argv[flag + 1] : fallback;
};

const id = arg('id');
const slug = arg('slug');
const name = arg('name', 'scrub');
const start = arg('in', '0');
const dur = arg('dur', '10');
const fps = arg('fps', '12');
const width = arg('width', '900');
const crf = arg('crf', '30');

if (!id || !slug) {
  console.error('need --id and --slug');
  process.exit(1);
}

const raw = `raw/${slug}`;
const out = `public/video/${slug}`;
await mkdir(raw, { recursive: true });
await mkdir(out, { recursive: true });

const source = `${raw}/${id}.mp4`;
if (!existsSync(source)) {
  const response = await fetch(`https://www.pexels.com/download/video/${id}/`);
  if (!response.ok) throw new Error(`video ${id}: ${response.status}`);
  await writeFile(source, Buffer.from(await response.arrayBuffer()));
}

const run = (args) => {
  const result = spawnSync(ffmpeg, ['-y', ...args], { stdio: ['ignore', 'ignore', 'inherit'] });
  if (result.status !== 0) throw new Error(`ffmpeg failed: ${args.join(' ')}`);
};

run([
  '-ss', String(start), '-t', String(dur), '-i', source, '-an',
  '-vf', `fps=${fps},scale=${width}:-2`,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf),
  // Every frame a keyframe. This is the whole point of the file.
  '-g', '1', '-keyint_min', '1', '-sc_threshold', '0',
  '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
  `${out}/${name}.mp4`,
]);

run(['-i', `${out}/${name}.mp4`, '-frames:v', '1', `${raw}/${name}-poster.png`]);
await sharp(`${raw}/${name}-poster.png`).webp({ quality: 72 }).toFile(`${out}/${name}-poster.webp`);

const kb = async (file) => Math.round((await stat(file)).size / 1024);
console.log(
  `${slug}/${name}: ${await kb(`${out}/${name}.mp4`)} KB, ${Math.round(Number(dur) * Number(fps))} frames, poster ${await kb(`${out}/${name}-poster.webp`)} KB`,
);
