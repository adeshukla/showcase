#!/usr/bin/env node
/**
 * Downloads and grades the photography for the industry-template verticals.
 *
 *   node scripts/source-verticals.mjs [slug]
 *
 * Direct Pexels downloads, not the API — the API licence asks for attribution
 * and the direct download does not (docs/11-asset-sourcing.md §1). Every id
 * below was chosen by eye for two things the licence does not cover: **no
 * identifiable faces** and **no third-party brand marks**. One otherwise good
 * gym shot was dropped for a visible logo on a weight plate.
 *
 * The grade matters more than the search. §0 of the sourcing doc is right: what
 * makes mixed stock read as cheap is that photo A is warm daylight and photo B
 * is cold studio. Each vertical therefore gets ONE treatment, applied to every
 * frame, so the set looks commissioned rather than collected.
 *
 * Do not reach for `sharp.tint()` here. It maps the image onto the tint colour
 * and the result is a duotone — the first pass of these four sets came back
 * effectively greyscale, which is a look, but not the one any of these
 * businesses wants. Warmth and coolness come from `modulate({ hue })` plus a
 * small `linear()` contrast move, which leave the subject its own colour.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const url = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2400`;

/** A grade is a function of a sharp pipeline, so it is one place per vertical. */
const VERTICALS = {
  table: {
    // A dark room lit by one warm source: crush the shadows, hold the highlight.
    grade: (p) => p.modulate({ saturation: 1.04, brightness: 0.96, hue: 4 }).linear(1.1, -12),
    photos: [
      ['hero-pass', 28616663, 'A lobster course plated on dark stone.'],
      ['course-01', 37336824, 'A steak course, herbs and jus, on dark stone.'],
      ['course-02', 33673934, 'Risotto with rosemary, plated on dark stone.'],
      ['course-03', 27612513, 'A salmon course with garnishes, plated on dark stone.'],
      ['course-04', 24186393, 'A whole roast bird on a dark serving plate.'],
      ['course-05', 28561584, 'A dessert on fine porcelain with a dark sauce.'],
    ],
  },
  keystone: {
    // Estate-agent daylight: lifted, cool, airy, nothing crushed.
    grade: (p) => p.modulate({ saturation: 0.9, brightness: 1.07, hue: -6 }).linear(0.95, 10),
    photos: [
      ['hero-pass', 8146213, 'An empty room with hardwood flooring and low sunlight across it.'],
      ['room-01', 8146214, 'A bright empty room, wooden floor, tall window.'],
      ['room-02', 8146207, 'A living room with wooden flooring and simple furniture.'],
      ['room-03', 7587859, 'A room with deep blue walls, wooden floor and a large window.'],
      ['room-04', 6373484, 'An armchair beside a window and a bare windowsill.'],
      ['room-05', 9551386, 'A spacious room with an exposed brick wall and rustic boards.'],
    ],
  },
  cadence: {
    // Hard, cold, high contrast: a gym at six in the morning.
    grade: (p) => p.modulate({ saturation: 0.6, brightness: 0.93, hue: -10 }).linear(1.2, -22),
    photos: [
      ['hero-pass', 1552252, 'A single barbell on the floor of a dimly lit gym.'],
      ['floor-01', 6389516, 'A loaded barbell on a gym floor, haze behind it.'],
      ['floor-02', 4753890, 'A dark gym interior, weights and equipment racked.'],
      ['floor-03', 6389856, 'Stacked barbells against an industrial wall.'],
      ['floor-04', 2261481, 'A barbell loaded with heavy plates on a dark floor.'],
      ['floor-05', 27810156, 'A storage rack of weight plates and medicine balls.'],
    ],
  },
  offcut: {
    // Catalogue studio: bright, neutral, soft, product-forward.
    grade: (p) => p.modulate({ saturation: 0.95, brightness: 1.05 }).linear(1.03, 4),
    photos: [
      ['hero-pass', 11474966, 'A wooden chair against a plain studio wall.'],
      ['piece-01', 33254885, 'A wooden chair against a bare white wall.'],
      ['piece-02', 14188823, 'A black chair in a plain studio setting.'],
      ['piece-03', 33254880, 'A metal chair with wooden accents against a grey wall.'],
      ['piece-04', 7303800, 'Two wooden chairs with a ceramic mug and bowls.'],
      ['piece-05', 28302359, 'A wooden chair draped with white fabric.'],
    ],
  },
  meridian: {
    // A printed map left in a rucksack: warm paper, the saturation pulled back
    // so the one clay accent on the page is the drawn route and not a hillside.
    grade: (p) => p.modulate({ saturation: 0.82, brightness: 1.03, hue: 8 }).linear(0.94, 12),
    photos: [
      ['hero-pass', 16889209, 'A stony ridge path winding between high rock towers.'],
      ['leg-01', 27818328, 'A footpath curving through a wide high basin at dawn.'],
      ['leg-02', 13264896, 'A broad track across an open plateau under a clear sky.'],
      ['leg-03', 18810081, 'Timber steps climbing a bare ridge in the High Tatras.'],
      ['leg-04', 26988586, 'A path on a green ridge with cloud rolling over the spur.'],
      ['leg-05', 655679, 'A summit ridge half buried in cloud.'],
      ['leg-06', 878467, 'A weathered log fence on a ridge above a sea of cloud.'],
    ],
  },
};

const only = process.argv[2];
const slugs = only ? [only] : Object.keys(VERTICALS);

for (const slug of slugs) {
  const { grade, photos } = VERTICALS[slug];
  const dir = `public/img/${slug}`;
  await mkdir(dir, { recursive: true });
  await mkdir(`raw/${slug}`, { recursive: true });

  for (const [name, id] of photos) {
    const response = await fetch(url(id));
    if (!response.ok) throw new Error(`${slug}/${name} (${id}): ${response.status}`);
    const source = Buffer.from(await response.arrayBuffer());
    await writeFile(`raw/${slug}/${id}.jpg`, source);

    // Two crops per photo: a 16:9 for wide slots, a 4:5 for the portrait ones.
    await grade(sharp(source).resize(1600, 900, { fit: 'cover' }))
      .webp({ quality: 80 })
      .toFile(`${dir}/${name}.webp`);
    await grade(sharp(source).resize(1000, 1250, { fit: 'cover' }))
      .webp({ quality: 80 })
      .toFile(`${dir}/${name}-tall.webp`);
  }
  console.log(`✓ ${slug}: ${photos.length} photographs, graded to one treatment`);
}
