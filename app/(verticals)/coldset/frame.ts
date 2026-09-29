/**
 * The frame, as arithmetic.
 *
 * This is the one piece of maths the whole page runs on. Four sections drive
 * it — the fit sliders, the geometry sliders, the tube set and the paint
 * bench — and they all call this, so the drawing cannot disagree with itself
 * between sections. Getting this right once is the reason the rest of the
 * page is small.
 *
 * Everything is in millimetres, in the frame of reference a builder actually
 * uses: **the bottom bracket is the origin**, x is forward, y is up. Every
 * published geometry table on earth is quoted this way, which means the
 * numbers on the page and the numbers in the drawing are the same numbers.
 */

export interface Geometry {
  /** Head angle from horizontal, degrees. */
  head: number;
  /** Seat angle from horizontal, degrees. */
  seat: number;
  /** Horizontal from bottom bracket to the top of the head tube. */
  reach: number;
  /** Vertical from bottom bracket to the top of the head tube. */
  stack: number;
  /** Bottom bracket to rear axle. */
  chainstay: number;
  /** How far the axles sit above the bottom bracket. */
  drop: number;
  /** Head tube length. */
  headTube: number;
  /** Fork offset, perpendicular to the steerer. */
  offset: number;
  /** Seat tube, bottom bracket to the top of the tube (not the saddle). */
  seatTube: number;
  /** Centre of the saddle above the bottom bracket, along the seat tube. */
  saddle: number;
  /** Wheel plus tyre. */
  wheel: number;
}

export type Point = readonly [number, number];

export interface Frame {
  bb: Point;
  rearAxle: Point;
  frontAxle: Point;
  /** Top and bottom of the head tube. */
  headTop: Point;
  headBottom: Point;
  /** Top of the seat tube, and the saddle above it on the same axis. */
  seatTop: Point;
  saddleTop: Point;
  /** Where the top tube meets the seat tube — level with the head tube top
   *  for a classic level top tube, or on the seat tube if that is lower. */
  topTubeSeat: Point;
  ground: number;
  trail: number;
  wheelbase: number;
  standover: number;
}

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Move `d` from `p` along a unit vector. */
function along(p: Point, ux: number, uy: number, d: number): Point {
  return [p[0] + ux * d, p[1] + uy * d];
}

export function buildFrame(g: Geometry): Frame {
  const bb: Point = [0, 0];
  const ha = rad(g.head);
  const sa = rad(g.seat);

  // The rear axle sits `drop` above the bottom bracket, `chainstay` away.
  const rearX = -Math.sqrt(Math.max(1, g.chainstay * g.chainstay - g.drop * g.drop));
  const rearAxle: Point = [rearX, g.drop];

  const headTop: Point = [g.reach, g.stack];
  // Down the head tube is forward and down: the steerer leans back, so
  // travelling down it moves you towards the front wheel.
  const headBottom = along(headTop, Math.cos(ha), -Math.sin(ha), g.headTube);

  // The fork: continue down the steerer until the axle is level with the rear
  // one, then step forward by the offset, perpendicular to the steerer.
  const axial = (headBottom[1] - g.drop + g.offset * Math.cos(ha)) / Math.sin(ha);
  const frontAxle: Point = [
    headBottom[0] + Math.cos(ha) * axial + Math.sin(ha) * g.offset,
    g.drop,
  ];

  // Up the seat tube is up and back.
  const seatTop = along(bb, -Math.cos(sa), Math.sin(sa), g.seatTube);
  const saddleTop = along(bb, -Math.cos(sa), Math.sin(sa), g.saddle);

  // A level top tube: where the head tube top's height crosses the seat tube.
  // If the seat tube is shorter than that, it lands on the top of it instead,
  // which is what a sloping top tube is.
  const alongSeat = g.stack / Math.sin(sa);
  const topTubeSeat =
    alongSeat <= g.seatTube ? along(bb, -Math.cos(sa), Math.sin(sa), alongSeat) : seatTop;

  const ground = g.drop - g.wheel;

  // Trail: how far behind the steering axis the tyre contact patch sits. The
  // single most useful number in frame geometry and the one nobody quotes.
  const trail = (g.wheel * Math.cos(ha) - g.offset) / Math.sin(ha);

  return {
    bb,
    rearAxle,
    frontAxle,
    headTop,
    headBottom,
    seatTop,
    saddleTop,
    topTubeSeat,
    ground,
    trail,
    wheelbase: frontAxle[0] - rearAxle[0],
    // Height of the top tube above the ground, at its midpoint — the number
    // that decides whether you can stand over it.
    standover: (headTop[1] + topTubeSeat[1]) / 2 - ground,
  };
}

/**
 * A size, from a body.
 *
 * Saddle height is inseam × 0.883 from the centre of the bottom bracket — a
 * rule of thumb from the 1980s that is still right to within about five
 * millimetres for almost everybody, which is why it has outlived every
 * proprietary system sold to replace it.
 */
export function fitFrom(heightCm: number, inseamCm: number) {
  const saddle = inseamCm * 10 * 0.883;
  // Seat tube is shorter than saddle height by the post that sticks out.
  const seatTube = Math.round(inseamCm * 10 * 0.65);
  const torso = heightCm - inseamCm;
  // Reach follows the torso rather than the total height: two riders of the
  // same height with a 6 cm difference in leg length need different frames,
  // and this is the whole reason a shop tape measure is not enough.
  //
  // Anchored on a real frame — 385 mm of reach for a 94 cm torso, which is a
  // 178 cm rider with an 84 cm inside leg — and moving 1.6 mm per centimetre
  // either side of it. The first version used a coefficient of 2.05 against
  // an unanchored 330 mm base and produced 498 to 543 mm across the slider's
  // range, which is not a bicycle: real reach lives between about 360 and
  // 410, and the drawing showed it.
  const reach = Math.round(385 + (torso - 94) * 1.6);
  const stack = Math.round(430 + inseamCm * 1.7);
  const label =
    seatTube < 500 ? 'XS' : seatTube < 540 ? 'S' : seatTube < 570 ? 'M' : seatTube < 600 ? 'L' : 'XL';
  return { saddle: Math.round(saddle), seatTube, reach, stack, label };
}

/** The drawing's coordinate space. Fixed, so the frame does not jump about
 *  inside its own box every time a slider moves. */
export const VIEW = { w: 1820, h: 1080, ox: 810, oy: 735 } as const;

/** Frame millimetres → SVG units. y flips, because SVG counts downwards. */
export function toSvg(p: Point): Point {
  return [p[0] + VIEW.ox, VIEW.oy - p[1]];
}

export function path(...points: Point[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toSvg(p).map((n) => n.toFixed(1)).join(' ')}`).join(' ');
}
