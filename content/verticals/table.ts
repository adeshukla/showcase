import type { Vertical } from '@/content/types';

/** Copper & Rye — a neighbourhood restaurant with one tasting menu. */
export const table = {
  slug: 'table',
  brand: 'Copper & Rye',
  industry: 'Restaurant',
  premise:
    'A single-room restaurant with one menu that changes weekly. The template is built for the kind of place whose whole marketing problem is that the food photographs well and the website does not.',
  theme: 'table',
  meta: {
    title: 'Copper & Rye — a restaurant template',
    description:
      'An industry template: a neighbourhood restaurant with one weekly tasting menu, a pinned course-by-course gallery, and a menu that is real text in the HTML. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Copper & Rye / Thursday to Sunday',
    headline: 'Six courses. One room. No choices.',
    sub: 'Twenty-two covers a night, one menu, written on Tuesday when the boxes arrive. We will tell you what it is when you sit down.',
    cta: 'Book a table',
    plate: {
      src: '/img/table/hero-pass.webp',
      alt: 'A lobster course plated on dark stone under a single warm light.',
      width: 1600,
      height: 900,
      note: 'Pexels, graded by scripts/source-verticals.mjs. The route LCP image.',
    },
  },
  gallery: {
    heading: 'Thursday’s menu, course by course',
    body: 'Six photographs, pinned, cross-faded by your scroll. For a restaurant this is the whole pitch: the food is the product, and a grid of thumbnails is the worst possible way to show it.',
    frames: [
      {
        id: 'one',
        src: '/img/table/course-01.webp',
        alt: 'A steak course with herbs and jus on dark stone.',
        label: 'First',
        heading: 'Dexter rump, three weeks hung',
        body: 'From a farm eleven miles away that sells us the whole animal or nothing. This is the cut we get least of, so it goes first while there is some.',
      },
      {
        id: 'two',
        src: '/img/table/course-02.webp',
        alt: 'Risotto with rosemary, plated on dark stone.',
        label: 'Second',
        heading: 'Barley, not rice',
        body: 'Pearl barley cooked like a risotto in the stock from last week’s bones. Rosemary from the yard. It takes forty minutes and cannot be rushed, which is why it is on Thursday.',
      },
      {
        id: 'three',
        src: '/img/table/course-03.webp',
        alt: 'A salmon course with bright garnishes on dark stone.',
        label: 'Third',
        heading: 'Sea trout, cured Monday',
        body: 'Cured in salt and the last of the winter citrus for three days. If the boat does not come in, this course becomes something else and we do not tell you what it was going to be.',
      },
      {
        id: 'four',
        src: '/img/table/course-04.webp',
        alt: 'A whole roast bird on a dark serving plate.',
        label: 'Fourth',
        heading: 'The bird, for the table',
        body: 'Brined overnight, roasted whole, carved in front of you. This is the only course that arrives on one plate for everyone, and it is the one people remember.',
      },
      {
        id: 'five',
        src: '/img/table/course-05.webp',
        alt: 'A dessert on fine porcelain with a dark sauce.',
        label: 'Fifth',
        heading: 'Burnt honey, sheep’s yoghurt',
        body: 'Honey from a hive on the roof of the launderette opposite, taken too far on purpose. Sharp, not sweet. People either finish it or leave all of it.',
      },
      {
        id: 'six',
        src: '/img/table/hero-pass.webp',
        alt: 'A lobster course plated on dark stone under a single warm light.',
        label: 'Last',
        heading: 'Whatever is left',
        body: 'The kitchen sends out the thing they most wanted to cook and could not justify as a course. It is different every week and it is not on the menu.',
      },
    ],
  },
  stats: {
    heading: 'The restaurant, in numbers',
    items: [
      { value: '22', unit: '', label: 'Covers a night' },
      { value: '6', unit: '', label: 'Courses, no substitutions' },
      { value: '11', unit: 'mi', label: 'To the farm' },
      { value: '1', unit: '', label: 'Sitting, 7pm' },
      { value: '4', unit: '', label: 'Nights a week' },
      { value: '0', unit: '', label: 'Items carried over from last week' },
    ],
  },
  rows: {
    heading: 'This week',
    body: 'Posted every Tuesday evening. It is a table of real text, not a photograph of a menu, so a search engine and a screen reader can both read it — which is the single most common thing restaurant sites get wrong.',
    columns: ['Course', 'From', 'Notes', ''],
    items: [
      { id: 'r1', name: 'Dexter rump', meta: 'Halcombe Farm', detail: 'Three weeks hung, charcoal', price: '' },
      { id: 'r2', name: 'Pearl barley', meta: 'The yard', detail: 'Last week’s bones, rosemary', price: '' },
      { id: 'r3', name: 'Sea trout', meta: 'Day boat, Newlyn', detail: 'Cured three days, winter citrus', price: '' },
      { id: 'r4', name: 'Whole bird', meta: 'Halcombe Farm', detail: 'Brined overnight, carved at the table', price: '' },
      { id: 'r5', name: 'Burnt honey', meta: 'The launderette roof', detail: 'Sheep’s yoghurt, no sugar', price: '' },
      { id: 'r6', name: 'Kitchen’s choice', meta: '—', detail: 'Different every week', price: '' },
    ],
  },
  close: {
    heading: 'Thursday to Sunday, one sitting',
    body: 'Bookings open a fortnight ahead. We hold four seats at the pass for whoever turns up.',
    cta: 'Book a table',
  },
  adopt: [
    'Six photographs, shot the same way — one light, one background, one distance. The grade in scripts/source-verticals.mjs matters more than the camera; a set that was lit differently will look like stock no matter how good each frame is.',
    'The menu, as text in a content file. Not a PDF and not a photograph of a chalkboard, which is what stops most restaurants appearing in a search for the thing they cook.',
    'Six numbers a booking decision actually turns on: covers, sittings, nights, distance to the supplier.',
    'Your own palette. The theme is nine custom properties in app/globals.css; a bright room with white tablecloths should not be served a dark page because the template happened to be dark.',
  ],
  credits: ['google-fonts-inter', 'pexels-table-photography'],
} satisfies Vertical;
