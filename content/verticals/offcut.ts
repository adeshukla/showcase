import type { Vertical } from '@/content/types';

/** Offcut — a small furniture maker selling a short, honest range. */
export const offcut = {
  slug: 'offcut',
  brand: 'Offcut',
  industry: 'Retail and e-commerce',
  premise:
    'A maker with six products and no warehouse. Built for the case where the range is small enough that every piece deserves a full-bleed photograph, and a nine-across product grid actively devalues the work.',
  theme: 'offcut',
  meta: {
    title: 'Offcut — a retail and e-commerce template',
    description:
      'An industry template: a six-piece furniture range, a pinned piece-by-piece gallery, and a specification table that is real text. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Offcut / Made in Sheffield',
    headline: 'Six chairs. We are not going to make [[a seventh]].',
    sub: 'Built from the short lengths a staircase joinery throws away, in batches of forty, twice a year. When a batch is gone it is gone until the offcuts pile up again.',
    cta: 'See the range',
    plate: {
      src: '/img/offcut/hero-pass.webp',
      alt: 'A wooden chair against a plain studio wall.',
      width: 1600,
      height: 900,
      note: 'Pexels, graded by scripts/source-verticals.mjs. The route LCP image.',
    },
  },
  statement:
    'A range of six is a harder thing to build than a range of sixty, because there is nowhere to hide a piece that is only there to fill a gap in the catalogue. Every one of these had to earn a place by being the best answer to a question, not by widening the grid.',
  gallery: {
    heading: 'The range, one piece at a time',
    body: 'Six pieces, dealt like a deck: each one sticks while the next slides over it, so the whole range ends up stacked with the last piece face-up. A small maker’s advantage is that the range fits in one gesture — a grid built for ten thousand lines throws that away.',
    frames: [
      {
        id: 'bentwood',
        src: '/img/offcut/piece-01.webp',
        alt: 'A wooden chair against a bare white wall.',
        label: '01 / Ash',
        heading: 'The Bentwood, in steamed ash',
        body: 'One length of ash, steamed for ninety minutes and bent over a former. The grain runs continuously from the front leg to the top rail, which is the whole point and the reason one in five fails.',
      },
      {
        id: 'spindle',
        src: '/img/offcut/piece-02.webp',
        alt: 'A black chair in a plain studio setting.',
        label: '02 / Ebonised',
        heading: 'The Spindle, ebonised',
        body: 'Oak, blackened with iron acetate rather than paint, so the grain stays visible and a scratch does not show a different colour underneath.',
      },
      {
        id: 'stool',
        src: '/img/offcut/piece-03.webp',
        alt: 'A metal chair with wooden accents against a grey wall.',
        label: '03 / Steel and beech',
        heading: 'The Counter stool, 650mm',
        body: 'Powder-coated steel frame, beech seat. The only piece with a bought-in component, and the only one we will make to a different height on request.',
      },
      {
        id: 'pair',
        src: '/img/offcut/piece-04.webp',
        alt: 'Two wooden chairs with a ceramic mug and bowls.',
        label: '04 / Pair',
        heading: 'The Low pair, sold as two',
        body: 'Three hundred millimetres to the seat. Sold only as a pair because a single one looks like a mistake in a room, which we learned the expensive way.',
      },
      {
        id: 'cover',
        src: '/img/offcut/piece-05.webp',
        alt: 'A wooden chair draped with white fabric.',
        label: '05 / Cover',
        heading: 'The loose cover, undyed linen',
        body: 'Cut for the Spindle and the Bentwood, washed three times before it ships so it has already done its shrinking.',
      },
      {
        id: 'first',
        src: '/img/offcut/hero-pass.webp',
        alt: 'A wooden chair against a plain studio wall.',
        label: '06 / The first one',
        heading: 'The original, still made',
        body: 'The chair the workshop started with in 2019. Slightly wrong in two places we have decided not to fix, because by now people ask for it that way.',
      },
    ],
  },
  stats: {
    heading: 'How it is made',
    items: [
      { value: '6', unit: '', label: 'Pieces in the range' },
      { value: '40', unit: '', label: 'Per batch, twice a year' },
      { value: '2', unit: '', label: 'People in the workshop' },
      { value: '92', unit: '%', label: 'Timber from joinery offcuts' },
      { value: '10', unit: 'yr', label: 'Structural guarantee' },
      { value: '0', unit: '', label: 'Pieces held in a warehouse' },
    ],
  },
  rows: {
    heading: 'The range',
    body: 'Six rows, with the two facts that decide a furniture purchase — what it is made of and when it will actually arrive. Lead time is the thing small makers are most tempted to hide and the thing that generates every complaint.',
    columns: ['Piece', 'Material', 'Lead time', 'Price'],
    items: [
      { id: 'o1', name: 'Bentwood chair', meta: 'Steamed ash, oiled', detail: '6–8 weeks', price: '£340' },
      { id: 'o2', name: 'Spindle chair', meta: 'Ebonised oak', detail: '6–8 weeks', price: '£385' },
      { id: 'o3', name: 'Counter stool', meta: 'Steel, beech', detail: '3 weeks', price: '£240' },
      { id: 'o4', name: 'Low pair', meta: 'Ash, sold as two', detail: '10 weeks', price: '£560' },
      { id: 'o5', name: 'Loose cover', meta: 'Undyed linen', detail: 'In stock', price: '£85' },
      { id: 'o6', name: 'The original', meta: 'Ash, oiled', detail: '8 weeks', price: '£310' },
    ],
  },
  close: {
    heading: 'Batch eleven opens in March',
    body: 'Forty pieces across the range. We take a deposit when the batch opens and the balance when yours is finished, not before.',
    cta: 'Join the batch list',
  },
  adopt: [
    'One photograph per product, all shot against the same wall at the same distance. A small range is an advantage — use it, rather than copying a grid designed for a retailer with ten thousand lines.',
    'The lead time, in the table, next to the price. It is the number small makers hide and the one every complaint is about.',
    'Portrait crops in the hero. Furniture is a tall subject and a 16:9 frame wastes half of it.',
    'The stack itself is `position: sticky` and nothing else — no scroll listener, no rAF, no library, not one byte of JavaScript. It is the cheapest scene on this site and one of the most effective.',
    'A neutral, bright grade with the saturation almost untouched — the product’s own colour is the thing being sold, so the grade should get out of its way.',
  ],
  signature: 'stack-cards',
  credits: ['google-fonts-inter', 'pexels-offcut-photography'],
} satisfies Vertical;
