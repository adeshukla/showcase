import type { Caption, Experience, Plate, SpecRow } from '@/content/types';

/**
 * Aether — image-sequence canvas scrub.
 * `aether` is the hub + SEO contract. `aetherPage` is the page copy; the page
 * component is a bespoke renderer, not a generic one (docs/02-architecture.md §2).
 */
export const aether = {
  slug: 'aether',
  brand: 'Aether',
  tagline: 'A running shoe that disappears.',
  technique: 'Image-sequence canvas scrub',
  theme: 'aether',
  status: 'live',
  meta: {
    title: 'Aether — a running shoe that disappears',
    description:
      'A 90-frame studio rotation drawn to canvas and driven by your scroll. Concept work by Adesh Shukla, demonstrating the Apple-pattern image sequence done to budget.',
  },
  hero: {
    eyebrow: 'Aether / Drop 01',
    headline: 'Nothing between you and the ground.',
    sub: 'One hundred and forty-two grams of engineered mesh, a carbon plate you feel only at toe-off, and no logo anywhere on the upper. Turn it over.',
  },
  scenes: [
    {
      id: 'sequence',
      mount: 'aether/sequence',
      headline: 'Three hundred and sixty degrees of nothing',
      body: 'A full rotation, frame by frame, at the speed you decide. Ninety WebP frames decoded to bitmaps and drawn to a canvas pinned for three viewport heights.',
      reducedMotion: 'Section un-pins. One representative frame is drawn and the canvas stops. Captions stack as a normal list.',
      fallback: 'Below 1024px or on a low-tier device the canvas never mounts. A poster image and the same three captions.',
    },
  ],
  credits: ['google-fonts-unbounded', 'google-fonts-inter'],
} satisfies Experience;

export const aetherPage = {
  specLine: '142 g · 4 mm drop · carbon plate · recycled knit upper',

  sequence: {
    /** Drawn from the brief: 90 frames across 300svh is ~30px per frame on a
     *  900px viewport, inside the 25–50px band. */
    frameCount: 90,
    pinHeight: '300svh',
    captions: [
      {
        id: 'upper',
        at: 0.15,
        text: 'The upper is one piece. No overlays, no stitched logo, no seam to rub at mile eighteen.',
      },
      {
        id: 'plate',
        at: 0.5,
        text: 'The plate runs three-quarter length. You will not notice it until the moment you push off, which is the only moment it is for.',
      },
      {
        id: 'outsole',
        at: 0.85,
        text: 'Four millimetres of drop and a flat outsole. It asks nothing of your stride and gives nothing back but the road.',
      },
    ] satisfies readonly Caption[],
    plate: {
      src: '/img/aether/poster.webp',
      alt: 'The Aether shoe, three-quarter view, lit against a seamless near-black backdrop.',
      width: 1600,
      height: 900,
      note: 'Frame ~30 of the rotation set. Render or source per docs/11-asset-sourcing.md §2.',
    } satisfies Plate,
  },

  stats: {
    heading: 'The numbers, without the adjectives',
    items: [
      { value: '142', unit: 'g', label: 'Mass, UK 9' },
      { value: '4', unit: 'mm', label: 'Heel-to-toe drop' },
      { value: '32', unit: 'mm', label: 'Stack, heel' },
      { value: '68', unit: '%', label: 'Recycled content, upper' },
      { value: '0', unit: '', label: 'Logos on the upper' },
      { value: '800', unit: 'km', label: 'Rated midsole life' },
    ],
  },

  materials: {
    heading: 'Knit, plate, nothing else',
    body: [
      'The upper is a single circular-knit tube with zones rather than panels: dense through the midfoot where it has to hold, open across the forefoot where it has to breathe. There is no glue in it. When it wears out, it is one material, which is the only honest way to make a shoe recyclable.',
      'Under it, a two-density foam and a plate that stops short of the heel. We tested a full-length plate and it made the shoe faster on paper and worse to run in. This is the version we would run in ourselves.',
    ],
    plate: {
      src: '/img/aether/macro-upper.webp',
      alt: 'Macro detail of the knitted upper, showing the density change across the midfoot.',
      width: 1600,
      height: 1200,
      note: 'Macro still, hard key light, seamless backdrop, graded to the theme accent.',
    } satisfies Plate,
  },

  colourways: {
    heading: 'Three, and only three',
    body: 'Each one is the same shoe. We are not going to pretend the colour changes how it runs.',
    options: [
      { id: 'void', name: 'Void', hint: 'Near-black upper, black plate, black outsole.' },
      { id: 'signal', name: 'Signal', hint: 'Bone upper, electric green plate, translucent outsole.' },
      { id: 'ash', name: 'Ash', hint: 'Warm grey upper, ivory plate, gum outsole.' },
    ],
  },

  spec: {
    heading: 'Specification',
    rows: [
      { label: 'Upper', value: 'Single-piece circular knit, 68% recycled PET' },
      { label: 'Midsole', value: 'Two-density supercritical foam' },
      { label: 'Plate', value: 'Three-quarter-length unidirectional carbon' },
      { label: 'Outsole', value: 'Abrasion rubber, 1.2 mm, forefoot and heel only' },
      { label: 'Drop', value: '4 mm (32 mm heel / 28 mm forefoot)' },
      { label: 'Mass', value: '142 g, UK 9' },
      { label: 'Sizing', value: 'UK 3–14, half sizes to 12' },
    ] satisfies readonly SpecRow[],
  },

  close: {
    heading: 'Drop 01',
    body: 'Two hundred pairs. No restock, no waiting list, no email capture.',
    price: '£185',
    date: 'Concept — no drop date, because there is no shoe.',
    cta: 'Reserve a pair',
  },
} as const;
