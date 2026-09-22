/**
 * ExplodedView
 * Owner: CSS via <Reveal variant="draw">: every outline is a `.draw-path`
 *   (pathLength=1) and each label a `.draw-fade`, top part first.
 * Reduced motion / no JS: the finished drawing.
 *
 * Deliberately 2D. A second WebGL scene would breach the two-technique ceiling
 * (docs/experiences/02-monolith.md, scene 5). Six parts in an isometric stack,
 * each outline drawn as three visible faces of a slab.
 */

const W = 760;
const H = 560;

/** Isometric slab outline: top face plus the two visible side faces. */
function slab(cx: number, cy: number, w: number, d: number, h: number): string {
  const dx = w / 2;
  const dy = d / 4;
  const top = `M${cx} ${cy - dy} L${cx + dx} ${cy} L${cx} ${cy + dy} L${cx - dx} ${cy} Z`;
  const sides = `M${cx - dx} ${cy} V${cy + h} L${cx} ${cy + dy + h} L${cx + dx} ${cy + h} V${cy} M${cx} ${cy + dy} V${cy + dy + h}`;
  return `${top} ${sides}`;
}

const LAYOUT: ReadonlyArray<{ id: string; y: number; w: number; d: number; h: number }> = [
  { id: 'hand', y: 60, w: 70, d: 70, h: 4 },
  { id: 'dial', y: 130, w: 250, d: 250, h: 6 },
  { id: 'case', y: 220, w: 280, d: 280, h: 60 },
  { id: 'movement', y: 340, w: 150, d: 150, h: 22 },
  { id: 'ballast', y: 420, w: 230, d: 230, h: 26 },
  { id: 'foot', y: 500, w: 260, d: 260, h: 4 },
];

export default function ExplodedView({
  parts,
}: {
  parts: ReadonlyArray<{ id: string; label: string; note: string }>;
}) {
  const cx = 300;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="h-auto w-full min-w-[34rem] max-w-3xl">
      {/* The axis the parts assemble along. */}
      <path
        d={`M${cx} 40 V${H - 20}`}
        pathLength={1}
        className="draw-path"
        stroke="var(--rule)"
        strokeDasharray="4 6"
        fill="none"
      />
      {LAYOUT.map((slot, index) => {
        const part = parts.find((p) => p.id === slot.id);
        const delay = `${(index * 0.18).toFixed(2)}s`;
        return (
          <g key={slot.id}>
            <path
              d={slab(cx, slot.y, slot.w, slot.d, slot.h)}
              pathLength={1}
              className="draw-path"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.4"
              strokeLinejoin="round"
              style={{ ['--path-delay' as string]: delay, ['--draw-duration' as string]: '1.2s' }}
            />
            <g
              className="draw-fade"
              style={{ ['--draw-delay' as string]: `${(0.9 + index * 0.18).toFixed(2)}s` }}
            >
              <path
                d={`M${cx + slot.w / 2 + 12} ${slot.y + 4} H${cx + 190}`}
                stroke="var(--rule)"
                strokeWidth="1"
              />
              <text x={cx + 200} y={slot.y + 8} fill="var(--fg)" fontSize="15">
                {part?.label}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
