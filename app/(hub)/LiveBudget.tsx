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
        if (frames.length < 2) return;

        // Where a frame time lands on the canvas. Newest at the right edge, so
        // the trace runs the way a reader expects time to run.
        const span = Math.max(SAMPLES * 0.25, frames.length);
        const x = (i: number) => width - (frames.length - 1 - i) * (width / span);
        const y = (ms: number) => height - Math.min(1, ms / CEILING) * (height - 4) - 2;

        // The budget, faint and dashed. Everything under it held 60fps.
        ctx.setLineDash([4, 6]);
        ctx.strokeStyle = rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y(BUDGET));
        ctx.lineTo(width, y(BUDGET));
        ctx.stroke();
        ctx.setLineDash([]);

        // A smoothed trace, not two hundred bars. Frame times are noisy by
        // nature and a bar chart of the noise reads as a devtools panel; the
        // three-sample mean reads as a measurement.
        const at = (i: number) => {
          const a = frames[Math.max(0, i - 1)]!;
          const b = frames[i]!;
          const c = frames[Math.min(frames.length - 1, i + 1)]!;
          return (a + b + c) / 3;
        };

        const trace = new Path2D();
        trace.moveTo(x(0), y(at(0)));
        for (let i = 1; i < frames.length; i += 1) {
          // A midpoint curve: no overshoot, and no corners at every sample.
          const px = x(i - 1);
          const cx = x(i);
          trace.quadraticCurveTo(px, y(at(i - 1)), (px + cx) / 2, (y(at(i - 1)) + y(at(i))) / 2);
        }
        trace.lineTo(x(frames.length - 1), y(at(frames.length - 1)));

        const area = new Path2D(trace);
        area.lineTo(x(frames.length - 1), height);
        area.lineTo(x(0), height);
        area.closePath();

        const recentMean = frames.slice(-30).reduce((a, b) => a + b, 0) / Math.min(30, frames.length);
        const over = recentMean > BUDGET * 1.25;
        const line = over ? bad : good;

        const fill = ctx.createLinearGradient(0, 0, 0, height);
        fill.addColorStop(0, line);
        fill.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = fill;
        ctx.fill(area);
        ctx.globalAlpha = 1;

        ctx.strokeStyle = line;
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.stroke(trace);

        // The head, with a halo. It is the only thing on the chart that is
        // happening now rather than a moment ago.
        const hx = x(frames.length - 1);
        const hy = y(at(frames.length - 1));
        const halo = ctx.createRadialGradient(hx, hy, 0, hx, hy, 14);
        halo.addColorStop(0, line);
        halo.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(hx, hy, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = line;
        ctx.beginPath();
        ctx.arc(hx, hy, 3, 0, Math.PI * 2);
        ctx.fill();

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
            className="mt-6 h-[clamp(6rem,16vh,10rem)] w-full"
          />
          <p className="mt-3 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.1em] text-[var(--muted)] uppercase">
            Four seconds of your frames · the dashed rule is 16.7ms · the field behind is being
            computed while you read this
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
