#!/usr/bin/env node
/**
 * Image-sequence helper. docs/06-asset-pipeline.md §2.
 *
 *   pnpm frames --extract --in raw/aether.mp4 --slug aether [--fps 20]
 *   pnpm frames --measure public/sequences/aether/desktop [--pin 300]
 *
 * --extract  wraps the two ffmpeg calls (desktop + mobile) and the poster frame.
 * --measure  is the gate that runs BEFORE the set is committed: frame count,
 *            size distribution, total MB against the 5 MB cap, and the scroll
 *            distance per frame against the 25–50px band.
 *
 * ffmpeg comes from PATH when available, else from the `ffmpeg-static` dev
 * dependency, so the pipeline runs with no system ffmpeg installed.
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const has = (name) => args.includes(`--${name}`);

const TOTAL_CAP_MB = 5;
const PER_FRAME_MIN_KB = 40;
const PER_FRAME_MAX_KB = 80;
const SCROLL_BAND = [25, 50];

/** PATH ffmpeg if there is one, otherwise the bundled `ffmpeg-static` build,
 *  so this runs on a machine with no system ffmpeg. */
function ffmpegPath() {
  if (!spawnSync('ffmpeg', ['-version']).error) return 'ffmpeg';
  try {
    const bundled = createRequire(import.meta.url)('ffmpeg-static');
    if (bundled && !spawnSync(bundled, ['-version']).error) return bundled;
  } catch {
    /* fall through to the message below */
  }
  console.error(
    'No ffmpeg found. Run `pnpm install` (ffmpeg-static is a dev dependency), or:\n' +
      '  Windows:  winget install Gyan.FFmpeg\n' +
      '  macOS:    brew install ffmpeg\n' +
      '  Linux:    apt install ffmpeg',
  );
  process.exit(1);
}

let FFMPEG = 'ffmpeg';

function run(cmdArgs) {
  const result = spawnSync(FFMPEG, cmdArgs, { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function extract() {
  FFMPEG = ffmpegPath();
  const input = flag('in');
  const slug = flag('slug');
  const fps = flag('fps', '20');
  // Never upscale: a 1280px source stays 1280px.
  const wide = flag('width', '1600');
  const narrow = String(Math.round(Number(wide) / 2));
  const quality = flag('quality', '80');
  if (!input || !slug) {
    console.error('Usage: pnpm frames --extract --in raw/clip.mp4 --slug aether [--fps 20]');
    process.exit(1);
  }

  const base = `public/sequences/${slug}`;
  mkdirSync(`${base}/desktop`, { recursive: true });
  mkdirSync(`${base}/mobile`, { recursive: true });

  // fps=N spreads frames across the WHOLE clip. -vframes would take the first N
  // and stop — a common and silent mistake.
  console.log(`→ desktop set (${wide}px, q${quality})`);
  run([
    '-y', '-i', input,
    '-vf', `fps=${fps},scale=${wide}:-2`,
    '-c:v', 'libwebp', '-quality', quality,
    `${base}/desktop/frame-%04d.webp`,
  ]);

  console.log(`→ mobile set (${narrow}px, q78)`);
  run([
    '-y', '-i', input,
    '-vf', `fps=${fps},scale=${narrow}:-2`,
    '-c:v', 'libwebp', '-quality', '78',
    `${base}/mobile/frame-%04d.webp`,
  ]);

  console.log('→ poster');
  run([
    '-y', '-i', input, '-ss', '00:00:01.5', '-frames:v', '1',
    '-vf', `scale=${wide}:-2`, '-c:v', 'libwebp', '-quality', '85',
    `${base}/poster.webp`,
  ]);

  console.log(`\nNow measure before committing:\n  pnpm frames --measure ${base}/desktop\n`);
  console.log('And add the content/credits.ts entry in the same commit.');
}

function measure(dir, pinSvh) {
  let files;
  try {
    files = readdirSync(dir).filter((f) => f.endsWith('.webp')).sort();
  } catch {
    console.error(`No such directory: ${dir}`);
    process.exit(1);
  }
  if (files.length === 0) {
    console.error(`No .webp frames in ${dir}`);
    process.exit(1);
  }

  const sizes = files.map((f) => statSync(join(dir, f)).size / 1024).sort((a, b) => a - b);
  const totalMb = (sizes.reduce((a, b) => a + b, 0) / 1024).toFixed(2);
  const median = sizes[Math.floor(sizes.length / 2)];
  const viewport = 900;
  const scrollPx = (pinSvh / 100) * viewport;
  const pxPerFrame = scrollPx / files.length;

  const fmt = (n) => n.toFixed(1);
  console.log(`\n${dir}`);
  console.log(`  frames        ${files.length}`);
  console.log(`  KB per frame  min ${fmt(sizes[0])} / median ${fmt(median)} / max ${fmt(sizes.at(-1))}`);
  console.log(`  total         ${totalMb} MB   (cap ${TOTAL_CAP_MB} MB)`);
  console.log(`  scroll        ${fmt(pxPerFrame)} px per frame at ${pinSvh}svh on a 900px viewport`);

  const problems = [];
  if (Number(totalMb) > TOTAL_CAP_MB) {
    problems.push(`over the ${TOTAL_CAP_MB} MB cap — cut FRAME COUNT before quality`);
  }
  if (median < PER_FRAME_MIN_KB || median > PER_FRAME_MAX_KB) {
    problems.push(
      `median ${fmt(median)} KB is outside the ${PER_FRAME_MIN_KB}–${PER_FRAME_MAX_KB} KB band (content-dependent — judge it)`,
    );
  }
  if (pxPerFrame < SCROLL_BAND[0]) {
    problems.push(`under ${SCROLL_BAND[0]}px per frame — will visibly skip on a fast flick`);
  }
  if (pxPerFrame > SCROLL_BAND[1]) {
    problems.push(`over ${SCROLL_BAND[1]}px per frame — will feel stalled`);
  }

  if (problems.length > 0) {
    console.log('');
    for (const p of problems) console.log(`  ! ${p}`);
    console.log('');
    process.exit(1);
  }

  console.log('\n  ✓ inside budget. Write the px-per-frame number into the scene header comment.\n');
}

if (has('extract')) {
  extract();
} else if (has('measure')) {
  const dir = args[args.indexOf('--measure') + 1];
  measure(dir, Number(flag('pin', '300')));
} else {
  console.log(
    'Usage:\n' +
      '  pnpm frames --extract --in raw/clip.mp4 --slug aether [--fps 20]\n' +
      '  pnpm frames --measure public/sequences/aether/desktop [--pin 300]',
  );
}
