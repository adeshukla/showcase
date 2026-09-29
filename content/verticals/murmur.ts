import type { Vertical } from '@/content/types';

/**
 * Murmur — a drone light show operator.
 *
 * The trade was chosen for the technique and not the other way round. A drone
 * show *is* a point cloud: six hundred individually addressed lights holding
 * assigned coordinates in the air and flying between them. Every other page on
 * this site draws a picture of its subject; this one draws the subject.
 *
 * It is also the only product on the site that cannot be photographed
 * honestly — a long exposure turns six hundred points into six hundred
 * streaks, and a short one loses the shape. That is the argument the page
 * makes, and it is why the page has to render the thing live.
 */
export const murmur = {
  slug: 'murmur',
  brand: 'Murmur',
  industry: 'Drone light shows',
  premise:
    'Six hundred aircraft, one operator, eleven minutes. Built for the case where the product exists only once, at night, two hundred metres up, and every photograph of it is a lie — so the page has to run the thing rather than show a picture of it.',
  theme: 'murmur',
  meta: {
    title: 'Murmur — a drone light show template',
    description:
      'An industry template that renders its own product: six hundred points of light flying three formations under your scroll, a plan-view flight envelope, a cue stack and a weather minima board. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Murmur / 600 aircraft / Night ops',
    headline: 'It exists for eleven minutes and then it lands.',
    sub: 'A drone show cannot be photographed. A long exposure turns six hundred aircraft into six hundred streaks; a short one loses the shape entirely. So this page does not show you a photograph. Scroll, and it flies.',
    cta: 'Check a date',
  },
  statement:
    'You cannot rehearse a sky. You can simulate every frame, fly the whole show twice at fifty metres over an empty field, and still meet the wind for the first time on the night. Everything expensive about this trade is the cost of being sure before the first aircraft leaves the ground.',
  /** The signature: three formations, flown live in the reader's browser. */
  swarm: {
    heading: 'Six hundred aircraft, three formations',
    body: 'Each aircraft is one addressable light holding a coordinate to within twenty centimetres. Scroll to fly the show: the fleet leaves the sphere, opens into the wave, and closes on the ring. Nothing here is a video — the positions are computed per aircraft, per frame, on your own machine.',
    /** Drawn as captions across the pinned stage. `at` is scroll progress. */
    captions: [
      { id: 's1', at: 0.06, text: 'Launch. Six hundred aircraft lift in eight waves of seventy-five and hold a sphere at a hundred and twenty metres.' },
      { id: 's2', at: 0.42, text: 'The sphere opens. Every aircraft is flying its own path and no two arrive together — that stagger is what makes a fleet read as a swarm rather than a rigid object.' },
      { id: 's3', at: 0.78, text: 'The ring closes at a hundred and eighty metres. Eleven minutes after launch the whole fleet is on the ground and the field is dark again.' },
    ],
    /** The still the scene replaces, and what a reader who asked for stillness
     *  or arrived on a weak device sees instead. */
    alt: 'Six hundred points of light in a sphere against a night sky, mid-way through opening into a horizontal wave.',
  },
  /** Plan view: what the show occupies on the ground and in the air. */
  envelope: {
    heading: 'What it needs on the ground',
    body: 'A show is a cylinder of airspace and a fenced box under it. The numbers below are the ones a landowner and a council actually ask for, and they are the first thing we send.',
    /** Metres. `radius` is horizontal from the launch grid, `ceiling` the top
     *  of the block. Drawn to scale as concentric rings. */
    rings: [
      { id: 'r1', label: 'Launch grid', radius: 40, ceiling: 0, note: 'Six hundred pads at 1.4 m centres. Fenced, matted, and lit red until the last aircraft is armed.' },
      { id: 'r2', label: 'Crowd line', radius: 90, ceiling: 0, note: 'The closest the public may stand. Set by the fleet size, not by the view.' },
      { id: 'r3', label: 'Flight volume', radius: 160, ceiling: 180, note: 'Where the aircraft are allowed to be. Nothing leaves this cylinder, including in a failure.' },
      { id: 'r4', label: 'Containment', radius: 240, ceiling: 220, note: 'The buffer a total loss of control has to land inside. This is the number that decides whether a site is possible at all.' },
    ],
  },
  /** The cue stack, as an operator reads it. */
  cues: {
    heading: 'The stack',
    body: 'Timecode runs the show, not a person. An operator watches four numbers and holds one button; the only decision available after launch is to stop.',
    items: [
      { id: 'c1', tc: '-00:20:00', cue: 'Arm', detail: 'Six hundred pre-flight checks in ninety seconds. Any aircraft that fails is left on the pad and the show recalculates around the hole.' },
      { id: 'c2', tc: '-00:02:00', cue: 'Hold', detail: 'Last wind reading. Above the limit this is where it stops, and it has stopped here four times.' },
      { id: 'c3', tc: '00:00:00', cue: 'Launch', detail: 'Eight waves of seventy-five, eleven seconds apart. The field goes from dark to a hundred and twenty metres of light in ninety seconds.' },
      { id: 'c4', tc: '00:03:40', cue: 'Sphere', detail: 'First hold. Every aircraft inside twenty centimetres of its assigned point or the frame is flagged.' },
      { id: 'c5', tc: '00:06:15', cue: 'Wave', detail: 'The long transition, and the one the audience remembers. Two hundred and forty aircraft are moving at any instant.' },
      { id: 'c6', tc: '00:09:30', cue: 'Ring', detail: 'Final formation, one hundred and eighty metres. Held for forty seconds because a shape needs time to be read.' },
      { id: 'c7', tc: '00:11:00', cue: 'Recover', detail: 'Lights out, then land in reverse wave order onto the same pad each aircraft left.' },
    ],
  },
  /** Go / no-go. Every number is a hard limit, not a preference. */
  minima: {
    heading: 'What stops a show',
    body: 'These are not preferences. Any one of them over the line and the show does not fly, which is written into the contract before a date is held — so that the conversation happens in March rather than on the night.',
    items: [
      { id: 'm1', label: 'Mean wind', limit: 8, unit: 'm/s', reading: 5.2, note: 'At launch height, not at head height. The difference is usually two metres a second and always the wrong way.' },
      { id: 'm2', label: 'Gust', limit: 11, unit: 'm/s', reading: 9.4, note: 'A single gust over the limit inside the last ten minutes holds the launch.' },
      // The one limit that is a floor. Everything else here is a ceiling, and
      // a gauge set that drew all four the same way would be wrong about the
      // one that matters most on a bad night.
      { id: 'm3', label: 'Visibility', limit: 3, unit: 'km', reading: 8, floor: true, note: 'The pilot in command has to see the fleet. Below this the show is flown into cloud and nobody sees anything.' },
      { id: 'm4', label: 'Rain', limit: 0.2, unit: 'mm/h', reading: 0, note: 'The aircraft are rated for light rain. The crowd is not, and neither is a two-hour pack-down.' },
    ],
  },
  stats: {
    heading: 'The fleet',
    items: [
      { value: '600', unit: '', label: 'Aircraft' },
      { value: '11', unit: ' min', label: 'Show length' },
      { value: '20', unit: ' cm', label: 'Position tolerance' },
      { value: '180', unit: ' m', label: 'Ceiling' },
    ],
  },
  rows: {
    heading: 'What a show costs, and why the second one is cheaper',
    body: 'Almost all of it is design, simulation and the licence application — work that happens months before anybody sees a light. Fly the same show twice and the second night is aircraft, crew and insurance only.',
    columns: ['Show', 'Aircraft', 'Design', 'From'],
    items: [
      { id: 'sh1', name: 'Civic, 5 minutes', meta: '150', detail: '6 weeks', price: '£24,000' },
      { id: 'sh2', name: 'Civic, 11 minutes', meta: '300', detail: '9 weeks', price: '£52,000' },
      { id: 'sh3', name: 'Flagship, 11 minutes', meta: '600', detail: '14 weeks', price: '£96,000' },
      { id: 'sh4', name: 'Second night, same show', meta: 'as flown', detail: 'none', price: '£31,000' },
      { id: 'sh5', name: 'Tour, four nights', meta: '300', detail: '9 weeks', price: '£148,000' },
    ],
  },
  close: {
    heading: 'Tell us the field and the date and we will tell you if it is legal',
    body: 'Most enquiries fail on containment, not on money: a two hundred and forty metre buffer is a bigger field than people picture, and it has to be a field you control. We can rule a site in or out from a postcode in about a day.',
    cta: 'Send a postcode',
  },
  adopt: [
    'The swarm is one component and three coordinate sets. Swap the formations for your own and the page is your show, not ours.',
    'The envelope, the stack and the minima board are the three documents every operator already sends as PDFs. They are more persuasive as a page that draws them.',
    'Every figure, price and limit here is invented, and Murmur does not exist. Nothing on this page can be booked.',
  ],
  credits: [],
  signature: 'swarm-morph',
} as const satisfies Vertical;
