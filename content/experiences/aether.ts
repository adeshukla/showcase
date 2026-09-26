import type { Caption, Experience, Plate, SpecRow } from '@/content/types';

/**
 * Aether — image-sequence canvas scrub.
 * `aether` is the hub + SEO contract. `aetherPage` is the page copy; the page
 * component is a bespoke renderer, not a generic one (docs/02-architecture.md §2).
 */
export const aether = {
  slug: 'aether',
  brand: 'Aether',
  tagline: 'A high-top that disappears.',
  technique: 'Image-sequence canvas scrub',
  theme: 'aether',
  status: 'live',
  meta: {
    title: 'Aether — a high-top that disappears',
    description:
      'A 90-frame studio turntable, rendered in 3D, drawn to canvas and driven by your scroll. Concept work by Adesh Shukla, demonstrating the Apple-pattern image sequence done to budget.',
  },
  hero: {
    eyebrow: 'Aether / Drop 01',
    headline: 'Nothing between you and [[the ground]].',
    sub: 'A canvas high-top with an unlined collar, a vulcanised sole, and no logo anywhere on it. Two hundred and sixty grams. Turn it over.',
  },
  statement:
    'A shoe is photographed from eight angles and sold from one. The thing a runner actually wants to know — what happens to the sole when it lands, where the plate flexes, how much of the upper is holding anything — is a rotation, not a photograph. So this page turns the shoe instead of showing it.',
  scenes: [
    {
      id: 'sequence',
      mount: 'aether/sequence',
      headline: 'Three hundred and sixty degrees of nothing',
      body: 'A full rotation, frame by frame, at the speed you decide. Ninety frames rendered from a 3D scene, decoded to bitmaps and drawn to a canvas pinned for three viewport heights.',
      reducedMotion: 'Section un-pins. One representative frame is drawn and the canvas stops. Captions stack as a normal list.',
      fallback: 'Below 1024px or on a low-tier device the canvas never mounts. A poster image and the same three captions.',
    },
  ],
  credits: ['google-fonts-unbounded', 'google-fonts-inter', 'poly-aether-sneaker-model'],
} satisfies Experience;

export const aetherPage = {
  specLine: '260 g · 8 mm drop · vulcanised sole · unlined canvas upper',

  sequence: {
    /** Drawn from the brief: 90 frames across 300svh is ~30px per frame on a
     *  900px viewport, inside the 25–50px band. */
    frameCount: 90,
    pinHeight: '300svh',
    captions: [
      {
        id: 'upper',
        at: 0.15,
        text: 'One piece of canvas, unlined. No overlays, no stitched logo, no seam to rub at the ankle.',
      },
      {
        id: 'plate',
        at: 0.5,
        text: 'Seven eyelets, set in anodised aluminium. They are the only metal on the shoe and the only colour.',
      },
      {
        id: 'outsole',
        at: 0.85,
        text: 'A vulcanised sole, bonded rather than glued, so the one part that wears can be replaced without the shoe falling apart.'
      },
    ] satisfies readonly Caption[],
    plate: {
      src: '/img/aether/poster.webp',
      alt: 'The Aether high-top, three-quarter view, lit against a seamless near-black backdrop.',
      width: 1600,
      height: 900,
      note: 'Frame 11 of the rendered turntable (scripts/render-aether-sequence.mjs).',
    } satisfies Plate,
  },

  stats: {
    heading: 'The numbers, without the adjectives',
    items: [
      { value: '260', unit: 'g', label: 'Mass, UK 9' },
      { value: '8', unit: 'mm', label: 'Heel-to-toe drop' },
      { value: '7', unit: '', label: 'Eyelets per side' },
      { value: '68', unit: '%', label: 'Organic cotton, upper' },
      { value: '0', unit: '', label: 'Logos on the upper' },
      { value: '1', unit: '', label: 'Resoleable, by any cobbler' },
    ],
  },

  materials: {
    heading: 'Canvas, rubber, nothing else',
    body: [
      'The upper is one piece of 12oz organic canvas, unlined, cut so the only seam runs up the heel. It softens in a fortnight and keeps its shape for years, which is the whole argument for canvas over anything technical.',
      'Under it, a vulcanised rubber sole — heat-bonded rather than glued, which is slower to make and considerably harder to pull apart. When the outsole finally goes, a cobbler can replace it. That is not true of most shoes you can buy this year.',
    ],
    plate: {
      src: '/img/aether/macro-upper.webp',
      alt: 'Macro detail of the canvas upper where it meets the vulcanised sole.',
      width: 1600,
      height: 1200,
      note: 'Macro still, hard key light, seamless backdrop, graded to the theme accent.',
    } satisfies Plate,
  },

  colourways: {
    heading: 'Three, and only three',
    body: 'Each one is the same shoe. We are not going to pretend the colour changes how it wears.',
    options: [
      { id: 'void', name: 'Void', hint: 'Near-black canvas, bone laces, green eyelets.' },
      { id: 'signal', name: 'Signal', hint: 'Bone canvas, green eyelets, translucent sole.' },
      { id: 'ash', name: 'Ash', hint: 'Warm grey canvas, ivory laces, gum sole.' },
    ],
  },

  spec: {
    heading: 'Specification',
    rows: [
      { label: 'Upper', value: 'One-piece 12oz organic canvas, unlined' },
      { label: 'Eyelets', value: 'Anodised aluminium, seven per side' },
      { label: 'Sole', value: 'Vulcanised natural rubber, heat-bonded' },
      { label: 'Outsole', value: 'Abrasion rubber, 3 mm, full length' },
      { label: 'Drop', value: '8 mm (22 mm heel / 14 mm forefoot)' },
      { label: 'Mass', value: '260 g, UK 9' },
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
