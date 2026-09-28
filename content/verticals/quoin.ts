import type { Vertical } from '@/content/types';

/**
 * Quoin — a two-press letterpress shop.
 *
 * (A quoin is the wedge that locks a forme of type into its chase. If it is
 * loose the type lifts on the first impression and you find out about it in
 * the middle of the run.)
 *
 * The page is built around the one thing a print shop sells that a PDF cannot
 * show: the press running. Here it runs at the speed the reader scrolls, and
 * stops when they stop.
 */
export const quoin = {
  slug: 'quoin',
  brand: 'Quoin',
  industry: 'Letterpress printing',
  premise:
    'Two presses, one guillotine and a wall of wood type. Built for the case where the product is a physical object made on a machine, the buyer has never seen the machine, and every competitor is showing them a flat mockup of the thing instead.',
  theme: 'quoin',
  meta: {
    title: 'Quoin — a letterpress printing template',
    description:
      'An industry template where the press runs at the speed you scroll: a four-pass poster building one ink at a time, a paper stack, and a rate card that explains its own curve. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Quoin / Est. 2014 / Two Heidelbergs',
    headline: 'Ink, pressed into paper hard enough to feel.',
    sub: 'Everything here is printed one colour at a time on a machine built before either of us was born. You can feel the impression with a thumbnail, which is the entire reason anybody pays four times the digital price for it.',
    cta: 'Get a quote',
  },
  statement:
    'A digital press puts ink on top of paper. A letterpress puts it into the paper, and leaves a dent you can read with your eyes shut. Everything else about this trade — the cost, the lead time, the four separate passes — is the price of that one difference.',
  /** The clip that runs at the reader's scroll speed. */
  press: {
    heading: 'It runs at the speed you scroll',
    body: 'Scroll and the press turns. Stop and it stops. This is the ink train on the smaller of the two machines — nine rollers moving ink from the duct to the forme, and the reason a letterpress takes twenty minutes to make ready and ninety seconds to print two hundred.',
    src: '/video/quoin/press.mp4',
    webm: '/video/quoin/press.webm',
    poster: '/video/quoin/press-poster.webp',
    alt: 'The ink rollers of a letterpress turning across the bed.',
    /** Impressions per hour, for the counter that runs with the film. */
    rate: 1100,
  },
  /** One pass per ink, in the order they go on the paper. */
  passes: {
    heading: 'Four passes, four days',
    body: 'Every colour is a separate trip through the machine, and the paper has to dry between them. Scroll to put them on one at a time. Registration is done by eye against a pin — which is why the fourth pass is always the smallest one, and why nobody sensible designs a letterpress job with four.',
    items: [
      { id: 'p1', ink: 'Warm grey', pantone: 'Pantone Cool Gray 9', day: 'Monday', note: 'The ground. Largest area, lightest touch, printed first so everything after it registers to something.', hex: '#6f6c68', shape: 'ground' },
      { id: 'p2', ink: 'Vermilion', pantone: 'Pantone 179', day: 'Tuesday', note: 'The one people remember. Mixed by hand on a slab from rubine and yellow, and never quite the same twice.', hex: '#d4442a', shape: 'band' },
      { id: 'p3', ink: 'Deep blue', pantone: 'Pantone 2965', day: 'Thursday', note: 'Over the grey, under the black. Two days after the vermilion because a heavy solid needs longer than a line.', hex: '#12384c', shape: 'rule' },
      { id: 'p4', ink: 'Black', pantone: 'Rich black, 3mm deep', day: 'Friday', note: 'The type, last and deepest. A 3mm impression in 600gsm, which is about as far as the paper will go before it splits.', hex: '#141210', shape: 'type' },
    ],
  },
  /** The paper stack. Weights are real GSM; every price is invented. */
  papers: {
    heading: 'What it goes on',
    body: 'Five stocks, all cotton, all made for this. The number is the weight in grams per square metre and it is the only number that matters: under 300 the impression shows through the back, and over 600 the guillotine starts to argue.',
    items: [
      { id: 'st1', name: 'Gmund Cotton', gsm: 300, colour: '#f2ece2', note: 'Off-white, soft. The default and the cheapest. Impression shows faintly on the reverse.' },
      { id: 'st2', name: 'Crane Lettra', gsm: 450, colour: '#fbf8f2', note: 'Pearl white, very soft, takes the deepest impression of anything here.' },
      { id: 'st3', name: 'Colorplan', gsm: 540, colour: '#2b2a28', note: 'Ebony. Ink barely shows, so this one is for blind deboss and foil only.' },
      { id: 'st4', name: 'Duplexed Lettra', gsm: 600, colour: '#f7f1e8', note: 'Two 300s glued face to face with a coloured seam down the edge. Twice the price and worth it once.' },
      { id: 'st5', name: 'Board, dyed', gsm: 640, colour: '#b8704a', note: 'Terracotta through the whole thickness. The edge is the point; do not trim it square.' },
    ],
  },
  stats: {
    heading: 'The shop',
    items: [
      { value: '2', unit: '', label: 'Presses' },
      { value: '1100', unit: '/hr', label: 'Impressions, one colour' },
      { value: '20', unit: ' min', label: 'Make-ready, per pass' },
      { value: '3', unit: 'mm', label: 'Deepest impression' },
    ],
  },
  rows: {
    heading: 'Why a hundred costs nearly as much as five hundred',
    body: 'Almost all of the cost is in the setup: the plate, the make-ready, the wash-up between colours. The printing itself is ninety seconds. That is why the per-card price falls off a cliff and then flattens, and why we will politely talk you out of ordering fifty.',
    columns: ['Quantity', 'One colour', 'Two colours', 'Each'],
    items: [
      { id: 'q1', name: '50 cards', meta: '£210', detail: '£340', price: '£4.20' },
      { id: 'q2', name: '100 cards', meta: '£245', detail: '£385', price: '£2.45' },
      { id: 'q3', name: '250 cards', meta: '£330', detail: '£495', price: '£1.32' },
      { id: 'q4', name: '500 cards', meta: '£460', detail: '£670', price: '£0.92' },
      { id: 'q5', name: '1,000 cards', meta: '£690', detail: '£980', price: '£0.69' },
      { id: 'q6', name: '2,500 cards', meta: '£1,340', detail: '£1,880', price: '£0.54' },
    ],
  },
  close: {
    heading: 'Send us the artwork and we will tell you what is wrong with it',
    body: 'Hairlines under 0.4pt fill in. Large solids show roller marks. Four colours means four days and three chances to mis-register. None of that is a reason not to do it — it is a reason to hear it before the plates are made.',
    cta: 'Send artwork',
  },
  adopt: [
    'The press clip is one component and one file. Any workshop with a machine in it has this section: a lathe, a loom, a proofing oven.',
    'The four-pass build is SVG shapes on top of each other. Swap them for your own layers and the copy for your own process.',
    'Every price, stock and turnaround here is invented, and Quoin does not exist. Nothing on this page can be ordered.',
  ],
  credits: ['pexels-quoin-footage'],
  signature: 'scroll-speed-video',
} as const satisfies Vertical;
