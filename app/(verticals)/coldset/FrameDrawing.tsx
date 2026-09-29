/**
 * FrameDrawing — the object the whole page is about.
 *
 * A pure function of its props, with no state and no hooks, so it can be
 * server-rendered in the hero and driven by four different sets of controls
 * further down without any of them knowing about each other. That is the
 * structural idea of this page: **one drawing, four control panels**, and the
 * reader is taught to read the same object a different way in each section.
 *
 * Tube *widths* are real diameters rather than a uniform stroke, because a
 * down tube is half again the diameter of a seat stay and a drawing that
 * hides that is a diagram of a bicycle rather than a drawing of this one.
 *
 * Nothing here animates. The motion is entirely in the geometry changing
 * underneath it, which is CSS-free and costs one re-render of a few dozen
 * path strings — cheaper than transitioning anything, and it means the
 * drawing is correct at every intermediate value rather than lagging the
 * number printed beside it.
 */

import { buildFrame, toSvg, VIEW, type Geometry, type Point } from './frame';

export interface FrameDrawingProps {
  geometry: Geometry;
  /** Main colour of the tubes. */
  main?: string;
  /** Head tube, seat tube panel and lug lining. */
  accent?: string;
  /** Wall thickness of the drawn tubes, scaled from the tube set. */
  gauge?: number;
  /** Dimension lines for reach, stack and the wheelbase. */
  annotate?: 'none' | 'fit' | 'geometry';
  /** Stroke-dash the tubes so they can be drawn in by CSS. */
  drawIn?: boolean;
  className?: string;
  title: string;
}

/** Outside diameters, millimetres. Not decorative — a seat stay really is
 *  this much thinner than a down tube and the drawing should say so. */
const DIA = { down: 34, top: 28, seat: 30, head: 36, chain: 22, stay: 16, fork: 26 } as const;

function Tube({
  a,
  b,
  dia,
  colour,
  gauge = 1,
  name,
}: {
  a: Point;
  b: Point;
  dia: number;
  colour: string;
  gauge?: number;
  /** Names the tube so the hero's assembly can address it. */
  name: string;
}) {
  const [x1, y1] = toSvg(a);
  const [x2, y2] = toSvg(b);
  // The real length, so a dash can be set to exactly it and the tube draws
  // in at a rate that matches how long it is rather than how many there are.
  const len = Math.hypot(x2 - x1, y2 - y1);
  return (
    <line
      data-tube={name}
      data-len={Math.round(len)}
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={colour}
      strokeWidth={dia * gauge}
      strokeLinecap="round"
    />
  );
}

/** A wheel, with spokes — because a circle cannot be seen to turn. */
function Wheel({
  at,
  r,
  colour,
  which,
}: {
  at: Point;
  r: number;
  colour: string;
  which: 'rear' | 'front';
}) {
  const [cx, cy] = at;
  return (
    <g data-wheel={which} data-cx={cx.toFixed(1)} data-cy={cy.toFixed(1)}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={colour} strokeWidth="7" opacity="0.55" />
      <circle cx={cx} cy={cy} r={r * 0.11} fill="none" stroke={colour} strokeWidth="5" opacity="0.5" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <line
            key={i}
            x1={cx + Math.cos(a) * r * 0.11}
            y1={cy + Math.sin(a) * r * 0.11}
            x2={cx + Math.cos(a) * r * 0.97}
            y2={cy + Math.sin(a) * r * 0.97}
            stroke={colour}
            strokeWidth="2.4"
            opacity="0.33"
          />
        );
      })}
    </g>
  );
}

export default function FrameDrawing({
  geometry,
  main = 'currentColor',
  accent = 'currentColor',
  gauge = 1,
  annotate = 'none',
  drawIn = false,
  className,
  title,
}: FrameDrawingProps) {
  const f = buildFrame(geometry);
  const wheel = geometry.wheel;

  const [rx, ry] = toSvg(f.rearAxle);
  const [fx, fy] = toSvg(f.frontAxle);
  const [bx, by] = toSvg(f.bb);
  const [sx, sy] = toSvg(f.saddleTop);

  // Dimension helpers, in SVG space.
  const dim = (from: Point, to: Point, label: string, side: 'top' | 'bottom') => {
    const [ax, ay] = toSvg(from);
    const [bx2, by2] = toSvg(to);
    const y = side === 'top' ? Math.min(ay, by2) - 54 : Math.max(ay, by2) + 62;
    return (
      <g stroke={accent} fill={accent} strokeWidth="2">
        <line x1={ax} y1={ay} x2={ax} y2={y} strokeDasharray="6 7" opacity="0.5" />
        <line x1={bx2} y1={by2} x2={bx2} y2={y} strokeDasharray="6 7" opacity="0.5" />
        <line x1={ax} y1={y} x2={bx2} y2={y} />
        <path d={`M ${ax} ${y} l 14 -6 l 0 12 z`} stroke="none" />
        <path d={`M ${bx2} ${y} l -14 -6 l 0 12 z`} stroke="none" />
        <text
          x={(ax + bx2) / 2}
          y={y - 12}
          textAnchor="middle"
          stroke="none"
          fontSize="34"
          letterSpacing="1"
        >
          {label}
        </text>
      </g>
    );
  };

  return (
    <svg
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      role="img"
      aria-label={title}
      className={className}
      // The whole drawing shares one dash length so a single CSS rule can
      // stroke every tube on at once. See `.coldset-draw` in globals.css.
      data-draw={drawIn ? '1' : undefined}
    >
      {/* Ground line. Everything on a bike is measured from the axles, but a
          reader reads a bicycle as standing on something. */}
      <line
        x1="0"
        y1={toSvg([0, f.ground])[1]}
        x2={VIEW.w}
        y2={toSvg([0, f.ground])[1]}
        stroke={accent}
        strokeWidth="2"
        opacity="0.28"
      />

      <g className="coldset-wheels">
        <Wheel at={[rx, ry]} r={wheel} colour={accent} which="rear" />
        <Wheel at={[fx, fy]} r={wheel} colour={accent} which="front" />
      </g>

      <g className="coldset-tubes" fill="none">
        {/* Rear triangle first, so the seat tube sits on top of it. */}
        <Tube name="chainstay" a={f.bb} b={f.rearAxle} dia={DIA.chain} colour={main} gauge={gauge} />
        <Tube name="seatstay" a={f.rearAxle} b={f.seatTop} dia={DIA.stay} colour={main} gauge={gauge} />
        {/* Fork. */}
        <Tube name="fork" a={f.headBottom} b={f.frontAxle} dia={DIA.fork} colour={main} gauge={gauge} />
        {/* Main triangle. */}
        <Tube name="downtube" a={f.bb} b={f.headBottom} dia={DIA.down} colour={main} gauge={gauge} />
        <Tube name="toptube" a={f.headTop} b={f.topTubeSeat} dia={DIA.top} colour={main} gauge={gauge} />
        <Tube name="seattube" a={f.bb} b={f.seatTop} dia={DIA.seat} colour={main} gauge={gauge} />
        {/* Head tube, in the accent — it is the panel every painter uses. */}
        <Tube name="headtube" a={f.headTop} b={f.headBottom} dia={DIA.head} colour={accent} gauge={gauge} />
      </g>

      {/* Seat post and saddle. The post visibly grows as the saddle height
          does, which is the fit section's whole feedback loop. */}
      <g data-part="post" stroke={main} fill="none">
        <line
          x1={toSvg(f.seatTop)[0]}
          y1={toSvg(f.seatTop)[1]}
          x2={sx}
          y2={sy}
          strokeWidth={20 * gauge}
          strokeLinecap="round"
        />
      </g>
      <g data-part="saddle" fill={accent} stroke="none">
        <rect x={sx - 78} y={sy - 20} width="156" height="18" rx="9" />
        <circle cx={bx} cy={by} r="22" />
      </g>

      {annotate === 'fit' ? (
        <>
          {dim(f.bb, [f.bb[0], f.saddleTop[1]], `saddle ${Math.round(f.saddleTop[1])}`, 'top')}
          {dim([f.ground, 0], [f.wheelbase, 0], '', 'bottom')}
        </>
      ) : null}

      {annotate === 'geometry' ? (
        <>
          {dim(f.bb, [f.headTop[0], 0], `reach ${Math.round(geometry.reach)}`, 'bottom')}
          {/* The steering axis, extended to the ground — trail is the gap
              between where it lands and where the tyre touches, and drawing
              it is the only way that number ever means anything. */}
          <g stroke={accent} strokeWidth="2.5" opacity="0.75">
            <line
              x1={toSvg(f.headTop)[0]}
              y1={toSvg(f.headTop)[1]}
              x2={toSvg([
                f.headTop[0] + (f.headTop[1] - f.ground) / Math.tan((geometry.head * Math.PI) / 180),
                f.ground,
              ])[0]}
              y2={toSvg([0, f.ground])[1]}
              strokeDasharray="10 8"
            />
          </g>
          <g stroke={accent} strokeWidth="4" fill={accent}>
            <line
              x1={toSvg([
                f.headTop[0] + (f.headTop[1] - f.ground) / Math.tan((geometry.head * Math.PI) / 180),
                f.ground,
              ])[0]}
              y1={toSvg([0, f.ground])[1]}
              x2={fx}
              y2={toSvg([0, f.ground])[1]}
            />
            <text
              x={(toSvg([
                f.headTop[0] + (f.headTop[1] - f.ground) / Math.tan((geometry.head * Math.PI) / 180),
                f.ground,
              ])[0] +
                fx) /
                2}
              y={toSvg([0, f.ground])[1] + 42}
              textAnchor="middle"
              stroke="none"
              fontSize="34"
            >
              trail {Math.round(f.trail)}
            </text>
          </g>
        </>
      ) : null}
    </svg>
  );
}
