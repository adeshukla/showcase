/**
 * Envelope — the show as a site drawing.
 *
 * A Server Component with no JavaScript at all. The section is a scale plan
 * view and a matching elevation, and both are drawn from the same metres in
 * `content/verticals/murmur.ts`, so the picture and the figures cannot drift
 * apart: change the containment radius in the content file and the ring moves.
 *
 * **A drawing, not a diagram.** Every other section on this site that carries
 * numbers draws them as bars, chips or a table. This one is the document an
 * operator actually sends a council — a plan at a stated scale with a north
 * mark and a bar scale — because for this trade the drawing *is* the
 * deliverable, and a page that redraws it as a bar chart is describing the
 * business rather than doing it.
 */

export interface Ring {
  id: string;
  label: string;
  /** Metres from the launch grid. */
  radius: number;
  /** Metres. Zero for the ground-level rings. */
  ceiling: number;
  note: string;
}

/** The plan is drawn in a 560-unit box; the widest ring is 236 units across. */
const BOX = 560;
const C = BOX / 2;
const PLAN_R = 222;

export default function Envelope({ rings }: { rings: readonly Ring[] }) {
  const furthest = Math.max(...rings.map((r) => r.radius));
  const tallest = Math.max(...rings.map((r) => r.ceiling));
  const toPlan = (m: number) => (m / furthest) * PLAN_R;
  /** A round number a bit under half the plan, for the bar scale. */
  const bar = furthest >= 200 ? 100 : 50;

  return (
    <div className="mt-12 grid gap-[clamp(2rem,5vw,4rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
      <div>
        <svg
          viewBox={`0 0 ${BOX} ${BOX}`}
          role="img"
          aria-label={`Scale plan of the flight envelope: ${rings
            .map((r) => `${r.label.toLowerCase()} at ${r.radius} metres`)
            .join(', ')}.`}
          className="w-full"
        >
          {/* Survey grid, at 40 m. Faint, because it is reference and not
              information — but present, because a plan without one reads as
              an illustration. */}
          <g stroke="var(--rule)" strokeWidth="0.5" opacity="0.5">
            {Array.from({ length: 15 }, (_, i) => {
              const at = (i * BOX) / 14;
              return (
                <g key={i}>
                  <line x1={at} y1="0" x2={at} y2={BOX} />
                  <line x1="0" y1={at} x2={BOX} y2={at} />
                </g>
              );
            })}
          </g>

          {[...rings]
            .sort((a, b) => b.radius - a.radius)
            .map((ring) => {
              const r = toPlan(ring.radius);
              const ground = ring.ceiling === 0;
              return (
                <g key={ring.id}>
                  <circle
                    cx={C}
                    cy={C}
                    r={r}
                    fill="none"
                    stroke={ground ? 'var(--muted)' : 'var(--accent)'}
                    strokeWidth={ground ? 1 : 1.5}
                    strokeDasharray={ground ? '5 4' : undefined}
                  />
                  {/* The label sits on the ring's crown, centred, the way a
                      draughtsman writes it — not in a legend. It was on the
                      north-east shoulder first, which put the widest label
                      eighty units outside a 560-unit box. */}
                  <text
                    x={C}
                    y={C - r - 7}
                    textAnchor="middle"
                    fill={ground ? 'var(--muted)' : 'var(--accent)'}
                    fontSize="12"
                    letterSpacing="0.06em"
                  >
                    {ring.label.toUpperCase()} · {ring.radius} m
                  </text>
                </g>
              );
            })}

          {/* The launch grid itself: six hundred pads, drawn as a hatched
              block rather than six hundred squares. */}
          <circle cx={C} cy={C} r={toPlan(rings[0]?.radius ?? 40)} fill="var(--accent)" opacity="0.1" />
          <circle cx={C} cy={C} r="3" fill="var(--fg)" />

          {/* North mark and bar scale — the two things that make it a plan. */}
          <g stroke="var(--fg)" strokeWidth="1" fill="var(--fg)">
            <line x1="34" y1="62" x2="34" y2="30" />
            <path d="M 34 26 l 4 9 l -8 0 z" />
            <text x="44" y="40" fontSize="12" letterSpacing="0.1em">
              N
            </text>
          </g>
          <g>
            <line
              x1="34"
              y1={BOX - 34}
              x2={34 + toPlan(bar)}
              y2={BOX - 34}
              stroke="var(--fg)"
              strokeWidth="1.5"
            />
            <line x1="34" y1={BOX - 39} x2="34" y2={BOX - 29} stroke="var(--fg)" strokeWidth="1.5" />
            <line
              x1={34 + toPlan(bar)}
              y1={BOX - 39}
              x2={34 + toPlan(bar)}
              y2={BOX - 29}
              stroke="var(--fg)"
              strokeWidth="1.5"
            />
            <text x="34" y={BOX - 44} fill="var(--muted)" fontSize="11" letterSpacing="0.08em">
              {bar} m
            </text>
          </g>
        </svg>

        {/* The elevation, because the thing is a cylinder and a plan view of a
            cylinder is a circle — which tells a reader nothing about the part
            that frightens them, the height. */}
        <svg
          viewBox="0 0 560 150"
          role="img"
          aria-label={`Elevation: the flight volume rises to ${tallest} metres.`}
          className="mt-4 w-full"
        >
          <line x1="20" y1="130" x2="540" y2="130" stroke="var(--fg)" strokeWidth="1.5" />
          {rings
            .filter((r) => r.ceiling > 0)
            .map((ring, i) => {
              const h = (ring.ceiling / tallest) * 100;
              const w = (ring.radius / furthest) * 500;
              return (
                <g key={ring.id}>
                  <rect
                    x={280 - w / 2}
                    y={130 - h}
                    width={w}
                    height={h}
                    fill="var(--accent)"
                    opacity={0.08 + i * 0.05}
                    stroke="var(--accent)"
                    strokeWidth="1"
                  />
                  <text
                    x={280 + w / 2 + 8}
                    y={135 - h}
                    fill="var(--accent)"
                    fontSize="11"
                    letterSpacing="0.08em"
                  >
                    {ring.ceiling} m
                  </text>
                </g>
              );
            })}
          <text x="20" y="146" fill="var(--muted)" fontSize="11" letterSpacing="0.08em">
            ELEVATION · LOOKING NORTH
          </text>
        </svg>
      </div>

      {/* The same four figures in words. Not a legend to the drawing — the
          drawing is already labelled — but the reason each number is what it
          is, which is the part a council asks about. */}
      <dl className="grid content-start gap-0">
        {rings.map((ring) => (
          <div key={ring.id} className="border-t border-[var(--rule)] py-5 first:border-t-0 first:pt-0">
            <dt className="flex items-baseline justify-between gap-4">
              <span className="text-[length:var(--text-lg)]">{ring.label}</span>
              <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.12em] text-[var(--accent)] tabular-nums">
                {ring.radius} m{ring.ceiling > 0 ? ` · ${ring.ceiling} m up` : ''}
              </span>
            </dt>
            <dd className="mt-2 max-w-[48ch] text-[length:var(--text-sm)] text-[var(--muted)]">
              {ring.note}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
