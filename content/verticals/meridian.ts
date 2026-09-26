import type { Vertical } from '@/content/types';

/**
 * Meridian — a small guided-walking operator running one route, six days.
 *
 * The thing a walker actually wants before they book is the *line on the map*:
 * where it goes, how far each day is, and how much of it is up. Almost every
 * operator's site buries that behind a gallery and a booking form, because a
 * map is hard and a carousel is not. The route is therefore the signature here,
 * and it is drawn rather than photographed.
 */
export const meridian = {
  slug: 'meridian',
  brand: 'Meridian Routes',
  industry: 'Travel and tours',
  premise:
    'An operator with one route and twelve departures a year. Built for the case where the product is a line on a map and a set of dates, and the customer has one question — where does it actually go — that a gallery of mountains cannot answer.',
  theme: 'meridian',
  meta: {
    title: 'Meridian Routes — a travel and tours template',
    description:
      'An industry template: a six-day high route drawn on a map as you scroll, a day-by-day schedule linked to it, and the dates as real text. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Meridian Routes / One route, twelve departures',
    headline: 'Six days on the [[high line]], sleeping in huts.',
    sub: 'Eighty-four kilometres and 5,400 metres of ascent between two valleys, carrying a day pack. No camping, no support vehicle, and a group of eight because nine does not fit in the small refuge on night four.',
    cta: 'See the route',
    plate: {
      src: '/img/meridian/hero-pass.webp',
      alt: 'A stony ridge path winding between high rock towers.',
      width: 1600,
      height: 900,
      note: 'Pexels, graded by scripts/source-verticals.mjs. The route LCP image.',
    },
  },
  statement:
    'A walking holiday is a line on a map. Everything else — the hut, the dinner, the bag moved forward to the next valley — is logistics, and logistics is not why anyone books. So the line is the first thing on this page, drawn rather than described, and the last thing we would ever put behind a form.',
  legs: [
    {
      id: 'l1',
      day: 'Day one',
      place: 'Col du Bonhomme',
      detail: 'Valley floor to the first col. Eleven kilometres, a thousand up, all of it on a made path.',
      ascent: '+1,010 m',
      x: 10,
      y: 66,
    },
    {
      id: 'l2',
      day: 'Day two',
      place: 'Refuge de la Croix',
      detail: 'The long traverse. Little height gained and the most ground covered — sixteen kilometres of contouring.',
      ascent: '+430 m',
      x: 26,
      y: 51,
    },
    {
      id: 'l3',
      day: 'Day three',
      place: 'Lac Vert',
      detail: 'Down four hundred metres to the lake, then up the other side in the afternoon. The short day, deliberately.',
      ascent: '+680 m',
      x: 41,
      y: 60,
    },
    {
      id: 'l4',
      day: 'Day four',
      place: 'Brèche du Nord',
      detail: 'The high point, at 2,940 m. Cabled for thirty metres near the top. Turned back twice in eleven years.',
      ascent: '+1,240 m',
      x: 57,
      y: 33,
    },
    {
      id: 'l5',
      day: 'Day five',
      place: 'Cabane d’Orny',
      detail: 'Off the crest and onto the glacier shelf. Crampons carried, rarely worn before late September.',
      ascent: '+890 m',
      x: 72,
      y: 45,
    },
    {
      id: 'l6',
      day: 'Day six',
      place: 'Val Ferret',
      detail: 'Fifteen kilometres down to the valley and the bus. Knees, not lungs.',
      ascent: '+150 m',
      x: 88,
      y: 24,
    },
  ],
  gallery: {
    heading: 'Where you sleep',
    body: 'Four refuges and one hotel. Bunk rooms of six to fourteen, dinner at seven whether you are in or not, and no charging points above the second night.',
    frames: [
      {
        id: 'h1',
        src: '/img/meridian/leg-02.webp',
        alt: 'A broad track across an open plateau under a clear sky.',
        label: 'Night one',
        heading: 'Refuge du Plan, 1,820 m',
        body: 'The largest and the least interesting. Forty beds, a road behind it, and the only night you could walk out if you changed your mind.',
      },
      {
        id: 'h2',
        src: '/img/meridian/leg-04.webp',
        alt: 'A path on a green ridge with cloud rolling over the spur.',
        label: 'Night three',
        heading: 'Refuge de la Croix, 2,340 m',
        body: 'Fourteen bunks in one room and a guardian who has run it for twenty-two seasons. Bring earplugs; we are not being funny.',
      },
      {
        id: 'h3',
        src: '/img/meridian/leg-06.webp',
        alt: 'A weathered log fence on a ridge above a sea of cloud.',
        label: 'Night five',
        heading: 'Cabane d’Orny, 2,690 m',
        body: 'The small one, and the reason the group is eight. Above the cloud more nights than not, which is worth the climb on its own.',
      },
    ],
  },
  stats: {
    heading: 'The route in figures',
    items: [
      { value: '84', unit: 'km', label: 'Total distance' },
      { value: '5,400', unit: 'm', label: 'Total ascent' },
      { value: '2,940', unit: 'm', label: 'High point' },
      { value: '8', unit: '', label: 'Walkers, maximum' },
    ],
  },
  rows: {
    heading: 'Departures',
    body: 'Twelve a year, June to September. The June dates cross more snow and see fewer people; September is drier and the huts are quieter after the first week.',
    columns: ['Departure', 'Dates', 'Status', 'Price'],
    items: [
      { id: 'd1', name: 'June 14', meta: 'Early season', detail: 'Snow on the Brèche · axe provided', price: '£1,240' },
      { id: 'd2', name: 'June 28', meta: 'Early season', detail: 'Two places left', price: '£1,240' },
      { id: 'd3', name: 'July 12', meta: 'High season', detail: 'Full', price: '£1,390' },
      { id: 'd4', name: 'July 26', meta: 'High season', detail: 'Full', price: '£1,390' },
      { id: 'd5', name: 'August 09', meta: 'High season', detail: 'Four places', price: '£1,390' },
      { id: 'd6', name: 'August 23', meta: 'High season', detail: 'Six places', price: '£1,390' },
      { id: 'd7', name: 'September 06', meta: 'Late season', detail: 'Driest fortnight of the year', price: '£1,290' },
      { id: 'd8', name: 'September 20', meta: 'Late season', detail: 'Last departure · huts close the 28th', price: '£1,190' },
    ],
  },
  close: {
    heading: 'Before you book, read the fourth day again',
    body: 'It is the one that decides whether this route is for you: eleven hundred metres of ascent, a cabled section, and no way off the ridge between the two huts. Everything either side of it is a walk.',
    cta: 'Ask us about day four',
  },
  adopt: [
    'The map is authored as percentages of its own box, so a different route is eight numbers, not a new drawing.',
    'Swap the six legs for six stops on a city tour, six sites on a dig, or six breweries — the component does not know it is a mountain.',
    'Every price, date, refuge and place name here is invented. Nothing on this page can be booked.',
  ],
  credits: ['pexels-meridian-photography'],
  signature: 'route-draw',
} as const satisfies Vertical;
