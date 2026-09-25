'use client';

/**
 * FlavourWheel — /tidepool's pointer-driven section.
 * Owner: one SVG polygon whose points are interpolated by the rAF governor, so
 *   the shape *travels* between coffees instead of cutting. Nothing runs once
 *   it has arrived.
 * Reduced motion: the polygon jumps straight to the selected shape. The
 *   information is identical; only the tween is gone.
 * No JS: the first coffee's shape is in the server HTML, and the list beside it
 *   is a complete table of every score. Nothing is only available on hover.
 *
 * **Why a tween and not a CSS transition.** An SVG `points` attribute is not an
 * animatable CSS property, so a radar chart that changes shape either snaps or
 * needs its vertices interpolated by hand. Interpolating them is what makes
 * this read as one shape being pulled into another rather than as six different
 * charts being swapped — which is the entire reason to build it.
 *
 * Every roaster has these numbers for every lot and essentially none of them
 * publish it: the tasting note on the bag is the poem, the score sheet is the
 * measurement. Showing both is the point of the section.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';

export interface FlavourWheelProps {
  axes: readonly string[];
  products: readonly { id: string; name: string; origin: string; notes: string }[];
  scores: Record<string, readonly number[]>;
}

const SIZE = 240;
const CENTRE = SIZE / 2;
const RADIUS = 88;

/** Vertex for axis `i` of `count`, at 0–1 of the way out. Twelve o'clock first. */
function vertex(i: number, count: number, value: number) {
  const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
  return [CENTRE + Math.cos(angle) * RADIUS * value, CENTRE + Math.sin(angle) * RADIUS * value];
}

const toPoints = (values: readonly number[]) =>
  values.map((v, i) => vertex(i, values.length, v / 10).map((n) => n.toFixed(1)).join(',')).join(' ');

export default function FlavourWheel({ axes, products, scores }: FlavourWheelProps) {
  const first = products[0];
  const initial = scores[first?.id ?? ''] ?? [];
  const polygon = useRef<SVGPolygonElement>(null);
  // Both seeded from the same prop rather than one from the other: reading
  // `current.current` during render is a ref read during render, which React's
  // lint rule rejects and which would go stale on a re-render anyway.
  const current = useRef<number[]>([...initial]);
  const target = useRef<number[]>([...initial]);
  const running = useRef(false);
  const [active, setActive] = useState(first?.id ?? '');

  const { reducedMotion, tier, ready } = useMotionState();
  const animated = ready && !reducedMotion && tier !== 'low';

  const select = useCallback(
    (id: string) => {
      setActive(id);
      const next = scores[id];
      if (!next) return;
      target.current = [...next];

      if (!animated) {
        current.current = [...next];
        polygon.current?.setAttribute('points', toPoints(next));
        return;
      }
      if (running.current) return;
      running.current = true;

      const unregister = register('tidepool:flavour-wheel', (_time, delta) => {
        // A fixed fraction of the remaining distance each frame: fast at first,
        // easing in naturally, and it never overshoots.
        const step = Math.min(1, (delta / 1000) * 7);
        let moving = false;
        current.current = current.current.map((value, i) => {
          const to = target.current[i] ?? value;
          const moved = value + (to - value) * step;
          if (Math.abs(to - moved) > 0.01) moving = true;
          return moved;
        });
        polygon.current?.setAttribute('points', toPoints(current.current));
        if (!moving) {
          running.current = false;
          unregister();
        }
      });
    },
    [animated, scores],
  );

  useEffect(
    () => () => {
      running.current = false;
    },
    [],
  );

  const activeProduct = products.find((p) => p.id === active) ?? first;

  return (
    <div className="mt-12 grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`Cupping scores for ${activeProduct?.name ?? ''}. Every score is also in the table beside this chart.`}
          className="w-full max-w-[22rem]"
        >
          {/* Rings. */}
          {[0.25, 0.5, 0.75, 1].map((r) => (
            <polygon
              key={r}
              points={axes.map((_, i) => vertex(i, axes.length, r).map((n) => n.toFixed(1)).join(',')).join(' ')}
              fill="none"
              stroke="var(--rule)"
              strokeWidth="0.6"
            />
          ))}
          {/* Spokes and labels. */}
          {axes.map((axis, i) => {
            const [x, y] = vertex(i, axes.length, 1);
            const [lx, ly] = vertex(i, axes.length, 1.22);
            return (
              <g key={axis}>
                <line x1={CENTRE} y1={CENTRE} x2={x} y2={y} stroke="var(--rule)" strokeWidth="0.6" />
                <text
                  x={lx}
                  y={ly}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="var(--muted)"
                  style={{ fontSize: '7px', letterSpacing: '0.06em' }}
                >
                  {axis}
                </text>
              </g>
            );
          })}
          {/* The shape. Its initial points are server-rendered. */}
          <polygon
            ref={polygon}
            points={toPoints(initial)}
            fill="var(--accent)"
            fillOpacity="0.18"
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>

        <p className="mt-4 max-w-[34ch] text-[length:var(--text-sm)]">
          <span className="text-[var(--fg)]">{activeProduct?.name}</span>{' '}
          <span className="text-[var(--muted)]">— {activeProduct?.notes}</span>
        </p>
      </div>

      {/* The table. Every number the chart draws is readable here, which is what
          keeps the chart decoration rather than the only copy of the data. */}
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">
          Cupping scores out of ten for every coffee in the range
        </caption>
        <thead>
          <tr className="border-b border-[var(--rule)]">
            <th scope="col" className="py-2 pr-3 text-[length:var(--text-2xs)] font-normal tracking-[0.12em] text-[var(--muted)] uppercase">
              Coffee
            </th>
            {axes.map((axis) => (
              <th
                key={axis}
                scope="col"
                className="py-2 text-right text-[length:var(--text-2xs)] font-normal tracking-[0.04em] text-[var(--muted)]"
              >
                {axis.slice(0, 4)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const on = product.id === active;
            return (
              <tr
                key={product.id}
                onPointerEnter={() => select(product.id)}
                onFocus={() => select(product.id)}
                className={`border-b border-[var(--rule)] transition-colors ${on ? 'text-[var(--accent)]' : ''}`}
              >
                <th scope="row" className="py-3 pr-3 font-normal">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => select(product.id)}
                    className="text-left text-[length:var(--text-sm)]"
                  >
                    {product.name}
                    <span className="block text-[length:var(--text-2xs)] text-[var(--muted)]">
                      {product.origin}
                    </span>
                  </button>
                </th>
                {(scores[product.id] ?? []).map((value, i) => (
                  <td
                    key={axes[i]}
                    className="py-3 text-right font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] tabular-nums"
                  >
                    {value}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
