import type { Experience, Plate, Tier } from '@/content/types';

/** Tidepool — horizontal scroll track + parallax. */
export const tidepool = {
  slug: 'tidepool',
  brand: 'Tidepool',
  tagline: 'Coffee from the edge of the map.',
  technique: 'Horizontal scroll and parallax',
  theme: 'tidepool',
  status: 'live',
  meta: {
    title: 'Tidepool — a small-batch coffee roaster',
    description:
      'Origin to cup as a pinned horizontal track: one transform on one element, keyboard-traversable, and a sane vertical stack on mobile. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Tidepool Roasters / Falmouth',
    headline: 'Coffee from the edge of the map.',
    sub: 'We buy from five farms, roast on a 12 kg drum on Tuesdays, and put the roast date on the bag instead of a best-before. Everything else is detail.',
  },
  scenes: [
    {
      id: 'journey',
      mount: 'tidepool/journey',
      headline: 'The journey, sideways',
      body: 'Five panels pinned and translated on a single x transform — origin, altitude, process, roast, cup — with dot navigation and focus-driven traversal.',
      reducedMotion: 'The track un-pins and becomes a vertical stack of the same five panels.',
      fallback: 'Below 1024px and on touch the track is never auto-driven; it stacks vertically so the native gesture is untouched.',
    },
  ],
  credits: ['google-fonts-fraunces', 'google-fonts-inter'],
} satisfies Experience;

export const tidepoolPage = {
  heroPlates: [
    {
      src: '/img/tidepool/hero-sky.webp',
      alt: '',
      width: 1920,
      height: 1080,
      note: 'Parallax layer 1 — sky and haze. speed -0.18.',
    },
    {
      src: '/img/tidepool/hero-headland.webp',
      alt: '',
      width: 1920,
      height: 1080,
      note: 'Parallax layer 2 — headland. speed -0.08.',
    },
    {
      src: '/img/tidepool/hero-rocks.webp',
      alt: 'A rocky Cornish headland at low tide under warm morning light.',
      width: 1920,
      height: 1080,
      note: 'Parallax layer 3 — foreground rocks. speed +0.06.',
    },
  ] satisfies readonly Plate[],

  journey: {
    heading: 'From a farm to your Tuesday',
    panels: [
      {
        id: 'origin',
        index: '01',
        label: 'Origin',
        heading: 'Five farms, named',
        body: 'Huila, Nyeri, Yirgacheffe, Antigua and one small lot from Sumatra we buy when it is good and skip when it is not. Every bag says which farm, which lot, and what we paid for it. The last part is unusual and it should not be.',
        plate: {
          src: '/img/tidepool/panel-origin.webp',
          alt: 'Coffee cherries drying on a raised bed in morning sun.',
          width: 1200,
          height: 1500,
          note: 'Warm daylight, shallow depth of field, graded to clay and tidal blue.',
        },
      },
      {
        id: 'altitude',
        index: '02',
        label: 'Altitude',
        heading: 'Between 1,400 and 2,100 metres',
        body: 'Higher grows slower, and slower grows denser. A dense bean takes heat differently, holds acidity, and forgives a roaster less. We buy high and then have to earn it on the drum.',
        plate: {
          src: '/img/tidepool/panel-altitude.webp',
          alt: 'Terraced coffee plants on a steep hillside above cloud.',
          width: 1200,
          height: 1500,
          note: 'Landscape, high altitude, cool blues in the distance against warm foreground.',
        },
      },
      {
        id: 'process',
        index: '03',
        label: 'Process',
        heading: 'Washed, mostly',
        body: 'Washed for clarity, natural when the farm does it properly and the fruit is worth showing. We do not buy experimental ferments. They are interesting once and then you have to drink the rest of the bag.',
        plate: {
          src: '/img/tidepool/panel-process.webp',
          alt: 'Parchment coffee being raked across a drying patio.',
          width: 1200,
          height: 1500,
          note: 'Texture-forward, hands acceptable, no recognisable faces.',
        },
      },
      {
        id: 'roast',
        index: '04',
        label: 'Roast',
        heading: 'Twelve kilos at a time',
        body: 'First crack at around nine minutes, drop between eleven and twelve depending on the lot. We log every batch and publish the curve. If a roast goes long we sell it as what it is rather than renaming it.',
        plate: {
          src: '/img/tidepool/panel-roast.webp',
          alt: 'Beans tumbling in the cooling tray of a drum roaster.',
          width: 1200,
          height: 1500,
          note: 'Warm interior light, motion blur acceptable, machinery detail.',
        },
      },
      {
        id: 'cup',
        index: '05',
        label: 'Cup',
        heading: 'Ten days after the date on the bag',
        body: 'Rest it. Grind it coarse for filter, finer than you think for espresso, and use more coffee than the packet says. If it tastes thin, that is almost always the answer.',
        plate: {
          src: '/img/tidepool/panel-cup.webp',
          alt: 'A ceramic cup of filter coffee on a linen cloth beside a paper bag.',
          width: 1200,
          height: 1500,
          note: 'Ceramic and paper, soft daylight, the brand palette in one frame.',
        },
      },
    ],
  },

  curve: {
    heading: 'The roast curve, published',
    body: 'Bean temperature against time for our Huila washed, batch 219. First crack at 9:04, dropped at 11:40. Every batch we sell has one of these and we will send you the file if you ask.',
    points: [
      { time: '0:00', temp: '190°C', label: 'Charge' },
      { time: '1:40', temp: '92°C', label: 'Turnaround' },
      { time: '6:20', temp: '150°C', label: 'Yellowing' },
      { time: '9:04', temp: '196°C', label: 'First crack' },
      { time: '11:40', temp: '209°C', label: 'Drop' },
    ],
  },

  range: {
    heading: 'The range',
    body: 'Six coffees. Four are always on, two rotate.',
    filters: ['All', 'Filter', 'Espresso', 'Decaf'],
    products: [
      { id: 'huila', name: 'Huila', origin: 'Colombia', roast: 'Filter', notes: 'Red apple, cane sugar, cocoa', price: '£11.50' },
      { id: 'nyeri', name: 'Nyeri', origin: 'Kenya', roast: 'Filter', notes: 'Blackcurrant, tomato leaf, grapefruit', price: '£13.00' },
      { id: 'yirgacheffe', name: 'Yirgacheffe', origin: 'Ethiopia', roast: 'Filter', notes: 'Bergamot, peach, jasmine', price: '£12.50' },
      { id: 'antigua', name: 'Antigua', origin: 'Guatemala', roast: 'Espresso', notes: 'Dark chocolate, orange peel, almond', price: '£11.00' },
      { id: 'harbour', name: 'Harbour', origin: 'Blend', roast: 'Espresso', notes: 'Hazelnut, toffee, dried fig', price: '£10.50' },
      { id: 'nightshift', name: 'Nightshift', origin: 'Colombia', roast: 'Decaf', notes: 'Sugarcane EA. Plum, cocoa, brown sugar', price: '£12.00' },
    ],
  },

  subscription: {
    heading: 'Subscription',
    body: 'Roasted Tuesday, posted Tuesday, with you Thursday. Pause it whenever, from the email, without talking to anyone.',
    tiers: [
      {
        name: 'One bag',
        price: '£11',
        note: 'every two weeks',
        features: ['250 g, your choice of roast', 'Roast date on the bag', 'Pause or cancel from any email'],
      },
      {
        name: 'Two bags',
        price: '£21',
        note: 'every two weeks',
        features: ['500 g across two coffees', 'One rotating lot each time', 'Free postage', 'Pause or cancel from any email'],
        highlighted: true,
      },
      {
        name: 'The lot',
        price: '£38',
        note: 'monthly',
        features: ['1 kg, roasted to order', 'Batch curve included', 'Free postage', 'First refusal on micro-lots'],
      },
    ] satisfies readonly Tier[],
  },

  close: {
    heading: 'Tidepool Roasters',
    body: 'A railway arch in Falmouth, a 12 kg drum, and a van that mostly starts.',
    cta: 'Start a subscription',
  },
} as const;
