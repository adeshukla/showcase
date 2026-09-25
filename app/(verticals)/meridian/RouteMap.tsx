'use client';

/**
 * RouteMap — /meridian's signature.
 * Owner: one rAF entry through the governor, gated on the section's own
 *   element, writing one `stroke-dashoffset` and one class. Nothing runs while
 *   the map is off screen, and the loop parks itself once the line has settled.
 * Reduced motion: the route is drawn in full from the first frame and never
 *   redraws. Pointing at a day still moves the highlight — that is a response
 *   to the reader, not an animation — but it snaps.
 * No JS: the same. The path's server-rendered state is the finished route and
 *   the schedule beside it is a complete list.
 *
 * **The technique: the line is the product.** What someone actually wants to
 * know before they book a walking holiday is where it goes, how far each day
 * is and how much of it is up. Most operators bury that behind a gallery,
 * because a gallery is easy and a map is not. So the map is the page here, and
 * it is *drawn* — the route inks itself in as you read the days, and pointing
 * at any day runs the line out to exactly that point, which answers "how far
 * in is that?" without a single number having to be read.
 *
 * **Two paths, not one.** A faint one carrying the whole route, and an accent
 * one clipped by `stroke-dashoffset`. One path that grows would leave the
 * reader unable to see where the route is going; the pale line underneath is
 * the map, and the bright line on top is their progress along it.
 *
 * The stops are numbered rather than named on the plan. Full place names at a
 * legible size are wider than the gaps between the stops — the first pass had
 * "Refuge de la Croix" lying across two legs of its own route — so the plan
 * carries the number and the caption underneath carries the name.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';
import type { RouteLeg } from '@/content/types';

/** A quadratic smoothing through the stops: each authored point becomes a
 *  control point and the curve passes through the midpoints between them. Six
 *  straight segments would read as a flight plan rather than as a footpath. */
function smoothPath(legs: readonly RouteLeg[]): string {
  if (legs.length < 2) return '';
  const first = legs[0]!;
  let d = `M ${first.x} ${first.y}`;
  for (let i = 1; i < legs.length - 1; i += 1) {
    const here = legs[i]!;
    const next = legs[i + 1]!;
    d += ` Q ${here.x} ${here.y} ${(here.x + next.x) / 2} ${(here.y + next.y) / 2}`;
  }
  const last = legs[legs.length - 1]!;
  return `${d} L ${last.x} ${last.y}`;
}

/** How far along the route each stop sits, 0–1. Straight-line distances rather
 *  than arc length: within a percent of the curve, and it needs no DOM. */
function fractions(legs: readonly RouteLeg[]): number[] {
  const steps = legs.map((leg, i) => {
    if (i === 0) return 0;
    const prev = legs[i - 1]!;
    return Math.hypot(leg.x - prev.x, leg.y - prev.y);
  });
  const total = steps.reduce((a, b) => a + b, 0) || 1;
  let run = 0;
  return steps.map((step) => {
    run += step;
    return run / total;
  });
}

export default function RouteMap({ legs }: { legs: readonly RouteLeg[] }) {
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const drawn = useRef(0);
  const scrolled = useRef(0);
  /** Set while a day is being pointed at; it overrides the scroll. */
  const held = useRef<number | null>(null);
  const [active, setActive] = useState<string | null>(null);

  const { reducedMotion, tier, ready } = useMotionState();
  const animated = ready && !reducedMotion && tier !== 'low';

  const d = useMemo(() => smoothPath(legs), [legs]);
  const at = useMemo(() => fractions(legs), [legs]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    // Before the motion state is known, leave the server's undrawn state
    // alone. Drawing the full route here and then resetting it to zero once
    // the loop starts is a visible flicker on every load, and it was the first
    // version of this effect.
    if (!ready) return;

    if (!animated) {
      // The whole route, immediately, and no loop at all.
      drawn.current = 1;
      line.current?.setAttribute('stroke-dashoffset', '0');
      return;
    }

    return register(
      'meridian:route',
      (_time, delta) => {
        const box = el.getBoundingClientRect();
        // 0 when the section's top reaches 60% of the viewport, 1 once its
        // bottom has. Sixty rather than fifty so the line is already moving
        // by the time the first day is comfortably read.
        const span = Math.max(1, box.height);
        scrolled.current = Math.max(0, Math.min(1, (window.innerHeight * 0.6 - box.top) / span));

        const target = held.current ?? scrolled.current;
        const step = Math.min(1, (delta / 1000) * 9);
        const next = drawn.current + (target - drawn.current) * step;
        drawn.current = Math.abs(target - next) < 0.0005 ? target : next;
        line.current?.setAttribute('stroke-dashoffset', String(1 - drawn.current));
      },
      { element: el, rootMargin: '20% 0px' },
    );
  }, [animated, ready]);

  const hold = useCallback(
    (index: number | null) => {
      setActive(index === null ? null : (legs[index]?.id ?? null));
      held.current = index === null ? null : (at[index] ?? null);
      if (!ready) return;
      if (!animated && index !== null) {
        // No loop is running, so the snap has to be written here.
        drawn.current = at[index] ?? 1;
        line.current?.setAttribute('stroke-dashoffset', String(1 - drawn.current));
      }
      if (!animated && index === null) {
        drawn.current = 1;
        line.current?.setAttribute('stroke-dashoffset', '0');
      }
    },
    [animated, ready, at, legs],
  );

  const shown = legs.find((leg) => leg.id === active);

  return (
    <div ref={root} className="mt-14 grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
      {/* The plan. Sticky, so it stays beside whichever day is being read. */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <svg
          viewBox="0 0 100 76"
          role="img"
          aria-label="The route, drawn between six numbered stops. Every stop, distance and ascent is also in the schedule beside this map."
          className="w-full rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)]"
        >
          {/* Graticule, then two contour rings. Enough to read as a map sheet
              and cheap enough to be nine elements. */}
          <g stroke="var(--rule)" strokeWidth="0.2" opacity="0.7">
            {[15, 30, 45, 60, 75].map((x) => (
              <line key={`v${x}`} x1={x} y1="0" x2={x} y2="76" />
            ))}
            {[19, 38, 57].map((y) => (
              <line key={`h${y}`} x1="0" y1={y} x2="100" y2={y} />
            ))}
          </g>
          <g fill="none" stroke="var(--rule)" strokeWidth="0.35" opacity="0.9">
            <ellipse cx="58" cy="30" rx="26" ry="15" />
            <ellipse cx="58" cy="30" rx="17" ry="9.5" />
            <ellipse cx="58" cy="30" rx="8" ry="4.5" />
          </g>

          {/* The whole route, pale: this is the map. */}
          <path d={d} fill="none" stroke="var(--rule)" strokeWidth="1" strokeLinecap="round" />

          {/* Progress along it, bright. `pathLength="1"` makes the dash maths
              independent of the route's actual length, so changing the stops
              cannot break the drawing. */}
          <path
            ref={line}
            d={d}
            pathLength="1"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="1"
            // Server state: undrawn under motion, because JS will drive it from
            // the first frame; `noscript` readers get the pale route and the
            // full schedule, which is the whole content either way.
            strokeDashoffset="1"
          />

          {legs.map((leg, index) => {
            const on = leg.id === active;
            return (
              <g
                key={leg.id}
                onPointerEnter={() => hold(index)}
                onPointerLeave={() => hold(null)}
                style={{ cursor: 'pointer' }}
              >
                <circle
                  cx={leg.x}
                  cy={leg.y}
                  r={on ? 3.4 : 2.4}
                  className="transition-all duration-200 motion-reduce:transition-none"
                  fill="var(--bg)"
                  stroke={on ? 'var(--accent)' : 'var(--rule)'}
                  strokeWidth={on ? 1 : 0.6}
                />
                <text
                  x={leg.x}
                  y={leg.y + 0.9}
                  textAnchor="middle"
                  fill={on ? 'var(--accent)' : 'var(--muted)'}
                  style={{ fontSize: '2.6px' }}
                >
                  {index + 1}
                </text>
              </g>
            );
          })}
        </svg>

        <p className="mt-3 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)]">
          {shown
            ? `${shown.day} · ${shown.place} · ${shown.ascent}`
            : 'Point at a day, or at a stop on the map.'}
        </p>
      </div>

      {/* The schedule. Each day is a button so a pointer and a keyboard both
          drive the map, and so a screen reader is told the control does
          something. */}
      <ol className="grid gap-0">
        {legs.map((leg, index) => {
          const on = leg.id === active;
          return (
            <li key={leg.id}>
              <button
                type="button"
                aria-pressed={on}
                onPointerEnter={() => hold(index)}
                onPointerLeave={() => hold(null)}
                onFocus={() => hold(index)}
                onBlur={() => hold(null)}
                className={`w-full border-t border-[var(--rule)] py-5 text-left transition-colors ${
                  on ? 'text-[var(--accent)]' : ''
                }`}
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] uppercase">
                    {index + 1} · {leg.day}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] tabular-nums">
                    {leg.ascent}
                  </span>
                </span>
                <span className="mt-2 block text-[length:var(--text-lg)]">{leg.place}</span>
                <span className="mt-2 block max-w-[46ch] text-[length:var(--text-sm)] text-[var(--muted)]">
                  {leg.detail}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
