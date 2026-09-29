import type { Vertical } from '@/content/types';

/**
 * Sillage — an independent perfume house.
 *
 * (Sillage is the trail a fragrance leaves in a room after the wearer has
 * left it. It is the word the trade uses for the thing it actually sells.)
 *
 * The technique and the trade were chosen together, as everywhere else on
 * this site. A fragrance is three materials that arrive at different speeds
 * and merge into one thing you cannot separate again — which is precisely
 * what a signed-distance field does when you smooth-union three spheres. The
 * scene is not a picture of the product; it is the product's own structure,
 * running.
 */
export const sillage = {
  slug: 'sillage',
  brand: 'Sillage',
  industry: 'Perfumery',
  premise:
    'Forty litres a year, made in one room. Built for the case where the product cannot be photographed, cannot be sampled through a screen, and is bought almost entirely on the strength of how it is described — so the description has to carry the whole page.',
  theme: 'sillage',
  meta: {
    title: 'Sillage — a perfume house template',
    description:
      'An industry template for a product you cannot see: three notes merging in a raymarched distance field under your scroll, an evaporation curve, a fragrance pyramid and a materials index. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Sillage / Est. 2019 / Forty litres a year',
    headline: 'Nothing here can be shown to you.',
    sub: 'A fragrance has no surface. Photograph the bottle and you have photographed glass; describe the bottle and you have described a shape nobody is buying. What is actually for sale is three materials arriving at different speeds over about nine hours, so that is what this page draws.',
    cta: 'Order a sample set',
  },
  statement:
    'A perfume is not a smell. It is a sequence: something bright that is gone in twenty minutes, something the bright thing was hiding, and something underneath that is still there tomorrow on the collar of your coat. Every decision in this room is about the handover between those three.',
  /** The signature: three notes as three distance fields, merging. */
  field: {
    heading: 'Three materials, one accord',
    body: 'Scroll, and the three notes close. They begin as separate materials with hard edges between them — which is what a badly built fragrance smells like, three good things arriving in sequence — and end as one surface with no seam you can point at. That merge is the entire craft, and it is the only part of it a screen can show you.',
    notes: [
      { id: 'n1', at: 0.08, text: 'Top. Bergamot, pink pepper, a little cardamom. Twenty minutes, and its real job is to make the first ten seconds worth staying for.' },
      { id: 'n2', at: 0.46, text: 'Heart. Iris butter and a jasmine base. It has already started before the top has finished, which is why there is no moment where the fragrance is between things.' },
      { id: 'n3', at: 0.84, text: 'Base. Sandalwood, ambrette, a trace of labdanum. Still legible at nine hours, and the only part anyone else in the room will describe back to you.' },
    ],
    alt: 'Three smooth forms merging into one continuous chrome-like surface on a pale ground.',
  },
  /** The pyramid, by proportion of the oil. Real perfumery proportions. */
  pyramid: {
    heading: 'What is in it, by weight',
    body: 'The proportions below are of the concentrate, not the bottle — the bottle is mostly alcohol. Top notes are a small fraction of the formula and almost all of the first impression, which is the oldest unfair trade in this business.',
    tiers: [
      {
        id: 't1',
        tier: 'Top',
        share: 17,
        holds: '20 minutes',
        materials: ['Bergamot, Calabria', 'Pink pepper CO₂', 'Cardamom, Guatemala', 'Grapefruit peel'],
        note: 'Volatile, expensive per hour of wear, and the reason a sample sprayed in a shop tells you almost nothing.',
      },
      {
        id: 't2',
        tier: 'Heart',
        share: 41,
        holds: '4 hours',
        materials: ['Iris butter, Florence', 'Jasmine sambac absolute', 'Orris concrete', 'Violet leaf'],
        note: 'The largest share and the hardest to get right. Iris butter alone is most of the formula cost.',
      },
      {
        id: 't3',
        tier: 'Base',
        share: 42,
        holds: '9 hours +',
        materials: ['Sandalwood, Australian', 'Ambrette seed', 'Labdanum absolute', 'Vetiver, Haiti'],
        note: 'Heavy, cheap by the gram, and the only part of the formula that is still doing anything by the evening.',
      },
    ],
  },
  /** How the three notes actually decay. Percent of initial intensity. */
  decay: {
    heading: 'Nine hours, drawn',
    body: 'Measured on a blotter at twenty-one degrees, which is not a wrist and does not have your skin chemistry on it. The shape is right even where the hours are not: the top has gone before you have left the house, the heart carries the working day, and the base is what your coat smells of on Thursday.',
    /** Hours across the bottom. */
    hours: [0, 0.5, 1, 2, 3, 4, 6, 9, 12],
    series: [
      { id: 'd1', label: 'Top', values: [100, 62, 31, 9, 3, 1, 0, 0, 0] },
      { id: 'd2', label: 'Heart', values: [22, 71, 92, 100, 88, 71, 38, 12, 4] },
      { id: 'd3', label: 'Base', values: [8, 21, 34, 55, 68, 78, 85, 74, 58] },
    ],
  },
  /** An index, set like the back of a book. */
  materials: {
    heading: 'Index of materials',
    body: 'Forty-one materials in the house, of which these are the ones that decide what anything costs. Prices are per kilogram of the material as bought, not per kilogram of finished perfume.',
    items: [
      { id: 'mt1', name: 'Ambrette seed absolute', origin: 'Ecuador', price: '£4,100' },
      { id: 'mt2', name: 'Bergamot, Calabria', origin: 'Italy', price: '£118' },
      { id: 'mt3', name: 'Cardamom CO₂', origin: 'Guatemala', price: '£290' },
      { id: 'mt4', name: 'Iris butter, 8% irone', origin: 'Italy', price: '£62,000' },
      { id: 'mt5', name: 'Jasmine sambac absolute', origin: 'India', price: '£3,850' },
      { id: 'mt6', name: 'Labdanum absolute', origin: 'Spain', price: '£420' },
      { id: 'mt7', name: 'Orris concrete', origin: 'Italy', price: '£18,400' },
      { id: 'mt8', name: 'Pink pepper CO₂', origin: 'Peru', price: '£310' },
      { id: 'mt9', name: 'Sandalwood oil', origin: 'Australia', price: '£2,200' },
      { id: 'mt10', name: 'Vetiver, Haiti', origin: 'Haiti', price: '£680' },
      { id: 'mt11', name: 'Violet leaf absolute', origin: 'Egypt', price: '£1,950' },
    ],
  },
  stats: {
    heading: 'The house',
    items: [
      { value: '41', unit: '', label: 'Materials in the house' },
      { value: '22', unit: '%', label: 'Oil, extrait strength' },
      { value: '9', unit: ' hr', label: 'Base still legible' },
      { value: '40', unit: ' L', label: 'Made per year' },
    ],
  },
  rows: {
    heading: 'The collection',
    body: 'Five, and there will not be a sixth this year. Everything is extrait strength because we do not make a weaker version of something to sell it cheaper — if a fragrance needs to cost less, it needs fewer expensive materials in it, and that is a different fragrance.',
    columns: ['Fragrance', 'Family', 'Size', 'Price'],
    items: [
      { id: 'f1', name: 'Sillage 01 · Cold Iris', meta: 'Floral, powdery', detail: '30 ml extrait', price: '£210' },
      { id: 'f2', name: 'Sillage 02 · Ambrette', meta: 'Musky, clean', detail: '30 ml extrait', price: '£185' },
      { id: 'f3', name: 'Sillage 03 · Bitter Orange', meta: 'Citrus, resinous', detail: '30 ml extrait', price: '£165' },
      { id: 'f4', name: 'Sillage 04 · Labdanum', meta: 'Amber, smoky', detail: '30 ml extrait', price: '£195' },
      { id: 'f5', name: 'Sample set, all five', meta: '—', detail: '5 × 2 ml', price: '£28' },
    ],
  },
  close: {
    heading: 'Buy the samples first. We would rather not sell you the bottle.',
    body: 'Nobody should spend two hundred pounds on a smell they have met once, in a shop, on paper, for ninety seconds. The sample set is five two-millilitre sprays and the cost of it comes off the first bottle, which makes it free if you buy one and cheap if you do not.',
    cta: 'Order a sample set',
  },
  adopt: [
    'The merging field is one shader and three positions. Anything sold as a blend of parts — a coffee, a whisky, a paint, an alloy — has this section already and does not know it.',
    'The pyramid, the curve and the index are three ways of saying the same thing to three different readers: the browser, the sceptic and the buyer who already knows what irone costs.',
    'Every price, material and figure here is invented, and Sillage does not exist. Nothing on this page can be bought.',
  ],
  credits: [],
  signature: 'distance-field',
} as const satisfies Vertical;
