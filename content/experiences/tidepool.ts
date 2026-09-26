import type { Caption, Experience, Plate, Tier } from '@/content/types';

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
    headline: 'Coffee from [[the edge]] of the map.',
    sub: 'We buy from five farms, roast on a 12 kg drum on Tuesdays, and put the roast date on the bag instead of a best-before. Everything else is detail.',
  },
  statement:
    'A roaster sells a bag with four words on it: blueberry, cocoa, stone fruit, long. Behind those four words is a score sheet, a burn profile and a farm that is four hundred metres higher than it was ten years ago. The words are the poem. This page is the measurement.',
  scenes: [
    {
      id: 'journey',
      mount: 'tidepool/journey',
      headline: 'The journey, sideways',
      body: 'Five panels pinned and translated on a single x transform — origin, altitude, process, roast, cup — with dot navigation and focus-driven traversal.',
      reducedMotion: 'The track un-pins and becomes a vertical stack of the same five panels.',
      fallback: 'Below 1024px and on touch the track is never auto-driven; it stacks vertically so the native gesture is untouched.',
    },
    {
      id: 'roast-sequence',
      mount: 'tidepool/roast',
      headline: 'Eleven minutes, at your pace',
      body: 'Sixty frames of real roasting footage, decoded to bitmaps and drawn to a canvas that the scroll drives frame by frame.',
      reducedMotion: 'The section un-pins and shows one frame as a still, with the captions stacked beneath it.',
      fallback: 'Below 1024px and on low-tier devices the canvas never mounts and not one frame is fetched; the poster and captions are the section.',
    },
  ],
  credits: [
    'google-fonts-fraunces',
    'google-fonts-inter',
    'pexels-tidepool-photography',
    'pexels-roasting-drum-footage',
    'pexels-brew-footage',
  ],
} satisfies Experience;

export const tidepoolPage = {
  hero: {
    plate: {
      src: '/img/tidepool/hero-valley.webp',
      alt: 'Terraced coffee plantations running down a green hillside.',
      width: 1920,
      height: 1080,
      note: 'Pexels, graded to the theme. The route LCP image.',
    } satisfies Plate,
  },

  /** The scroll-scrubbed sequence: real footage of beans in the drum.
   *  60 frames over a 200svh pin is 30px of scroll per frame. */
  roastSequence: {
    heading: 'Eleven minutes, at your pace',
    body: 'This is the drum on a Tuesday, filmed at 100 frames a second and cut to sixty. Scroll it forwards and back — the beans move when you move, because the whole clip is sitting in memory as frames rather than playing as video.',
    frameCount: 60,
    // 200svh over 60 frames is ~30px of scroll per frame, which is about five
    // wheel gestures end to end. The smoothing is low because CanvasSequence now
    // caps how fast the sequence may advance (MAX_FPS): a flick no longer races
    // the footage, so the scrub no longer has to be sluggish to hide it.
    pinHeight: 200,
    scrub: 0.6,
    poster: {
      src: '/video/tidepool/roast-poster.webp',
      alt: 'Roasted coffee beans turning inside the drum of a roasting machine.',
      width: 576,
      height: 324,
      note: 'Poster frame of the same clip.',
    } satisfies Plate,
    captions: [
      { id: 'charge', at: 0.12, text: 'Charge. The drum is at 190°C and the beans drop the temperature by a hundred degrees in ninety seconds.' },
      { id: 'yellow', at: 0.5, text: 'Yellowing, around six minutes. The grassy smell goes and the beans start to smell like bread.' },
      { id: 'crack', at: 0.86, text: 'First crack at 9:04. From here we have about two and a half minutes to decide what this coffee is.' },
    ] satisfies readonly Caption[],
  },

  /** Deliberately different footage from the scrubbed sequence: the same clip
   *  twice, once large and once small, reads as filler. */
  ambient: {
    heading: 'Then it is yours',
    body: 'Rest it ten days, grind coarse, and use more coffee than the packet says. Brew time is the one variable we cannot set for you.',
    webm: '/video/tidepool/brew-loop.webm',
    mp4: '/video/tidepool/brew-loop.mp4',
    poster: '/video/tidepool/brew-poster.webp',
    label: 'Brewed coffee dripping into a glass carafe on a scale.',
  },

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
          alt: 'A woven basket heaped with freshly picked red coffee cherries.',
          width: 1200,
          height: 800,
          note: 'Pexels, graded by scripts/process-tidepool-photos.mjs.',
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
          alt: 'A hillside coffee plantation above a valley, drying structures in the foreground.',
          width: 1200,
          height: 800,
          note: 'Pexels, graded by scripts/process-tidepool-photos.mjs.',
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
          alt: 'Coffee cherries spread across raised drying beds in full sun.',
          width: 1200,
          height: 800,
          note: 'Pexels, graded by scripts/process-tidepool-photos.mjs.',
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
          alt: 'Roasted beans turning in the cooling tray of a drum roaster.',
          width: 1200,
          height: 800,
          note: 'Pexels, graded by scripts/process-tidepool-photos.mjs.',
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
          alt: 'A cup of coffee seen from above, latte art in a white ceramic cup.',
          width: 1200,
          height: 800,
          note: 'Pexels, graded by scripts/process-tidepool-photos.mjs.',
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

  /** The cupping scores behind the tasting notes, 0-10 on the six axes the SCA
   *  score sheet uses. A roaster has these for every lot and almost never shows
   *  them; "red apple, cane sugar, cocoa" is the poem, this is the measurement.
   *  Drives the flavour wheel (app/(experiences)/tidepool/FlavourWheel.tsx). */
  cupping: {
    heading: 'The same six coffees, measured',
    body: 'Every roaster scores a lot on these axes before deciding what to write on the bag. Point at a coffee and the shape changes — the wheel is the score sheet, the sentence underneath is what we made of it.',
    axes: ['Acidity', 'Body', 'Sweetness', 'Fruit', 'Cocoa', 'Finish'] as const,
    scores: {
      huila: [7, 6, 8, 6, 7, 6],
      nyeri: [9, 5, 6, 9, 3, 8],
      yirgacheffe: [8, 4, 7, 8, 2, 7],
      antigua: [5, 8, 6, 3, 9, 7],
      harbour: [4, 9, 7, 2, 8, 6],
      nightshift: [5, 7, 8, 5, 8, 5],
    } as Record<string, readonly number[]>,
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
