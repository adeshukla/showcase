/**
 * RoastCurve
 * Owner: nobody yet. Server Component, no JavaScript.
 * Reduced motion: identical — the static markup IS the finished curve.
 * Mobile: scrolls horizontally inside its own container, set by the caller.
 *
 * Drawn in by <Reveal variant="draw">: the path carries pathLength="1" so a
 * dash of 1 is the whole line, and arming (below the fold, motion allowed)
 * offsets it to 1 before the transition runs it to 0. It never *creates* the
 * path — the server-rendered state is the complete chart, which is what makes
 * the no-JS and reduced-motion paths free.
 */

const WIDTH = 720;
const HEIGHT = 320;
const PAD = { top: 24, right: 24, bottom: 40, left: 48 };

/** Minutes → x, °C → y. Domain covers the published batch: 0–13 min, 80–220°C. */
const x = (minutes: number) =>
  PAD.left + (minutes / 13) * (WIDTH - PAD.left - PAD.right);
const y = (celsius: number) =>
  HEIGHT - PAD.bottom - ((celsius - 80) / 140) * (HEIGHT - PAD.top - PAD.bottom);

/** The measured curve: charge, turnaround dip, the long rise, first crack, drop. */
const SAMPLES: ReadonlyArray<readonly [number, number]> = [
  [0, 190],
  [0.6, 120],
  [1.67, 92],
  [3, 112],
  [4.5, 132],
  [6.33, 150],
  [7.5, 168],
  [9.07, 196],
  [10.2, 203],
  [11.67, 209],
];

const path = SAMPLES.map(([m, c], i) => `${i === 0 ? 'M' : 'L'}${x(m).toFixed(1)} ${y(c).toFixed(1)}`).join(' ');

const MARKS: ReadonlyArray<readonly [number, number, string]> = [
  [1.67, 92, 'Turnaround'],
  [9.07, 196, 'First crack'],
  [11.67, 209, 'Drop'],
];

export default function RoastCurve({
  points,
}: {
  points: ReadonlyArray<{ time: string; temp: string; label: string }>;
}) {
  const summary = points.map((p) => `${p.label} at ${p.time}, ${p.temp}`).join('. ');

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-labelledby="roast-curve-title roast-curve-desc"
      className="h-auto w-full min-w-[36rem]"
    >
      <title id="roast-curve-title">Roast curve, Huila washed, batch 219</title>
      <desc id="roast-curve-desc">
        Bean temperature against time over eleven minutes and forty seconds. {summary}. The same
        figures are in the table below this chart.
      </desc>

      {/* Gridlines every 40°C */}
      {[80, 120, 160, 200].map((celsius) => (
        <g key={celsius}>
          <line
            x1={PAD.left}
            x2={WIDTH - PAD.right}
            y1={y(celsius)}
            y2={y(celsius)}
            stroke="var(--rule)"
            strokeWidth="1"
          />
          <text
            x={PAD.left - 10}
            y={y(celsius) + 4}
            textAnchor="end"
            fill="var(--muted)"
            fontSize="11"
          >
            {celsius}
          </text>
        </g>
      ))}

      {/* Minute ticks */}
      {[0, 3, 6, 9, 12].map((minute) => (
        <text key={minute} x={x(minute)} y={HEIGHT - 14} textAnchor="middle" fill="var(--muted)" fontSize="11">
          {minute}:00
        </text>
      ))}

      <path
        d={path}
        pathLength={1}
        className="draw-path"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {MARKS.map(([minute, celsius, label]) => (
        <g
          key={label}
          className="draw-fade"
          // Each mark appears as the line reaches it.
          style={{ ['--draw-delay' as string]: `${(0.2 + (minute / 13) * 1.5).toFixed(2)}s` }}
        >
          <circle cx={x(minute)} cy={y(celsius)} r="4" fill="var(--accent)" />
          <text
            x={x(minute)}
            y={y(celsius) - 12}
            textAnchor="middle"
            fill="var(--fg)"
            fontSize="12"
          >
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}
