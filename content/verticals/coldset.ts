import type { Vertical } from '@/content/types';

/**
 * Coldset — a one-man steel bicycle frame shop.
 *
 * (Cold-setting is bending a finished rear triangle by hand to bring it back
 * into alignment. It is the last thing that happens before paint and the
 * thing nobody outside the trade has heard of.)
 *
 * **Why this trade.** Every other page on this site shows you something. This
 * one has to let you *change* something, because a bespoke frame is not a
 * product with a photograph — it is a set of numbers argued over for six
 * weeks, and the only honest way to sell it is to hand the reader the
 * numbers and let them move them.
 *
 * So one drawing runs the whole page and four separate sections drive it: the
 * fit sliders resize it, the geometry sliders reshape it, the tube set
 * redraws its walls, and the paint section repaints it. The reader meets the
 * same object four times and is taught to read it differently each time.
 */
export const coldset = {
  slug: 'coldset',
  brand: 'Coldset',
  industry: 'Steel frame building',
  premise:
    'One builder, eighteen frames a year, everything brazed by hand. Built for the case where the product does not exist until it is ordered, every buyer is really buying a set of numbers, and no photograph of a finished object can answer the only question they have — what would mine be like?',
  theme: 'coldset',
  meta: {
    title: 'Coldset — a frame builder template',
    description:
      'An industry template you can actually operate: sliders that resize and reshape one live frame drawing, a tube set that redraws its own walls, a paint bench, and a mitre brazed in WebGL under your scroll. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Coldset / Frame 218 / Brazed in Sheffield',
    headline: 'Nobody buys a photograph of a frame.',
    sub: 'They buy seven numbers and a promise about how it will feel at sixty kilometres. So this page is the numbers, and every one of them is yours to move.',
    cta: 'Join the list',
  },
  statement:
    'A frame is the only thing you own that is built around your own body and then has to last twenty years without being adjustable. Get the fit wrong by ten millimetres and you will feel it every single ride, and no component you bolt to it afterwards will fix it.',
  /** The fit calculator. Real formulae; the sizes are ours. */
  fit: {
    heading: 'Start with the body, not the bike',
    body: 'Two measurements decide almost everything. Move them. The drawing is not a picture of a frame in a catalogue — it is being rebuilt underneath you, and the seat post grows and shrinks because your saddle height is a number and not a preference.',
    /** Centimetres. */
    height: { min: 150, max: 200, step: 1, initial: 178 },
    inseam: { min: 68, max: 96, step: 1, initial: 84 },
    note: 'Saddle height is inseam × 0.883, measured from the centre of the bottom bracket to the top of the saddle. It is a hundred-year-old rule of thumb and it is right to within about five millimetres for almost everybody.',
  },
  /** The geometry bench. Every slider changes the same drawing. */
  geometry: {
    heading: 'Now argue about the angles',
    body: 'Three numbers and the bike becomes a different bike. Trail is computed from the head angle and the fork offset and is the single best predictor of how a frame steers — under 50 mm it is quick and nervous, over 65 mm it tracks straight and resists being turned. The dot moves as you do.',
    presets: [
      { id: 'road', label: 'Road', head: 73, reach: 388, chainstay: 410, offset: 47 },
      { id: 'gravel', label: 'Gravel', head: 71, reach: 396, chainstay: 432, offset: 52 },
      { id: 'track', label: 'Track', head: 74.5, reach: 382, chainstay: 396, offset: 38 },
      { id: 'tour', label: 'Touring', head: 71.5, reach: 380, chainstay: 445, offset: 55 },
    ],
    head: { min: 68, max: 76, step: 0.5, initial: 73 },
    reach: { min: 360, max: 420, step: 2, initial: 388 },
    chainstay: { min: 390, max: 450, step: 2, initial: 410 },
  },
  /** The signature: a mitre, cut and brazed, in WebGL. */
  mitre: {
    heading: 'The joint is the whole job',
    body: 'A tube meeting another tube does not cut square — it cuts as a saddle, a curve in three dimensions that is different for every angle and every pair of diameters. Get it wrong by two tenths of a millimetre and the joint is a gap full of brass. Scroll to cut one and braze it.',
    captions: [
      { id: 'm1', at: 0.1, text: 'The cut. The end of the down tube is a saddle curve, not a circle — its shape comes from the head tube it has to sit against and the angle it meets it at.' },
      { id: 'm2', at: 0.45, text: 'Six hundred and fifty degrees. Silver flows at a lower temperature than brass and pulls itself into the joint by capillary action, which is why the gap has to be four hundredths of a millimetre.' },
      { id: 'm3', at: 0.82, text: 'Cooled, and the fillet is filed back until the joint looks like the tube grew that way. This is about two hours per joint and it is most of what you are paying for.' },
    ],
    alt: 'A steel down tube mitred to a head tube, heating to orange at the joint as a brazed fillet forms around it.',
  },
  /** Tube sets. Wall thicknesses are the butted profile in millimetres. */
  tubes: {
    heading: 'What it is made of',
    body: 'Every tube here is butted — thicker at the ends where the heat and the load go, thinner in the middle where neither does. The section below is drawn to scale, so the difference between a workhorse and a featherweight is a tenth of a millimetre you can see.',
    items: [
      { id: 't1', name: 'CS-4 cromoly', wall: [0.9, 0.6, 0.9], grams: 1980, extra: 0, note: 'The default, and what most of these frames are. Forgiving to braze, unbothered by winter, and cheap enough to be worth repairing after an argument with a car.' },
      { id: 't2', name: 'CS-7 air-hardening', wall: [0.8, 0.5, 0.8], grams: 1760, extra: 340, note: 'Gets harder in the heat-affected zone as it cools instead of softer, so the joint ends up stronger than the tube either side of it.' },
      { id: 't3', name: 'CS-6 oversize', wall: [0.7, 0.45, 0.7], grams: 1690, extra: 210, note: 'Bigger diameters, thinner walls. Noticeably stiffer under a sprint and much less tolerant of a dent — this is the one that does not like being leaned on a railing.' },
      { id: 't4', name: 'CS-9 stainless', wall: [0.7, 0.4, 0.7], grams: 1840, extra: 1150, note: 'Never painted and never rusts. Eats files, eats saw blades, eats a working week, and is the only frame here that still looks new after a decade of salt.' },
    ],
  },
  /** The paint bench. */
  paint: {
    heading: 'And then the part everyone actually chooses on',
    body: 'Six weeks of measuring and mitring, and every single customer spends longer on this section than on the other three put together. We have stopped pretending to mind.',
    finishes: [
      { id: 'p1', name: 'Oxblood', main: '#6d1b23', accent: '#e8dcc8' },
      { id: 'p2', name: 'Works orange', main: '#c8551d', accent: '#1d1c1a' },
      { id: 'p3', name: 'Pewter flake', main: '#6e737a', accent: '#c9ced6' },
      { id: 'p4', name: 'Racing green', main: '#1f3d2e', accent: '#c8a94e' },
      { id: 'p5', name: 'Bare, lacquered', main: '#8d8377', accent: '#5b5348' },
      { id: 'p6', name: 'Post box', main: '#a81f1f', accent: '#f2ece1' },
    ],
  },
  stats: {
    heading: 'The shop',
    items: [
      { value: '18', unit: '', label: 'Frames a year' },
      { value: '0.3', unit: ' mm', label: 'Alignment tolerance' },
      { value: '650', unit: ' °C', label: 'Silver braze' },
      { value: '7', unit: ' mo', label: 'Current wait' },
    ],
  },
  rows: {
    heading: 'What it costs and how long you wait',
    body: 'The wait is the honest part of the price. There is one of me, a frame takes about fifty hours of bench time, and I will not take a deposit for a slot I cannot see from here.',
    columns: ['Build', 'Tube set', 'Bench time', 'From'],
    items: [
      { id: 'b1', name: 'Frame only', meta: 'CS-4', detail: '38 hours', price: '£2,450' },
      { id: 'b2', name: 'Frame and fork', meta: 'CS-4', detail: '52 hours', price: '£3,100' },
      { id: 'b3', name: 'Frame and fork, air-hardening', meta: 'CS-7', detail: '54 hours', price: '£3,440' },
      { id: 'b4', name: 'Stainless, frame and fork', meta: 'CS-9', detail: '71 hours', price: '£4,600' },
      { id: 'b5', name: 'Repair, replace one tube', meta: 'any', detail: '9 hours', price: '£520' },
      { id: 'b6', name: 'Cold-set and realign only', meta: '—', detail: '3 hours', price: '£180' },
    ],
  },
  close: {
    heading: 'Send me your inseam before you send me a mood board',
    body: 'Every conversation that went wrong started with a picture of somebody else’s bike. Every one that went right started with two measurements and an honest answer about how far you actually ride. The drawing above is already most of a first email.',
    cta: 'Start with the numbers',
  },
  adopt: [
    'One drawing, four control panels. Any business selling something configured rather than stocked — a kitchen, a gate, a hearing aid, a wheelchair — has this page and is currently using a photo gallery instead.',
    'Every control is a native input, so the whole page works on a keyboard, works at 200% zoom, and works before the JavaScript arrives.',
    'Every price, tube set and figure here is invented, and Coldset does not exist. Nothing on this page can be ordered.',
  ],
  credits: [],
  signature: 'mitre-braze',
} as const satisfies Vertical;
