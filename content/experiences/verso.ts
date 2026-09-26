import type { Experience, SpecRow, Tier } from '@/content/types';

/** Verso — kinetic typography. Near-zero image payload: the fonts are the imagery. */
export const verso = {
  slug: 'verso',
  brand: 'Verso',
  tagline: 'Letters with a temper.',
  technique: 'Kinetic typography',
  theme: 'verso',
  status: 'live',
  meta: {
    title: 'Verso — an independent type foundry',
    description:
      'A specimen that reads itself: variable axes, line-break choreography and a glyph grid driven by native CSS scroll timelines. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Verso Type Foundry / Est. 2019',
    headline: 'Verso',
    sub: 'Six families, drawn slowly, for people who set text for a living. No subscriptions, no seat counting, no licence you need a lawyer to read.',
  },
  statement:
    'A typeface is not an image of letters. It is a set of decisions about rhythm that only shows itself at the size you will actually set it, in the language you will actually set it in, against the other faces you already own. Which is why a specimen has to be a thing you can drive.',
  /** A specimen ramp: the same face at seven sizes, each showing the amount of
   *  text that size is actually for. Real specimen sheets are built this way
   *  because a face that works at 12pt often falls apart at 120. */
  ramp: {
    heading: 'One face, seven sizes',
    body: 'A typeface is not one drawing. Set small it needs open counters and loose fitting; set large the same fitting reads as a gap you could park in. Each line below carries the tracking that size wants, which is why the numbers on the right are negative by the bottom.',
    rows: [
      { size: '12 pt', track: '+0.012em', text: 'Verso Type Foundry was set up in 2019 above a bookbinder in Leeds, and still shares the building with it. Six families, all of them started as commissions that the client eventually let us keep.' },
      { size: '18 pt', track: '+0.004em', text: 'Every licence is perpetual. We have never taken one away and we are not going to start.' },
      { size: '28 pt', track: '0', text: 'Trial fonts are the retail fonts, unhinted.' },
      { size: '44 pt', track: '-0.012em', text: 'Set it before you buy it.' },
      { size: '72 pt', track: '-0.022em', text: 'Seven weights.' },
      { size: '120 pt', track: '-0.036em', text: 'Verso.' },
    ],
  },
  scenes: [
    {
      id: 'specimen',
      mount: 'verso/specimen',
      headline: 'One word, every weight',
      body: 'A single display word pinned for 180svh while the scroll drives its weight axis from Regular to Black, with a live numeric readout.',
      reducedMotion: 'No pin. The word sits at its mid weight. The full weight list is below it as text either way.',
      fallback: 'Identical — this is one CSS property on one element and costs nothing on any device.',
    },
    {
      id: 'linebreak',
      mount: 'verso/linebreak',
      headline: 'Line-break choreography',
      body: 'A paragraph re-split on resize and after fonts load, each line rising out of its own mask 80 milliseconds after the one above it.',
      reducedMotion: 'SplitText is never applied. The paragraph renders as plain, final text.',
      fallback: 'Identical.',
    },
  ],
  credits: ['google-fonts-playfair-display', 'google-fonts-newsreader'],
} satisfies Experience;

export const versoPage = {
  specimen: {
    heading: 'The weight axis',
    word: 'Temper',
    body: 'Verso Display carries a continuous weight axis from 400 to 900 in a single file. Every value in between is a real instance, not six static cuts pretending to be a family — scroll, and watch it move through all of them.',
    /** The real axis of the face on this page. The readout shows these values. */
    axis: { min: 400, max: 900, rest: 650 },
    weights: [
      { label: 'Regular', value: '400' },
      { label: 'Medium', value: '500' },
      { label: 'Semibold', value: '600' },
      { label: 'Bold', value: '700' },
      { label: 'Extrabold', value: '800' },
      { label: 'Black', value: '900' },
    ],
  },

  linebreak: {
    heading: 'Set for reading, not for looking',
    paragraph:
      'A text face earns its keep in the third paragraph, not the first line. Verso Text was drawn at 10 point on uncoated stock and only afterwards checked at display sizes, which is the opposite of how most families are made and the reason this one holds its colour down a long column. The italic is a true italic, redrawn rather than sloped, and it is narrow enough that a citation does not blow out the measure.',
  },

  glyphs: {
    heading: 'Character set',
    body: 'Latin Extended-A, 934 glyphs per style, with small caps, three figure sets, and fractions that were drawn rather than synthesised.',
    sample: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&@?!£$€',
  },

  spreads: {
    heading: 'In use',
    items: [
      {
        id: 'review',
        kicker: 'Quarterly review',
        headline: 'The long and the short of it',
        standfirst:
          'Display at 96 point over text at 10, in two columns, with the italic doing the work of a subheading.',
        size: 'Display 96 / Text 10',
      },
      {
        id: 'catalogue',
        kicker: 'Exhibition catalogue',
        headline: 'Objects, arranged',
        standfirst:
          'All-caps display with wide tracking against a single column of text set ragged right at 11 point.',
        size: 'Display 48 / Text 11',
      },
      {
        id: 'report',
        kicker: 'Annual report',
        headline: 'Figures that behave',
        standfirst:
          'Tabular lining figures in the tables, oldstyle in the running text, and nobody has to think about it.',
        size: 'Text 9 / Tabular 9',
      },
    ],
  },

  marquee: {
    heading: 'Sample settings',
    samples: [
      'Handgloves at ninety-six point',
      'The quick brown fox, set ragged right',
      'ÆSTHETIC JUDGEMENT, TRACKED WIDE',
      'Figures: 0123456789 lining, 0123456789 oldstyle',
      'A true italic, not a slope',
    ],
  },

  catalogue: {
    heading: 'The catalogue',
    body: 'Six families. Every one ships variable and static, with the same licence.',
    rows: [
      { label: 'Verso Display', value: 'Variable 400–900, wght, plus italic' },
      { label: 'Verso Text', value: 'Variable 300–700, wght, plus true italic' },
      { label: 'Verso Mono', value: 'Five static weights, no italic' },
      { label: 'Verso Grotesk', value: 'Variable 200–800, wght + wdth' },
      { label: 'Verso Stencil', value: 'Three static weights' },
      { label: 'Verso Inline', value: 'One weight, display only' },
    ] satisfies readonly SpecRow[],
  },

  licensing: {
    heading: 'Licensing',
    body: 'Buy it once. Use it until you stop.',
    tiers: [
      {
        name: 'Desktop',
        price: '£60',
        note: 'per family, perpetual',
        features: ['Unlimited seats in one studio', 'Print and static artwork', 'No renewal, ever'],
      },
      {
        name: 'Studio',
        price: '£220',
        note: 'per family, perpetual',
        features: [
          'Everything in Desktop',
          'Web fonts, unlimited pageviews',
          'App and ebook embedding',
          'Client artwork included',
        ],
        highlighted: true,
      },
      {
        name: 'Broadcast',
        price: 'Ask',
        note: 'per production',
        features: ['Everything in Studio', 'Film and broadcast titling', 'Logotype modification rights'],
      },
    ] satisfies readonly Tier[],
  },

  close: {
    heading: 'Verso Type Foundry',
    body: 'Drawn in Bristol. Released when they are finished and not before.',
    cta: 'Buy the catalogue',
  },
} as const;
