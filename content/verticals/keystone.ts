import type { Vertical } from '@/content/types';

/** Keystone Row — one property, sold properly. */
export const keystone = {
  slug: 'keystone',
  brand: 'Keystone Row',
  industry: 'Estate agency',
  premise:
    'A single-property page for an agency selling something worth more than a portal listing can carry. Built for the case where the photography is good and the portal compresses it into a 600px carousel.',
  theme: 'keystone',
  meta: {
    title: 'Keystone Row — an estate agency template',
    description:
      'An industry template: one property, a pinned room-by-room walkthrough, and a specification table that is real text. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Keystone Row / No. 14',
    headline: 'Four rooms, one staircase, [[forty years of light]].',
    sub: 'A 1930s end-terrace taken back to brick and rebuilt over two years. Two hundred and ten square metres, a south-west garden, and no through road.',
    cta: 'Arrange a viewing',
    plate: {
      src: '/img/keystone/hero-pass.webp',
      alt: 'An empty room with hardwood flooring and low sunlight falling across it.',
      width: 1600,
      height: 900,
      note: 'Pexels, graded by scripts/source-verticals.mjs. The route LCP image.',
    },
  },
  statement:
    'A buyer looks at eleven houses and remembers two. What they remember is never the photograph — it is the shape of the rooms and where the light comes from, and both of those live in the floorplan that most agencies publish as a low-resolution JPEG at the bottom of the page.',
  gallery: {
    heading: 'Room by room, at your pace',
    body: 'Every room, measured and photographed to one treatment, laid out as a numbered index rather than a carousel. A buyer comparing three houses is reading down a list, and a slideshow makes them click to do it.',
    frames: [
      {
        id: 'hall',
        src: '/img/keystone/room-01.webp',
        alt: 'A bright empty room with a wooden floor and a tall window.',
        label: 'Ground / Hall',
        heading: 'The hall runs the depth of the house',
        body: 'Original boards, lifted and relaid the other way up. The staircase was moved two metres north in 2019, which is what makes the back room work.',
      },
      {
        id: 'living',
        src: '/img/keystone/room-02.webp',
        alt: 'A living room with wooden flooring and simple furniture.',
        label: 'Ground / Living',
        heading: 'South-west, so it holds the light until eight',
        body: 'Five metres by four. The chimney breast is structural and stays; everything either side of it came out.',
      },
      {
        id: 'study',
        src: '/img/keystone/room-03.webp',
        alt: 'A room with deep blue walls, a wooden floor and a large window.',
        label: 'Ground / Study',
        heading: 'Was the dining room, now it is not',
        body: 'Small, dark on purpose, and the only room in the house with a door that closes properly. Wired for three sockets on its own circuit.',
      },
      {
        id: 'first',
        src: '/img/keystone/room-04.webp',
        alt: 'An armchair beside a window and a bare windowsill.',
        label: 'First / Principal',
        heading: 'One window, one seat, one view',
        body: 'The window was widened by 40cm under permitted development. The sill is deep enough to sit in, which is the sort of thing a floorplan cannot tell you.',
      },
      {
        id: 'second',
        src: '/img/keystone/room-05.webp',
        alt: 'A spacious room with an exposed brick wall and rustic boards.',
        label: 'Second / Loft',
        heading: 'Brick left where the plaster failed',
        body: 'A full dormer conversion signed off in 2021. Head height is 2.3m at the ridge and 1.6m at the eaves — measured, not estimated.',
      },
      {
        id: 'garden',
        src: '/img/keystone/hero-pass.webp',
        alt: 'An empty room with hardwood flooring and low sunlight falling across it.',
        label: 'Outside',
        heading: 'Eighteen metres, walled, west-facing',
        body: 'Brick wall on three sides, no overlooking above the first floor. The shed has power. There is no rear access, which suits some buyers and rules the house out for others.',
      },
    ],
  },
  stats: {
    heading: 'The particulars',
    items: [
      { value: '210', unit: 'm²', label: 'Internal floor area' },
      { value: '4', unit: '', label: 'Bedrooms' },
      { value: '18', unit: 'm', label: 'Garden, walled' },
      { value: '1934', unit: '', label: 'Built' },
      { value: '72', unit: '', label: 'EPC, band C' },
      { value: '8', unit: 'min', label: 'Walk to the station' },
    ],
  },
  rows: {
    heading: 'Every room, measured',
    body: 'Measured with a laser to the nearest centimetre and published as a table. A buyer comparing three houses is comparing numbers, and making them read those numbers off a photograph of a floorplan is how an agency loses the comparison.',
    columns: ['Room', 'Floor', 'Dimensions', 'Aspect'],
    items: [
      { id: 'k1', name: 'Hall', meta: 'Ground', detail: '7.10 × 1.95 m', price: 'N' },
      { id: 'k2', name: 'Living', meta: 'Ground', detail: '5.05 × 4.10 m', price: 'SW' },
      { id: 'k3', name: 'Kitchen / dining', meta: 'Ground', detail: '6.40 × 3.80 m', price: 'W' },
      { id: 'k4', name: 'Study', meta: 'Ground', detail: '3.10 × 2.65 m', price: 'N' },
      { id: 'k5', name: 'Principal bedroom', meta: 'First', detail: '4.90 × 3.95 m', price: 'SW' },
      { id: 'k6', name: 'Bedroom two', meta: 'First', detail: '3.85 × 3.10 m', price: 'W' },
      { id: 'k7', name: 'Bedroom three', meta: 'First', detail: '3.20 × 2.70 m', price: 'N' },
      { id: 'k8', name: 'Loft room', meta: 'Second', detail: '6.10 × 4.20 m', price: 'SW / NE' },
    ],
  },
  close: {
    heading: 'No. 14 Keystone Row',
    body: 'Freehold. No chain. Viewings Thursday evenings and Saturday mornings, thirty minutes each, one party at a time.',
    cta: 'Arrange a viewing',
  },
  adopt: [
    'Six room photographs, exposed and graded identically. Estate-agent photography is usually shot room by room on auto, which is why a listing looks like six different houses; one treatment fixes more than a better lens would.',
    'The measurements, as a real table. This is the content a buyer compares houses on and the content portals render as an image.',
    'The six headline figures — area, bedrooms, EPC, year, garden, station. These are the numbers that decide whether a viewing happens.',
    'A light theme. This one is cool and bright because an estate agency selling daylight should not open on a dark page.',
    'One drag-to-compare, on the room where the work shows most. It is a native range input, so the arrow keys work and a screen reader announces the position — a custom slider is a week of work to get wrong.',
  ],
  signature: 'room-wipe',
  credits: ['google-fonts-inter', 'pexels-keystone-photography'],
} satisfies Vertical;
