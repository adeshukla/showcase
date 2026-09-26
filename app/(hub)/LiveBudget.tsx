'use client';

/**
 * LiveBudget — the page measuring itself while you read about it.
 * Owner: one rAF entry through the governor, gated on its own element, drawing
 *   one small canvas. It stops the moment the section leaves the screen, which
 *   is the same rule every other scene on this site follows and would be a
 *   embarrassing one to break here of all places.
 * Reduced motion / low tier / no JS: no canvas and no counter. The CI figures
 *   render as text, which is the same claim without the demonstration.
 *
 * **Why this replaced a paragraph.** The section used to be one centred
 * sentence saying that everything here holds a performance budget. Anyone can
 * write that sentence. The only version of it worth putting on a portfolio is
 * the one a reader can check, so this draws the last four seconds of real
 * frame times *on their device, in their browser, with the shader above still
 * running* — and prints the worst of them.
 *
 * It is also the one number on the site that can embarrass me, which is rather
 * the point of publishing it. docs/DECISIONS.md, 2026-09-27.
 */

import { useEffect, useRef } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';

/** One bar per frame. Four seconds at 60fps, give or take. */
const SAMPLES = 240;
/** A frame longer than this is a dropped one at 60Hz. */
const BUDGET = 1000 / 60;
/** The tallest bar. Anything worse is clipped and coloured as bad anyway. */
const CEILING = 50;

export default function LiveBudget({
  ci,
}: {
  ci: readonly { label: string; value: string; note: string }[];
}) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fpsOut = useRef<HTMLSpanElement>(null);
  const worstOut = useRef<HTMLSpanElement>(null);

  const { reducedMotion, tier, ready } = useMotionState();
  const live = ready && !reducedMotion && tier !== 'low';

  useEffect(() => {
    if (!live) return;
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const styles = getComputedStyle(el);
    const good = styles.getPropertyValue('--budget-good').trim() || '#6fcf97';
    const bad = styles.getPropertyValue('--budget-bad').trim() || '#e2603f';
    const rule = styles.getPropertyValue('--rule').trim() || '#333';

    const frames: number[] = [];
    let sinceText = 0;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(cv.clientWidth * dpr));
      const height = Math.max(1, Math.round(cv.clientHeight * dpr));
      if (cv.width !== width || cv.height !== height) {
        cv.width = width;
        cv.height = height;
      }
    };
    size();
    const observer = new ResizeObserver(size);
    observer.observe(cv);

    const unregister = register(
      'hub:live-budget',
      (_time, delta) => {
        // The governor's first delta after a pause is the pause itself; it is
        // not a dropped frame and charting it would be a lie.
        if (delta > 0 && delta < 1000) frames.push(delta);
        if (frames.length > SAMPLES) frames.shift();

        const { width, height } = cv;
        ctx.clearRect(0, 0, width, height);

        // The budget line: everything under it held 60fps.
        const y = height - (BUDGET / CEILING) * height;
        ctx.strokeStyle = rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();

        // Scaled to what has actually been recorded, so the strip fills
        // within a second instead of sitting a third empty while the buffer
        // catches up. The floor keeps the first few frames from being drawn
        // as four enormous slabs.
        const step = width / Math.max(SAMPLES * 0.25, frames.length);
        for (let i = 0; i < frames.length; i += 1) {
          const ms = frames[i]!;
          const h = Math.min(1, ms / CEILING) * height;
          ctx.fillStyle = ms > BUDGET * 1.5 ? bad : good;
          ctx.fillRect(i * step, height - h, Math.max(1, step - 1), h);
        }

        sinceText += delta;
        if (sinceText > 400 && frames.length > 12) {
          sinceText = 0;
          const recent = frames.slice(-90);
          const mean = recent.reduce((a, b) => a + b, 0) / recent.length;
          if (fpsOut.current) fpsOut.current.textContent = String(Math.round(1000 / mean));
          if (worstOut.current) worstOut.current.textContent = String(Math.round(Math.max(...recent)));
        }
      },
      { element: el, rootMargin: '0px' },
    );

    return () => {
      observer.disconnect();
      unregister();
    };
  }, [live]);

  return (
    <div ref={root} className="budget">
      {live ? (
        <>
          <p className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
            <span className="flex items-baseline gap-2">
              <span
                ref={fpsOut}
                className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xl)] leading-none tabular-nums"
              >
                60
              </span>
              <span className="text-[length:var(--text-sm)] text-[var(--muted)]">
                frames a second, here, now
              </span>
            </span>
            <span className="flex items-baseline gap-2">
              <span
                ref={worstOut}
                className="font-[family-name:var(--font-mono)] text-[length:var(--text-lg)] leading-none tabular-nums"
              >
                16
              </span>
              <span className="text-[length:var(--text-sm)] text-[var(--muted)]">
                ms, worst frame of the last ninety
              </span>
            </span>
          </p>

          <canvas
            ref={canvas}
            aria-hidden="true"
            className="mt-6 h-[clamp(4.5rem,11vh,7rem)] w-full"
          />
          <p className="mt-3 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.1em] text-[var(--muted)] uppercase">
            Every bar is one frame · the rule is 16.7ms · the shader above is still running
          </p>
        </>
      ) : (
        <p className="text-[length:var(--text-sm)] text-[var(--muted)]">
          The live frame chart is off because this device asked for reduced motion or reported
          itself as low-powered. The figures below are the ones CI enforces regardless.
        </p>
      )}

      <dl className="mt-10 grid grid-cols-2 gap-x-[clamp(1rem,3vw,3rem)] gap-y-6 lg:grid-cols-4">
        {ci.map((metric) => (
          <div key={metric.label} className="border-t border-[var(--rule)] pt-4">
            <dd className="text-[length:var(--text-lg)] tabular-nums">{metric.value}</dd>
            <dt className="mt-1 text-[length:var(--text-2xs)] text-[var(--muted)]">
              {metric.label}
              <span className="mt-0.5 block">{metric.note}</span>
            </dt>
          </div>
        ))}
      </dl>
    </div>
  );
}
