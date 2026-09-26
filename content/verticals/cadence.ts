import type { Vertical } from '@/content/types';

/** Cadence Club — a barbell gym that sells coaching, not membership. */
export const cadence = {
  slug: 'cadence',
  brand: 'Cadence Club',
  industry: 'Gym and coaching',
  premise:
    'A strength gym whose product is a coach and a timetable, not a turnstile. Built for the case where the decision is "can I get there at 6:30 on a Tuesday", and every gym website buries that under a photograph of somebody else’s abs.',
  theme: 'cadence',
  meta: {
    title: 'Cadence Club — a gym and coaching template',
    description:
      'An industry template: a barbell gym, a pinned tour of the floor, and a timetable that is real text with real times. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Cadence Club / Arch 9',
    headline: 'Six lifts. Eight people. [[One coach]] who knows your name.',
    sub: 'A barbell gym under a railway arch. No machines, no mirrors on three walls, and no contract longer than a month.',
    cta: 'Book a first session',
    plate: {
      src: '/img/cadence/hero-pass.webp',
      alt: 'A single barbell on the floor of a dimly lit gym.',
      width: 1600,
      height: 900,
      note: 'Pexels, graded by scripts/source-verticals.mjs. The route LCP image.',
    },
  },
  statement:
    'Nobody has ever joined a gym because of a photograph of somebody stronger than them. They join because they worked out, from a timetable and a price, that they could turn up on a Tuesday at half six and not feel like an idiot. That is the whole page.',
  gallery: {
    heading: 'The floor, before anyone gets here',
    body: 'Five photographs of an empty gym, alternating left and right down the page. Empty on purpose: someone deciding whether to walk in wants to know what the room is like, and a photograph of a class in full flow answers a different question.',
    frames: [
      {
        id: 'platforms',
        src: '/img/cadence/floor-01.webp',
        alt: 'A loaded barbell on a gym floor with haze behind it.',
        label: 'Platforms',
        heading: 'Four platforms, 2.4 by 2.4 metres',
        body: 'Ply over rubber over concrete. You can drop a deadlift here without a conversation about it, which is the entire reason this gym exists.',
      },
      {
        id: 'racks',
        src: '/img/cadence/floor-02.webp',
        alt: 'A dark gym interior with weights and equipment racked.',
        label: 'Racks',
        heading: 'Four racks, never more than eight people',
        body: 'Sessions are capped at eight so nobody waits and the coach can watch every set. If a session is full the site says so; it does not take your money and hope.',
      },
      {
        id: 'bars',
        src: '/img/cadence/floor-03.webp',
        alt: 'Stacked barbells against an industrial wall.',
        label: 'Bars',
        heading: 'Nine bars, including two 15kg',
        body: 'Power bars for the squat and the pull, a deadlift bar with real whip, and two 15kg bars that are not an afterthought. Calibrated plates down to half a kilo.',
      },
      {
        id: 'plates',
        src: '/img/cadence/floor-04.webp',
        alt: 'A barbell loaded with heavy plates on a dark floor.',
        label: 'Plates',
        heading: 'Enough for four people to go heavy at once',
        body: 'Three hundred and twenty kilos of calibrated steel and a full set of bumpers. Nobody has to strip somebody else’s bar to load their own.',
      },
      {
        id: 'storage',
        src: '/img/cadence/floor-05.webp',
        alt: 'A storage rack of weight plates and medicine balls.',
        label: 'The rest',
        heading: 'Everything else fits on one rack',
        body: 'Kettlebells, a box, some bands and a sled. There is no cable crossover and there is not going to be one.',
      },
    ],
  },
  stats: {
    heading: 'What you are actually buying',
    items: [
      { value: '8', unit: '', label: 'People per session, capped' },
      { value: '4', unit: '', label: 'Lifting platforms' },
      { value: '320', unit: 'kg', label: 'Calibrated plates' },
      { value: '28', unit: '', label: 'Sessions a week' },
      { value: '1', unit: '', label: 'Month minimum, then rolling' },
      { value: '0', unit: '', label: 'Joining fee' },
    ],
  },
  rows: {
    heading: 'The timetable',
    body: 'The single most-visited page on any gym website, and the one most often shipped as a JPEG. Here it is text: readable by a screen reader, findable in a search for a 6:30am strength class, and correct on a phone.',
    columns: ['Session', 'Day', 'Time', 'Places'],
    items: [
      { id: 'c1', name: 'Strength — squat focus', meta: 'Monday', detail: '06:30 – 07:45', price: '3 left', capacity: { taken: 9, total: 12 } },
      { id: 'c2', name: 'Barbell fundamentals', meta: 'Monday', detail: '18:30 – 19:45', price: 'Full', capacity: { taken: 12, total: 12 } },
      { id: 'c3', name: 'Strength — pull focus', meta: 'Tuesday', detail: '06:30 – 07:45', price: '5 left', capacity: { taken: 7, total: 12 } },
      { id: 'c4', name: 'Open floor, coached', meta: 'Wednesday', detail: '07:00 – 09:00', price: '2 left', capacity: { taken: 14, total: 16 } },
      { id: 'c5', name: 'Strength — press focus', meta: 'Thursday', detail: '06:30 – 07:45', price: '6 left', capacity: { taken: 6, total: 12 } },
      { id: 'c6', name: 'Barbell fundamentals', meta: 'Thursday', detail: '18:30 – 19:45', price: '1 left', capacity: { taken: 11, total: 12 } },
      { id: 'c7', name: 'Long session', meta: 'Saturday', detail: '09:00 – 11:00', price: '4 left', capacity: { taken: 8, total: 12 } },
    ],
  },
  close: {
    heading: 'Arch 9, under the line',
    body: 'The first session is free and you will be coached through it whether or not you have lifted before. Bring shoes you can stand flat in.',
    cta: 'Book a first session',
  },
  adopt: [
    'Photographs of the empty room. Counter-intuitive and correct: the buyer is deciding whether they would feel out of place, and an action shot of somebody stronger than them argues the wrong way.',
    'The timetable, as a table with real times and real availability. This is the page people come for and the one most often published as an image.',
    'A hard, cold, near-monochrome grade. It is doing brand work — the same six photographs graded warm would sell a completely different gym.',
    'One clip, seen only through the letters of a heading. It costs 380 KB and one blend mode, and it is the only moving thing on the page — which is the point. A gym site with six autoplaying hero videos says nothing; one says the room is real.',
    'Numbers that answer an objection, not numbers that boast: capacity, minimum term, joining fee.',
  ],
  signature: 'video-type',
  credits: ['google-fonts-inter', 'pexels-cadence-photography', 'pexels-cadence-footage'],
} satisfies Vertical;
