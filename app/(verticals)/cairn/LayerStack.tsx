/**
 * LayerStack — the deliverable, drawn as the stack it is.
 *
 * A Server Component.
 *
 * GIS has drawn data this way — exploded isometric planes, one per layer,
 * measurement at the bottom and interpretation at the top — for as long as
 * there has been GIS, and a survey practice's clients already read it
 * fluently. That is the argument for using it here rather than inventing
 * something: this section is the one place on the site where the *most*
 * conventional drawing is the best one.
 *
 * The planes are isometric rhombi, not perspective, because an axonometric
 * has no vanishing point and every layer is therefore the same size — which
 * is the claim being made. A perspective stack would say the bottom layer is
 * bigger, and the bottom layer is not bigger, it is just underneath.
 *
 * The labels are real text next to the drawing rather than inside it, with a
 * leader to each plane, so the whole section reads without the SVG.
 */

export interface Layer {
  id: string;
  name: string;
  format: string;
  size: string;
  note: string;
}

const W = 300;
const D = 116;
const STEP = 74;
const PAD = 26;

export default function LayerStack({ items }: { items: readonly Layer[] }) {
  const height = PAD * 2 + D + STEP * (items.length - 1);
  const cx = W / 2 + PAD;
  /** Drawn top-down, so items[0] — the measurement — is at the bottom. */
  const drawn = [...items].reverse();

  return (
    <div className="mt-12 grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]">
      <svg
        viewBox={`0 0 ${W + PAD * 2} ${height}`}
        role="img"
        aria-label={`Five layers, stacked: ${items
          .map((i) => i.name.toLowerCase())
          .join(', then ')}, with the point cloud at the bottom.`}
        className="w-full lg:sticky lg:top-24 lg:self-start"
      >
        {drawn.map((layer, i) => {
          const cy = PAD + D / 2 + i * STEP;
          const points = [
            `${cx},${cy - D / 2}`,
            `${cx + W / 2},${cy}`,
            `${cx},${cy + D / 2}`,
            `${cx - W / 2},${cy}`,
          ].join(' ');
          // The bottom plane is the measurement; everything above it is
          // derived, and the fill says so without a word.
          const measured = i === drawn.length - 1;
          return (
            <g key={layer.id}>
              <polygon
                points={points}
                fill={measured ? 'var(--accent)' : 'var(--fg)'}
                fillOpacity={measured ? 0.16 : 0.05}
                stroke={measured ? 'var(--accent)' : 'var(--rule)'}
                strokeWidth={measured ? 1.5 : 1}
              />
              {/* A leader from the plane's right vertex out to its label. */}
              <line
                x1={cx + W / 2}
                y1={cy}
                x2={W + PAD * 2}
                y2={cy}
                stroke="var(--rule)"
                strokeWidth="0.75"
                strokeDasharray="2 3"
              />
              {/* The vertical that makes it a stack rather than five
                  unrelated planes. */}
              {i < drawn.length - 1 ? (
                <line
                  x1={cx - W / 2}
                  y1={cy}
                  x2={cx - W / 2}
                  y2={cy + STEP}
                  stroke="var(--rule)"
                  strokeWidth="0.75"
                />
              ) : null}
            </g>
          );
        })}
      </svg>

      <ol className="grid gap-0">
        {drawn.map((layer, i) => (
          <li
            key={layer.id}
            className="border-t border-[var(--rule)] py-5 first:border-t-0 first:pt-0"
            style={{ minHeight: `${STEP}px` }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
              <h3 className="text-[length:var(--text-lg)]">{layer.name}</h3>
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.12em] text-[var(--muted)] uppercase tabular-nums">
                {layer.format} · {layer.size}
              </p>
            </div>
            <p className="mt-2 max-w-[54ch] text-[length:var(--text-sm)] text-[var(--muted)]">
              {layer.note}
            </p>
            {i === drawn.length - 1 ? (
              <p className="mt-3 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--accent)] uppercase">
                ↑ Everything above this line is derived from this one
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
