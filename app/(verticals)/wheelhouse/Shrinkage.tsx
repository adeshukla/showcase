'use client';

/**
 * Shrinkage — the pot gets smaller while you watch.
 * Owner: one rAF entry through the governor, writing one transform and four
 *   numbers. Nothing runs off screen.
 * Reduced motion / low tier / no JS: all four outlines drawn at once, nested,
 *   with their figures in the table. The comparison is the same; only the
 *   travel is gone.
 *
 * **The one fact a potter cannot say in a sentence.** A piece loses an eighth
 * of itself between the wheel and the shelf, which sounds like nothing until
 * you watch the outline contract inside the one it started as. The ghosts of
 * the earlier stages stay on screen for exactly that reason — a shrink you
 * cannot compare against is just a small pot.
 *
 * `scale` from a bottom-centre origin, because a pot shrinks towards its own
 * foot, and because scaling is a transform: animating width and height would
 * reflow the section on every frame, which CLAUDE.md forbids outright.
 */

import { useEffect, useMemo, useRef } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';

export interface ShrinkStage {
  id: string;
  label: string;
  when: string;
  when2?: string;
  width: number;
  height: number;
  note: string;
}

/** A mug in profile: a foot, a wall that flares a little, a rim. */
function profile(w: number, h: number): string {
  return [
    `M${(w * 0.24).toFixed(2)} ${h.toFixed(2)}`,
    `L${(w * 0.2).toFixed(2)} ${(h * 0.9).toFixed(2)}`,
    `L${(w * 0.08).toFixed(2)} ${(h * 0.14).toFixed(2)}`,
    `Q${(w * 0.06).toFixed(2)} 0 ${(w * 0.2).toFixed(2)} 0`,
    `L${(w * 0.8).toFixed(2)} 0`,
    `Q${(w * 0.94).toFixed(2)} 0 ${(w * 0.92).toFixed(2)} ${(h * 0.14).toFixed(2)}`,
    `L${(w * 0.8).toFixed(2)} ${(h * 0.9).toFixed(2)}`,
    `L${(w * 0.76).toFixed(2)} ${h.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export default function Shrinkage({ stages }: { stages: readonly ShrinkStage[] }) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef<SVGGElement>(null);
  const wOut = useRef<HTMLSpanElement>(null);
  const hOut = useRef<HTMLSpanElement>(null);
  const lostOut = useRef<HTMLSpanElement>(null);
  const labelOut = useRef<HTMLSpanElement>(null);
  const noteOut = useRef<HTMLSpanElement>(null);
  const shown = useRef(-1);

  const { reducedMotion, tier, ready } = useMotionState();
  const animated = ready && !reducedMotion && tier !== 'low';

  const first = stages[0];
  const box = useMemo(
    () => ({
      w: Math.max(...stages.map((s) => s.width)),
      h: Math.max(...stages.map((s) => s.height)),
    }),
    [stages],
  );

  useEffect(() => {
    if (!animated || !first) return;
    const el = root.current;
    if (!el) return;

    return register(
      'wheelhouse:shrinkage',
      () => {
        const rect = el.getBoundingClientRect();
        const start = window.innerHeight * 0.82;
        const end = window.innerHeight * 0.3;
        const travel = Math.max(1, start - end + rect.height);
        const p = Math.max(0, Math.min(1, (start - rect.top) / travel));

        // Walked as one continuous move rather than four jumps: the point is
        // that the clay is losing water the whole way through.
        const span = p * (stages.length - 1);
        const i = Math.min(stages.length - 2, Math.floor(span));
        const t = stages.length > 1 ? span - i : 0;
        const a = stages[i] ?? first;
        const b = stages[i + 1] ?? a;
        const width = a.width + (b.width - a.width) * t;
        const height = a.height + (b.height - a.height) * t;

        if (live.current) {
          const sx = (width / box.w).toFixed(4);
          const sy = (height / box.h).toFixed(4);
          live.current.setAttribute(
            'transform',
            `translate(${box.w / 2} ${box.h}) scale(${sx} ${sy}) translate(${-box.w / 2} ${-box.h})`,
          );
        }
        if (wOut.current) wOut.current.textContent = width.toFixed(0);
        if (hOut.current) hOut.current.textContent = height.toFixed(0);
        if (lostOut.current) {
          lostOut.current.textContent = (((first.width - width) / first.width) * 100).toFixed(1);
        }

        const nearest = Math.round(span);
        if (nearest === shown.current) return;
        shown.current = nearest;
        const stage = stages[nearest];
        if (!stage) return;
        if (labelOut.current) labelOut.current.textContent = stage.label;
        if (noteOut.current) noteOut.current.textContent = stage.note;
      },
      { element: el, rootMargin: '10% 0px' },
    );
  }, [animated, stages, box, first]);

  if (!first) return null;
  const last = stages[stages.length - 1] ?? first;

  return (
    <div
      ref={root}
      className="mt-12 grid gap-[clamp(2rem,5vw,4rem)] lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]"
    >
      <div className="lg:sticky lg:top-24 lg:self-start">
        <svg
          viewBox={`-6 -6 ${box.w + 12} ${box.h + 12}`}
          role="img"
          aria-label={`A mug in profile at four stages, from ${first.width}mm across when thrown to ${last.width}mm when fired. Every figure is in the table beside this drawing.`}
          className="w-full max-w-[19rem]"
        >
          {/* Every stage, ghosted, so the live outline has something to shrink
              inside of. */}
          {stages.map((stage) => (
            <path
              key={stage.id}
              d={profile(stage.width, stage.height)}
              transform={`translate(${(box.w - stage.width) / 2} ${box.h - stage.height})`}
              fill="none"
              stroke="var(--rule)"
              strokeWidth="0.8"
            />
          ))}
          {animated ? (
            <g ref={live}>
              <path
                d={profile(box.w, box.h)}
                fill="var(--accent)"
                fillOpacity="0.16"
                stroke="var(--accent)"
                strokeWidth="1.4"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ) : null}
          <line x1="0" y1={box.h} x2={box.w} y2={box.h} stroke="var(--rule)" strokeWidth="0.8" />
        </svg>

        {animated ? (
          <>
            <p className="mt-5 flex flex-wrap items-baseline gap-x-6 gap-y-2 font-[family-name:var(--font-mono)] tabular-nums">
              <span className="flex items-baseline gap-1">
                <span ref={wOut} data-shrink="width" className="text-[length:var(--text-xl)] leading-none">
                  {first.width}
                </span>
                <span className="text-[length:var(--text-2xs)] text-[var(--muted)]">mm across</span>
              </span>
              <span className="flex items-baseline gap-1">
                <span ref={hOut} data-shrink="height" className="text-[length:var(--text-lg)] leading-none">
                  {first.height}
                </span>
                <span className="text-[length:var(--text-2xs)] text-[var(--muted)]">mm tall</span>
              </span>
              <span className="flex items-baseline gap-1">
                <span
                  ref={lostOut}
                  data-shrink="lost"
                  className="text-[length:var(--text-lg)] leading-none text-[var(--accent)]"
                >
                  0.0
                </span>
                <span className="text-[length:var(--text-2xs)] text-[var(--muted)]">% gone</span>
              </span>
            </p>

            <p className="mt-4 max-w-[34ch]">
              <span ref={labelOut} className="block text-[length:var(--text-lg)]">
                {first.label}
              </span>
              <span
                ref={noteOut}
                className="mt-1 block text-[length:var(--text-sm)] text-[var(--muted)]"
              >
                {first.note}
              </span>
            </p>
          </>
        ) : null}
      </div>

      <table className="w-full border-collapse text-left">
        <caption className="sr-only">Every stage with its diameter and height in millimetres</caption>
        <thead>
          <tr className="border-b border-[var(--rule)]">
            {['Stage', 'When', 'Across', 'Tall'].map((head, i) => (
              <th
                key={head}
                scope="col"
                className={`py-3 text-[length:var(--text-2xs)] font-normal tracking-[0.12em] text-[var(--muted)] uppercase ${i > 1 ? 'text-right' : ''}`}
              >
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stages.map((stage) => (
            <tr key={stage.id} className="border-b border-[var(--rule)] align-baseline">
              <th scope="row" className="py-4 pr-4 font-normal">
                <span className="block text-[length:var(--text-base)]">{stage.label}</span>
                <span className="mt-1 block max-w-[38ch] text-[length:var(--text-2xs)] text-[var(--muted)]">
                  {stage.note}
                </span>
              </th>
              <td className="py-4 pr-4 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)]">
                {stage.when}
                {stage.when2 ? <span className="block">{stage.when2}</span> : null}
              </td>
              <td className="py-4 text-right font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] tabular-nums">
                {stage.width}
              </td>
              <td className="py-4 text-right font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] tabular-nums">
                {stage.height}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
