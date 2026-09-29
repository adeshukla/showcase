'use client';

/**
 * TubeBench — the wall, drawn to scale.
 *
 * The third control panel. This one does not change the frame's shape at
 * all; it changes what the tube is *made of*, and the only way to show that
 * is a cut through the wall.
 *
 * **Butting is the section.** A bicycle tube is thicker at its ends, where
 * the heat of brazing and the load of the joint both go, and thinner in the
 * middle where neither does. The difference between a workhorse and a
 * featherweight is about two tenths of a millimetre, which is why this is
 * drawn at a scale where two tenths is visible — the vertical is exaggerated
 * about forty times against the horizontal and the caption says so, because
 * an unlabelled exaggerated scale is a lie.
 *
 * Weight and price are read straight off the chosen tube set. Nothing is
 * interpolated and nothing is invented at render time.
 */

import { useState } from 'react';

export interface TubeSet {
  id: string;
  name: string;
  /** Butted wall profile, millimetres: end, centre, end. */
  wall: readonly number[];
  grams: number;
  extra: number;
  note: string;
}

const W = 900;
// Tall enough for the thickest wall *and* the figure written above it —
// at 240 the 0.90 labels sat on y = 0 and were clipped away.
const H = 300;
const MID = H / 2;
/** Millimetres of wall → SVG units. Deliberately huge, and captioned. */
const SCALE = 118;

export default function TubeBench({ items }: { items: readonly TubeSet[] }) {
  const [id, setId] = useState(items[0]?.id ?? '');
  const tube = items.find((t) => t.id === id) ?? items[0]!;
  const lightest = Math.min(...items.map((t) => t.grams));

  const [endWall, midWall] = [tube.wall[0]!, tube.wall[1]!];
  const eh = endWall * SCALE;
  const mh = midWall * SCALE;
  /** Where the butt tapers: real tubes transition over about 40 mm. */
  const t1 = W * 0.22;
  const t2 = W * 0.3;
  const t3 = W * 0.7;
  const t4 = W * 0.78;

  const wallPath = (sign: 1 | -1) =>
    [
      `M 0 ${MID + sign * 0}`,
      `L 0 ${MID + sign * eh}`,
      `L ${t1} ${MID + sign * eh}`,
      `L ${t2} ${MID + sign * mh}`,
      `L ${t3} ${MID + sign * mh}`,
      `L ${t4} ${MID + sign * eh}`,
      `L ${W} ${MID + sign * eh}`,
      `L ${W} ${MID}`,
      'Z',
    ].join(' ');

  return (
    <div data-bench="tubes" className="mt-14">
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setId(item.id)}
            aria-pressed={item.id === tube.id}
            className="coldset-chip"
          >
            {item.name}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]">
        <figure>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={`Section through a ${tube.name} tube: ${endWall} millimetre walls at the ends, ${midWall} in the middle.`}
            className="w-full"
          >
            {/* The bore. */}
            <rect x="0" y={MID - mh} width={W} height={mh * 2} fill="var(--bg)" />
            <path d={wallPath(1)} fill="var(--accent)" fillOpacity="0.85" />
            <path d={wallPath(-1)} fill="var(--accent)" fillOpacity="0.85" />
            {/* Centreline — the convention that says this is a section. */}
            <line
              x1="0"
              y1={MID}
              x2={W}
              y2={MID}
              stroke="var(--fg)"
              strokeWidth="1.5"
              strokeDasharray="22 7 4 7"
              opacity="0.55"
            />
            <g fill="var(--fg)" fontSize="26" letterSpacing="1">
              <text x="12" y={MID - eh - 14}>
                {endWall.toFixed(2)}
              </text>
              <text x={W / 2} y={MID - mh - 14} textAnchor="middle">
                {midWall.toFixed(2)}
              </text>
              <text x={W - 12} y={MID - eh - 14} textAnchor="end">
                {tube.wall[2]!.toFixed(2)}
              </text>
            </g>
          </svg>
          <figcaption className="mt-3 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.1em] text-[var(--muted)] uppercase">
            Wall thickness in millimetres · vertical scale exaggerated ×40
          </figcaption>
        </figure>

        <div className="grid content-start gap-6 border-t border-[var(--rule)] pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-[clamp(1.25rem,2.5vw,2rem)]">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
              Frame weight
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-mono)] text-[length:var(--text-xl)] leading-none tabular-nums">
              {(tube.grams / 1000).toFixed(2)}
              <span className="text-[length:var(--text-sm)] text-[var(--accent)]"> kg</span>
            </p>
            <p className="mt-1 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] tabular-nums">
              {tube.grams === lightest
                ? 'lightest here'
                : `+${tube.grams - lightest} g on the lightest`}
            </p>
          </div>

          <div>
            <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
              On the frame price
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-mono)] text-[length:var(--text-xl)] leading-none tabular-nums">
              {tube.extra === 0 ? 'included' : `+£${tube.extra.toLocaleString('en-GB')}`}
            </p>
          </div>

          <p className="max-w-[34ch] text-[length:var(--text-sm)] text-[var(--muted)]">
            {tube.note}
          </p>
        </div>
      </div>

      {/* Every tube set's figures, for a reader who is not pointing at
          anything — and for anyone who cannot. */}
      <table className="sr-only">
        <caption>Tube sets</caption>
        <thead>
          <tr>
            <th scope="col">Tube set</th>
            <th scope="col">Wall, end</th>
            <th scope="col">Wall, centre</th>
            <th scope="col">Frame weight</th>
            <th scope="col">Extra</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <th scope="row">{item.name}</th>
              <td>{item.wall[0]} mm</td>
              <td>{item.wall[1]} mm</td>
              <td>{item.grams} g</td>
              <td>{item.extra === 0 ? 'included' : `£${item.extra}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
