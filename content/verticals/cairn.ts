import type { Vertical } from '@/content/types';

/**
 * Cairn — a land survey and drone mapping practice.
 *
 * The third WebGL page, and the third kind of WebGL. /murmur draws points,
 * /sillage draws an implicit surface with no geometry at all, and this draws
 * **lines**: a wireframe ground plane displaced by noise, with contour bands
 * sweeping through it. A surveyor's deliverable is a contour drawing, so the
 * page's scene is the deliverable rather than a picture of the site.
 *
 * The distinguishing idea of the page is that surveying is a trade about
 * *uncertainty*, not about measurement, and almost nobody in it says so on
 * their website. So the second section is the error budget, written out as
 * the quadrature sum it actually is.
 */
export const cairn = {
  slug: 'cairn',
  brand: 'Cairn',
  industry: 'Land survey and drone mapping',
  premise:
    'Two surveyors, a total station and a fixed-wing drone. Built for the case where the deliverable is a number with an error bar on it, the client has been quoted half the price by someone who will not tell them theirs, and the whole job is won or lost on being believed.',
  theme: 'cairn',
  meta: {
    title: 'Cairn — a land survey template',
    description:
      'An industry template built on the thing surveyors actually sell: a wireframe terrain with live contours flown from your scroll, an error budget written as the quadrature sum it is, and the deliverable drawn as the stack of layers it is. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Cairn / SN 4821 6630 / Est. 2016',
    headline: 'Every number we give you comes with the error on it.',
    sub: 'Anybody can hand you a contour drawing. The question is how far out it is, and the answer is a figure we are contractually happy to write down before we fly. Most of this page is that figure and where it comes from.',
    cta: 'Request a quote',
  },
  statement:
    'A survey is not a measurement. It is an estimate with a stated uncertainty, and a surveyor who will not tell you theirs has either not calculated it or would rather you did not know. The whole trade is arithmetic about how wrong you might be.',
  /** The signature: the ground, drawn as the drawing. */
  terrain: {
    heading: 'The ground, at twenty centimetres',
    body: 'Scroll to fly the site. This is a wireframe of a surface with contour bands running through it at two-metre intervals — the deliverable, not a rendering of one. The mesh below is generated, but everything about the way it is drawn is how a real one is drawn: lines, not surfaces, because a surveyor reads a slope from the spacing of contours and a shaded render hides exactly that.',
    captions: [
      { id: 'c1', at: 0.08, text: 'Ground control first. Nine targets on the site, each one occupied for twenty minutes, and everything that follows is measured against them.' },
      { id: 'c2', at: 0.44, text: 'Then the flight. Eighty metres, eighty per cent forward overlap, and about nine hundred frames for a site this size.' },
      { id: 'c3', at: 0.8, text: 'Contours last, at two metres. Where the lines crowd, the ground is steep — which is the one thing a shaded three-dimensional render will not tell you.' },
    ],
    alt: 'A wireframe terrain seen from a low angle, with contour bands picked out in a brighter line every two metres.',
  },
  /** The error budget. Every term in millimetres, summed in quadrature. */
  budget: {
    heading: 'Where the error comes from',
    body: 'These do not add up. They combine in quadrature — the square root of the sum of the squares — because they are independent and it is very unlikely that all four are wrong in the same direction on the same day. That is also why halving the smallest term is a waste of a morning and halving the largest is the whole job.',
    /** Millimetres, one standard deviation. */
    terms: [
      { id: 'e1', label: 'GNSS base', mm: 8, note: 'A two-hour static occupation on an OS passive station. Longer helps, but not much past two hours.' },
      { id: 'e2', label: 'Ground control', mm: 12, note: 'Nine targets, each measured twice from different setups. This is the term we can buy down, and usually the one worth buying down.' },
      { id: 'e3', label: 'Photogrammetry', mm: 22, note: 'Bundle adjustment residual at eighty metres. Fly lower and this falls; fly lower and the job takes two days.' },
      { id: 'e4', label: 'Target centring', mm: 5, note: 'A person putting a tripod over a nail. Small, irreducible, and the one nobody ever lists.' },
    ],
  },
  /** What lands on the client's server. */
  layers: {
    heading: 'What you actually get',
    body: 'Five files, and four of them are derived from the first. Surveyors talk about this as a stack because that is what it is: everything below is measurement and everything above is interpretation, and you should know which is which before you build off it.',
    items: [
      { id: 'l1', name: 'Point cloud', format: 'LAS 1.4', size: '4.2 GB', note: 'The measurement. Every other file here is an opinion about this one.' },
      { id: 'l2', name: 'Digital surface model', format: 'GeoTIFF', size: '780 MB', note: 'The cloud, gridded at 50 mm. Includes the hedge, the shed and the parked van.' },
      { id: 'l3', name: 'Digital terrain model', format: 'GeoTIFF', size: '640 MB', note: 'The same, with everything that is not ground classified out. This step is judgement and we will tell you where we made a call.' },
      { id: 'l4', name: 'Orthomosaic', format: 'GeoTIFF', size: '2.1 GB', note: 'Nine hundred frames, corrected for lens and terrain so you can scale off it. 15 mm per pixel.' },
      { id: 'l5', name: 'Contours', format: 'DWG / DXF', size: '18 MB', note: 'Two-metre intervals, half-metre where you ask for them. The file everyone actually opens.' },
    ],
  },
  stats: {
    heading: 'Title block',
    items: [
      { value: '27', unit: ' mm', label: 'Combined accuracy, 1σ' },
      { value: '80', unit: ' m', label: 'Flight height' },
      { value: '9', unit: '', label: 'Ground control points' },
      { value: '15', unit: ' mm', label: 'Ortho resolution, per px' },
    ],
  },
  rows: {
    heading: 'What a survey costs',
    body: 'Priced by what has to be occupied on the ground, not by hectares flown — the flight is the cheap part and always has been. A second visit to the same site inside a year reuses the control and comes in at about half.',
    columns: ['Survey', 'Ground control', 'Turnaround', 'From'],
    items: [
      { id: 'sv1', name: 'Topographic, under 5 ha', meta: '5 points', detail: '4 working days', price: '£1,450' },
      { id: 'sv2', name: 'Topographic, 5–25 ha', meta: '9 points', detail: '6 working days', price: '£2,900' },
      { id: 'sv3', name: 'Volumetric stockpile', meta: '4 points', detail: '2 working days', price: '£880' },
      { id: 'sv4', name: 'Measured building survey', meta: 'scanned', detail: '8 working days', price: '£3,400' },
      { id: 'sv5', name: 'Repeat visit, same site', meta: 'reused', detail: '3 working days', price: '£1,320' },
    ],
  },
  close: {
    heading: 'Ask the other quote what their combined accuracy is',
    body: 'It is a fair question and it has a number for an answer. If it comes back as "survey grade" or "centimetre accurate" without a figure or a confidence interval, that is not a specification — it is a word. Ours is twenty-seven millimetres at one sigma and it is in the contract.',
    cta: 'Send a site boundary',
  },
  adopt: [
    'The terrain is one component and one noise function. Any trade whose deliverable is a surface — groundworks, quarrying, roofing, agronomy — has this section already.',
    'The error budget is the section to steal even if you never fly a drone. Any business competing against a cheaper quote wins by writing down the number the cheaper quote will not.',
    'Every figure, price and grid reference here is invented, and Cairn does not exist. Nothing on this page can be commissioned.',
  ],
  credits: [],
  signature: 'contour-terrain',
} as const satisfies Vertical;
