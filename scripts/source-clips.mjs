#!/usr/bin/env node
/**
 * Downloads and encodes the short video loops the verticals play.
 *
 *   node scripts/source-clips.mjs [slug]
 *   node scripts/source-clips.mjs --contact    # just rebuild the review sheet
 *
 * Direct Pexels downloads (`/download/video/<id>/`), which return the original
 * file; the API is avoided because its licence asks for attribution and the
 * direct download does not. docs/11-asset-sourcing.md §1.
 *
 * Each clip is cut to a few seconds, scaled, stripped of audio and encoded
 * twice — VP9/WebM for everything modern, H.264/MP4 as the fallback. They are
 * *loops that play*, not sequences that scrub: a scrubbed clip has to be
 * decoded to frames first (docs/DECISIONS.md, 2026-09-11), and these are doing
 * a different job. Playing video is the point.
 *
 * Budget: every clip must come in under 900 KB per format. The script reports
 * each one and shouts if it does not.
 *
 * **Orientation is checked, not assumed.** These clips play full-bleed in a
 * landscape stage, so a 9:16 source has ~70% of its frame cropped away and the
 * subject ends up outside the picture. Two of the first five were portrait and
 * it shipped. The script now refuses anything narrower than 16:10.
 *
 * **Licence checks that the Pexels licence does not do for you**, and which
 * therefore happen by eye against `raw/<slug>/contact.jpg` before a clip ships:
 * no identifiable faces (a free licence carries no model release) and no
 * third-party brand marks. Both have already rejected candidates on this site.
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { mkdir, stat, writeFile, readdir, rm } from 'node:fs/promises';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const ffmpeg = require('ffmpeg-static');

/**
 * `in` / `dur` are the cut, in seconds. `crop` is an optional ffmpeg crop
 * expression applied before the scale.
 *
 * `width` and `crf` override the defaults for a clip the encoder finds hard.
 * Grain and fast fluid motion are what blow the budget: `wine` is dark red
 * liquid moving over a wet surface, which is close to noise, and at the house
 * settings it came out at 1.4 MB. Narrower and coarser is the right trade for
 * a five-second loop that plays behind type.
 */
const CLIPS = {
  table: [
    { name: 'pour', id: 3297873, in: 1, dur: 5, note: 'Sauce drizzled over a plate, macro.' },
    { name: 'batter', id: 3325983, in: 0.5, dur: 5, note: 'Batter poured, close up.' },
    { name: 'plate', id: 7008581, in: 2, dur: 5, note: 'A dish being plated by hand.' },
    { name: 'dessert', id: 3768863, in: 1, dur: 4, crf: { vp9: 40, h264: 30 }, note: 'A dessert being finished by hand.' },
    { name: 'wine', id: 4061885, in: 0.8, dur: 5, note: 'Red wine poured into a glass.' },
  ],
  cadence: [
    { name: 'chalk', id: 31794153, in: 0.3, dur: 4, note: 'Chalk dust clapped from two hands.' },
    { name: 'plates', id: 6389055, in: 0.5, dur: 5, note: 'Weight discs racked, close up.' },
    { name: 'bar', id: 6797051, in: 0.5, dur: 5, note: 'A barbell, close up.' },
    { name: 'dust', id: 4745635, in: 0.5, dur: 4, note: 'Chalk shaken from the hands.' },
  ],
  keystone: [
    { name: 'light', id: 5155190, in: 1, dur: 6, note: 'Sunlight moving across a window.' },
  ],
  wheelhouse: [
    { name: 'centring', id: 9736574, in: 0.5, dur: 6, note: 'Two hands centring a lump of clay on a wheel.' },
  ],
  quoin: [
    { name: 'press', id: 10080479, in: 0.5, dur: 6, note: 'A proof press bed, orange ink roller travelling.' },
  ],
};

const WIDTH = 1280;

async function download(id, to) {
  if (existsSync(to)) return;
  const response = await fetch(`https://www.pexels.com/download/video/${id}/`);
  if (!response.ok) throw new Error(`video ${id}: ${response.status}`);
  await writeFile(to, Buffer.from(await response.arrayBuffer()));
}

function run(args) {
  const result = spawnSync(ffmpeg, args, { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(result.stderr?.slice(-600) ?? 'ffmpeg failed');
}

const kb = async (path) => Math.round((await stat(path)).size / 1024);

const only = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null;
const slugs = only ? [only] : Object.keys(CLIPS);

for (const slug of slugs) {
  const raw = `raw/${slug}`;
  const out = `public/video/${slug}`;
  await mkdir(raw, { recursive: true });
  await mkdir(out, { recursive: true });

  for (const clip of CLIPS[slug]) {
    const source = `${raw}/${clip.id}.mp4`;
    await download(clip.id, source);

    const filters = [
      clip.crop,
      `scale=${clip.width ?? WIDTH}:-2`,
      // Even dimensions, which both encoders require.
      'crop=trunc(iw/2)*2:trunc(ih/2)*2',
    ]
      .filter(Boolean)
      .join(',');
    // Refuse a portrait source before spending a minute encoding it.
    const probe = spawnSync(ffmpeg, ['-i', source], { encoding: 'utf8' }).stderr ?? '';
    const dims = /Stream #\d+:\d+.*?Video:.*?, (\d+)x(\d+)/.exec(probe);
    if (dims) {
      const ratio = Number(dims[1]) / Number(dims[2]);
      if (ratio < 1.6) {
        throw new Error(
          `${slug}/${clip.name} (${clip.id}) is ${dims[1]}x${dims[2]}, ratio ${ratio.toFixed(2)}. ` +
            'These clips play full-bleed in a landscape stage; anything under 1.6 loses its subject to the crop. Pick a landscape source.',
        );
      }
    }

    const cut = ['-ss', String(clip.in), '-t', String(clip.dur), '-i', source, '-vf', filters, '-an'];

    run([...['-y'], ...cut, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', String(clip.crf?.vp9 ?? 33),
         '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', `${out}/${clip.name}.webm`]);
    run([...['-y'], ...cut, '-c:v', 'libx264', '-crf', String(clip.crf?.h264 ?? 24), '-preset', 'slow',
         '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
         `${out}/${clip.name}.mp4`]);
    run(['-y', '-ss', String(clip.in + 0.2), '-i', source, '-frames:v', '1',
         '-vf', `scale=${clip.width ?? WIDTH}:-2`, `${out}/${clip.name}-poster.jpg`]);
    await sharp(`${out}/${clip.name}-poster.jpg`)
      .webp({ quality: 82 })
      .toFile(`${out}/${clip.name}-poster.webp`);
    await rm(`${out}/${clip.name}-poster.jpg`);

    const [webm, mp4, poster] = await Promise.all([
      kb(`${out}/${clip.name}.webm`),
      kb(`${out}/${clip.name}.mp4`),
      kb(`${out}/${clip.name}-poster.webp`),
    ]);
    const over = Math.max(webm, mp4) > 900 ? '  ⚠ OVER BUDGET' : '';
    console.log(`  ${slug}/${clip.name}: webm ${webm} KB, mp4 ${mp4} KB, poster ${poster} KB${over}`);
  }

  // A contact sheet of the posters, so every clip gets looked at before it
  // ships — this is the step that catches a face or a logo.
  const posters = (await readdir(out)).filter((f) => f.endsWith('-poster.webp')).sort();
  const tiles = [];
  for (const [i, file] of posters.entries()) {
    tiles.push({ input: await sharp(`${out}/${file}`).resize(320, 180, { fit: 'cover' }).toBuffer(),
                 left: (i % 3) * 320, top: Math.floor(i / 3) * 180 });
  }
  await sharp({ create: { width: 960, height: Math.ceil(posters.length / 3) * 180, channels: 3, background: '#000' } })
    .composite(tiles)
    .jpeg({ quality: 82 })
    .toFile(`${raw}/contact.jpg`);
  console.log(`✓ ${slug}: ${CLIPS[slug].length} clips. Review ${raw}/contact.jpg before shipping.`);
}
