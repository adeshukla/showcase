import type { Vertical } from '@/content/types';

/**
 * Nocturne — a 400-capacity live music venue.
 *
 * The one page here with **no photography at all**. That is the brief, not a
 * shortcut: a venue's own visual language is the poster, a poster is type, and
 * a gig listing site that leans on stock crowd shots looks like every other
 * gig listing site. Everything on this page is set, which also means every act
 * name is indexable text instead of a picture of a word.
 */
export const nocturne = {
  slug: 'nocturne',
  brand: 'Nocturne',
  industry: 'Live music venue',
  premise:
    'A four-hundred-capacity room with four gigs a week and no marketing department. Built for the case where the thing being sold is a date and a name, the artwork budget is nil, and a page of stock crowd photography would make it look like a chain.',
  theme: 'nocturne',
  meta: {
    title: 'Nocturne — a live music venue template',
    description:
      'An industry template built entirely out of type: a scroll-driven poster wall, a running order, and a listing where the lineup is the layout. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Nocturne / Arch 12, under the viaduct',
    headline: 'Four hundred people, [[eleven feet]] from the band.',
    sub: 'Four nights a week, doors at seven, curfew at eleven because of the flats above. No barrier, no pit, no photographers in the first three songs — the room is too small to be precious about any of it.',
    cta: 'See what is on',
  },
  statement:
    'Every band you have ever loved played a room this size first. Four hundred people is small enough that the drummer can hear the back row, and just big enough to pay everyone in it. Rooms like this one are closing at the rate of two a month. This one is not, yet.',
  posters: [
    { id: 'p1', act: 'Salt Marsh', support: 'with Nine Bells', date: 'Thu 06 Nov', room: 'Main room', status: 'On sale' },
    { id: 'p2', act: 'The Understudy', date: 'Fri 07 Nov', room: 'Main room', status: 'Sold out' },
    { id: 'p3', act: 'Hollow Coast', support: 'with Pale Fires', date: 'Sat 08 Nov', room: 'Main room', status: 'Last 40' },
    { id: 'p4', act: 'Quietly, Eventually', date: 'Sun 09 Nov', room: 'The Cellar', status: 'On sale' },
    { id: 'p5', act: 'Brass Register', support: 'a fourteen-piece', date: 'Thu 13 Nov', room: 'Main room', status: 'On sale' },
    { id: 'p6', act: 'Mercy Hour', date: 'Fri 14 Nov', room: 'Main room', status: 'Sold out' },
    { id: 'p7', act: 'Ada Wren', support: 'solo, seated', date: 'Sat 15 Nov', room: 'The Cellar', status: 'Last 40' },
    { id: 'p8', act: 'Tin Orchard', date: 'Thu 20 Nov', room: 'Main room', status: 'On sale' },
    { id: 'p9', act: 'The Long Field', support: 'with Sorrel', date: 'Fri 21 Nov', room: 'Main room', status: 'On sale' },
  ],
  stats: {
    heading: 'The room',
    items: [
      { value: '400', unit: '', label: 'Standing capacity' },
      { value: '11', unit: 'ft', label: 'Front row to stage' },
      { value: '23:00', unit: '', label: 'Curfew, every night' },
      { value: '4', unit: '', label: 'Gigs a week' },
    ],
  },
  rows: {
    heading: 'On sale now',
    body: 'The listing is the layout. Nothing is hidden behind a hover — every date, room and price below is in the page when it loads, and pointing at a line only brings it forward.',
    columns: ['Act', 'Date', 'Room', 'Price'],
    items: [
      { id: 'n1', name: 'Salt Marsh', meta: 'Thu 06 Nov', detail: 'Main room · doors 19:00', price: '£14' },
      { id: 'n2', name: 'The Understudy', meta: 'Fri 07 Nov', detail: 'Main room · sold out', price: '£18' },
      { id: 'n3', name: 'Hollow Coast', meta: 'Sat 08 Nov', detail: 'Main room · last 40', price: '£16' },
      { id: 'n4', name: 'Quietly, Eventually', meta: 'Sun 09 Nov', detail: 'The Cellar · seated', price: '£12' },
      { id: 'n5', name: 'Brass Register', meta: 'Thu 13 Nov', detail: 'Main room · fourteen-piece', price: '£20' },
      { id: 'n6', name: 'Mercy Hour', meta: 'Fri 14 Nov', detail: 'Main room · sold out', price: '£17' },
      { id: 'n7', name: 'Ada Wren', meta: 'Sat 15 Nov', detail: 'The Cellar · seated, 90 only', price: '£15' },
      { id: 'n8', name: 'Tin Orchard', meta: 'Thu 20 Nov', detail: 'Main room · doors 19:30', price: '£14' },
    ],
  },
  close: {
    heading: 'The room is for hire on Mondays and Tuesdays',
    body: 'Four hundred standing, a 24-channel desk, a green room with a window, and a load-in off the street rather than down a staircase. We do not take a cut of merch.',
    cta: 'Ask about a Monday',
  },
  adopt: [
    'Replace the nine posters with your own listings — they are data, not artwork, so a new date is one line.',
    'The running order is the only section tied to a single night; a club night or a theatre would swap it for a set of room times.',
    'Every price, act and capacity is invented. Nothing on this page can be bought.',
  ],
  credits: [],
  signature: 'poster-wall',
} as const satisfies Vertical;
