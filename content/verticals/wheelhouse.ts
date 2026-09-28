import type { Vertical } from '@/content/types';

/**
 * Wheelhouse — a two-person pottery.
 *
 * The page a maker actually needs and almost never gets: what the process is,
 * how much a piece moves between wet and fired, what the glazes really look
 * like, and what happens to the pieces that come out wrong. Every one of those
 * is a thing you can only show, which is why this page is the one built around
 * a video the reader scrubs rather than watches.
 */
export const wheelhouse = {
  slug: 'wheelhouse',
  brand: 'Wheelhouse',
  industry: 'Studio pottery',
  premise:
    'Two potters, one kiln, four firings a year. Built for the case where the product is the same six forms made again and again, the thing worth selling is the making, and the customer cannot tell a good pot from a bad one until somebody shows them what to look at.',
  theme: 'wheelhouse',
  meta: {
    title: 'Wheelhouse — a studio pottery template',
    description:
      'An industry template built around a video the reader scrubs: a pot rising on the wheel, a shrinkage diagram, a glaze library and an honest seconds table. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Wheelhouse / Two potters, one kiln',
    headline: 'Everything here was made twice.',
    sub: 'Once on the wheel and once in the kiln, and the second one is out of our hands. Four firings a year, forty pieces a firing, and the ones that come out wrong are sold as seconds with the fault written on the label.',
    cta: 'See what is in the next firing',
  },
  statement:
    'A pot loses an eighth of itself between the wheel and the shelf. It is the same clay, the same hands and the same form, and it comes out smaller than the one you made — which is why a potter throws to a number nobody else in the room can see.',
  /** The scroll-scrubbed take. `scripts/scrub-video.mjs` encodes it all-intra. */
  throwing: {
    heading: 'Eleven seconds, at your pace',
    body: 'Scroll and the wheel turns. This is one pull on a 900g cylinder, filmed at twelve frames a second and encoded so that every frame is a keyframe — so the picture lands exactly where you stop, rather than catching up a moment later.',
    src: '/video/wheelhouse/throw.mp4',
    poster: '/video/wheelhouse/throw-poster.webp',
    alt: 'Two hands pulling the wall of a small pot up on a turning wheel.',
    /** Fraction of the way through, and what is happening there. */
    stages: [
      { at: 0, label: 'Centred', detail: 'Nine hundred grams, running true. Everything after this depends on it.' },
      { at: 0.18, label: 'Opened', detail: 'A thumb down the middle to the floor, leaving eight millimetres under it.' },
      { at: 0.38, label: 'First pull', detail: 'The wall comes up in one movement. Stopping halfway leaves a ridge you will feel for ever.' },
      { at: 0.62, label: 'Second pull', detail: 'Thinner and taller. This is where most of them go out of true.' },
      { at: 0.82, label: 'Collared', detail: 'The neck brought in, which thickens the wall again and has to be pulled back out.' },
      { at: 0.94, label: 'Off the wheel', detail: 'Cut free with a wire and left overnight before it can be touched.' },
    ],
  },
  /** How much a piece moves between the wheel and the shelf. */
  shrinkage: {
    heading: 'It comes out smaller than you made it',
    body: 'Clay is thirty per cent water by the time it leaves the wheel, and almost none of that comes back. A mug thrown at 92mm across is a 79mm mug on the shelf, and a potter who wants a 90mm mug has to throw a 105mm one.',
    stages: [
      { id: 'wet', label: 'Thrown', when: 'Day one', width: 105, height: 118, note: 'Wet, heavy and soft enough to dent with a fingertip.' },
      { id: 'dry', label: 'Bone dry', when: 'Day eight', width: 97, height: 109, note: 'Water out. Seven per cent gone and it will not come back.' },
      { id: 'bisque', label: 'Bisqued', when: 'Firing one', when2: '1000°C', width: 95, height: 107, note: 'Porous, hard, and now impossible to break down and reuse.' },
      { id: 'glazed', label: 'Glaze fired', when: 'Firing two', when2: '1260°C', width: 90, height: 101, note: 'Vitrified. Fourteen per cent smaller than the pot that left the wheel.' },
    ],
  },
  /** The glaze shelf. Colours are the real thing described, not a photograph:
   *  a glaze chip photographed under one studio light lies about the colour
   *  more than a flat swatch does. */
  glazes: {
    heading: 'The glaze shelf',
    body: 'Nine we mix ourselves, in twenty-litre buckets, from dry materials weighed to the gram. Point at one for the recipe. Every number is a percentage of the dry weight, which is how every glaze recipe in the world is written and why none of them add up to a hundred once you add the colourant.',
    items: [
      { id: 'g1', name: 'Celadon', hex: '#7fa89b', speckle: '#3f5d55', cone: '10 reduction', note: 'Feldspar 35, silica 30, whiting 20, kaolin 15, red iron oxide 1.5. Breaks pale where it runs thin over an edge.' },
      { id: 'g2', name: 'Tenmoku', hex: '#3a2318', speckle: '#8a5a2b', cone: '10 reduction', note: 'Feldspar 50, silica 22, whiting 16, kaolin 8, red iron oxide 9. Black where it is thick, rust where it is not.' },
      { id: 'g3', name: 'Shino', hex: '#e3cba6', speckle: '#a06a3c', cone: '10 reduction', note: 'Nepheline syenite 45, spodumene 30, ball clay 20, soda ash 5. Carbon traps if you are lucky and mud if you are not.' },
      { id: 'g4', name: 'Oatmeal', hex: '#d9cdb6', speckle: '#7d6a4d', cone: '9 oxidation', note: 'Feldspar 40, silica 25, whiting 15, kaolin 15, talc 5. The safe one. Half of what leaves here wears it.' },
      { id: 'g5', name: 'Kaki', hex: '#a8481f', speckle: '#5c2410', cone: '10 reduction', note: 'Iron saturate, 12% red iron oxide. Runs. Never put it within 10mm of the foot.' },
      { id: 'g6', name: 'Chun blue', hex: '#8fa6c4', speckle: '#4a5f7e', cone: '10 reduction', note: 'Opalescent, not a stain: the blue is light scattering in the glaze, so it only appears where it is thick.' },
      { id: 'g7', name: 'Ash', hex: '#9aa38c', speckle: '#4e5644', cone: '11 reduction', note: 'Wood ash 40, feldspar 40, ball clay 20. The ash is from the neighbour who burns oak, so it changes every winter.' },
      { id: 'g8', name: 'Black slip', hex: '#23201d', speckle: '#4c4640', cone: 'Bisque, unglazed', note: 'Not a glaze. Applied leather-hard and burnished, then fired bare. It will mark if you cut on it.' },
      { id: 'g9', name: 'Bare', hex: '#b9a68f', speckle: '#8d7a63', cone: 'Unglazed exterior', note: 'The clay body itself, sanded after firing. Glazed inside only, because a mug has to hold coffee.' },
    ],
  },
  stats: {
    heading: 'The kiln',
    items: [
      { value: '4', unit: '', label: 'Firings a year' },
      { value: '1260', unit: '°C', label: 'Glaze temperature' },
      { value: '14', unit: '%', label: 'Shrinkage, wheel to shelf' },
      { value: '1', unit: ' in 6', label: 'Comes out a second' },
    ],
  },
  rows: {
    heading: 'Seconds, with the fault written down',
    body: 'One piece in six comes out of the glaze firing with something wrong with it. None of them are thrown away and none of them are sold as firsts. The fault is on the label, the price is lower, and if it will not hold liquid we do not sell it at all.',
    columns: ['Piece', 'Fault', 'First', 'Second'],
    items: [
      { id: 's1', name: 'Mug, 300ml', meta: 'Oatmeal', detail: 'Glaze crawled off a thumbprint under the handle', price: '£28 → £19' },
      { id: 's2', name: 'Mug, 300ml', meta: 'Tenmoku', detail: 'Rim out of true by 2mm — you will feel it on your lip', price: '£28 → £16' },
      { id: 's3', name: 'Bowl, 180mm', meta: 'Celadon', detail: 'Kiln grit fused to the foot ring, ground back flat', price: '£42 → £30' },
      { id: 's4', name: 'Bowl, 180mm', meta: 'Kaki', detail: 'Glaze ran and was chiselled off the shelf. Foot is rough', price: '£42 → £24' },
      { id: 's5', name: 'Jug, 1L', meta: 'Shino', detail: 'Carbon trapping on one side only. Some people ask for this', price: '£64 → £48' },
      { id: 's6', name: 'Plate, 240mm', meta: 'Ash', detail: 'Warped 3mm — it rocks on a flat table', price: '£38 → £20' },
      { id: 's7', name: 'Vase, 220mm', meta: 'Chun blue', detail: 'Hairline in the foot. Will not hold water. Not for sale', price: '£88 → —' },
    ],
  },
  close: {
    heading: 'The next firing opens on the first of the month',
    body: 'Forty pieces, listed at nine in the morning, and about half of them are spoken for by lunchtime. There is no waiting list and we will not hold anything back for anybody, which is the only fair way we have found to do it.',
    cta: 'Be told when it opens',
  },
  adopt: [
    'The scrubbed video is one file and one component — swap the clip and the stage captions and it is your process, not ours.',
    'The shrinkage diagram is four numbers per stage. A joiner would use timber moisture; a baker would use proof and bake.',
    'Every price, glaze recipe and fault on this page is invented, and Wheelhouse does not exist. Nothing here can be bought.',
  ],
  credits: ['pexels-wheelhouse-footage'],
  signature: 'scrub-video',
} as const satisfies Vertical;
