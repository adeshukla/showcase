import type { Caption, Experience, Plate, SpecRow } from '@/content/types';

/**
 * Monolith — scroll-driven WebGL.
 * The WebGL scene is scheduled last as v1.1 and is first in the cut order
 * (docs/DECISIONS.md, 2026-09-11). The page itself is `live` from Phase 1:
 * every route is complete and readable before any scene exists.
 */
export const monolith = {
  slug: 'monolith',
  brand: 'Monolith',
  tagline: 'One block. One hand. One hundred years.',
  technique: 'Scroll-driven WebGL',
  theme: 'monolith',
  status: 'live',
  meta: {
    title: 'Monolith — a machined titanium desk clock',
    description:
      'A real-time 3D object lit like a museum exhibit and turned only by your scroll, rendering on demand rather than continuously. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Monolith / Edition of 100',
    headline: 'One block. One hand. [[One hundred years]].',
    sub: 'A desk clock cut from a single billet of grade-5 titanium. Applied batons, no numerals, a recessed dial under a polished bezel, and a movement rated to outlive the person who buys it.',
  },
  tighten: {
    lead: 'No seam to fail at.',
    body:
      'An object machined from one piece of titanium has nothing to loosen and no part that can be replaced — which is either the whole argument for it or the whole argument against, depending on whether you expect to own it for a hundred years.',
  },
  scenes: [
    {
      id: 'turn',
      mount: 'monolith/turn',
      headline: 'The turn',
      body: 'A pinned 250svh section in which scroll drives camera azimuth, elevation and one light angle, so the highlight travels across the brushed face. Renders on demand, never in a loop.',
      reducedMotion: 'The canvas never mounts. A pre-rendered still and the same three captions, stacked.',
      fallback: 'Below 1024px, on low tier, or with no WebGL context: the still. No .glb or .hdr byte is requested.',
    },
  ],
  credits: ['google-fonts-instrument-serif', 'google-fonts-familjen-grotesk'],
} satisfies Experience;

export const monolithPage = {
  hero: {
    plate: {
      src: '/img/monolith/hero-render.webp',
      alt: 'The Monolith desk clock: a brushed titanium block with a recessed black dial, applied batons, a minute track and three hands, lit from above left.',
      width: 1600,
      height: 1200,
      note: 'Rendered from the same Blender scene as the live canvas so the still and the 3D match exactly.',
    } satisfies Plate,
  },

  turn: {
    heading: 'Turn it over',
    captions: [
      {
        id: 'face',
        at: 0.2,
        text: 'The face is brushed in one direction only, so the highlight moves as you do. It is the whole reason this object is worth rendering rather than photographing.',
      },
      {
        id: 'edge',
        at: 0.55,
        text: 'Every edge carries a 0.4 mm chamfer, cut in the same setup as the face. Nothing is deburred by hand, because hands are inconsistent.',
      },
      {
        id: 'base',
        at: 0.9,
        text: 'The base is hollowed to 4 mm and filled with brass. It weighs 1.9 kg and does not move when you knock the desk.',
      },
    ] satisfies readonly Caption[],
  },

  details: {
    heading: 'Three details worth the machine time',
    items: [
      {
        id: 'chamfer',
        title: 'The chamfer',
        body: 'Cut, not broken. A 0.4 mm chamfer at every edge, in the same setup as the face so it cannot be misaligned.',
        plate: {
          src: '/img/monolith/detail-chamfer.webp',
          alt: 'Macro view of the chamfered edge where the top face meets the side.',
          width: 1200,
          height: 1200,
          note: 'Rendered macro crop, same scene, soft key from above left.',
        },
      },
      {
        id: 'dial',
        title: 'The dial',
        body: 'No numerals. Twelve applied batons, a double-width one at twelve, and a minute track for the times you need it exactly. The seconds hand is the only colour on the object.',
        plate: {
          src: '/img/monolith/detail-dial.webp',
          alt: 'The dial face, showing the applied batons, the minute track and the accent seconds hand.',
          width: 1200,
          height: 1200,
          note: 'Rendered macro crop, same scene.',
        },
      },
      {
        id: 'base',
        title: 'The base',
        body: 'Hollowed and brass-filled. The mass is deliberate: it is the difference between an object and a paperweight that tells the time.',
        plate: {
          src: '/img/monolith/detail-base.webp',
          alt: 'The underside of the clock, showing the brass fill and the machined recess.',
          width: 1200,
          height: 1200,
          note: 'Rendered macro crop, same scene.',
        },
      },
    ],
  },

  spec: {
    heading: 'Specification',
    rows: [
      { label: 'Material', value: 'Grade-5 titanium, single billet' },
      { label: 'Finish', value: 'Unidirectional brush, bead-blasted sides' },
      { label: 'Dimensions', value: '88 × 88 × 42 mm' },
      { label: 'Mass', value: '1.9 kg, brass-filled base' },
      { label: 'Movement', value: 'Swiss quartz, 10-year cell, hand-set only' },
      { label: 'Accuracy', value: '±10 seconds per month' },
      { label: 'Edition', value: '100, numbered on the base' },
    ] satisfies readonly SpecRow[],
  },

  exploded: {
    heading: 'What is inside',
    body: 'Six parts, five of which are metal. There is nothing to service and nothing that can be serviced, which is either the point or the problem depending on your view.',
    parts: [
      { id: 'case', label: 'Case', note: 'Single billet, grade-5 titanium' },
      { id: 'dial', label: 'Dial', note: 'Integral to the case, engraved' },
      { id: 'hand', label: 'Hand', note: 'Anodised aluminium, 0.6 mm' },
      { id: 'movement', label: 'Movement', note: 'Swiss quartz, press-fit carrier' },
      { id: 'ballast', label: 'Ballast', note: 'Cast brass, epoxy-bonded' },
      { id: 'foot', label: 'Foot', note: 'Machined PTFE, four off' },
    ],
  },

  close: {
    heading: 'Edition of 100',
    body: 'Numbered on the base. When they are gone there will not be more, because the fixture gets scrapped.',
    price: '£1,450',
    date: 'Concept — no edition exists.',
    cta: 'Join the list',
  },
} as const;
