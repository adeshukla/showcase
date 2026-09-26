'use client';

/**
 * RoastScene — the scroll is the roast.
 * Owner: StickyStage's GSAP scrub. One callback writes six DOM values and
 *   nothing re-renders.
 * Reduced motion / low tier / no JS: no pin. The finished curve and the full
 *   roast log render as they always did.
 *
 * **What only motion can say here.** A roast log is a table of five rows, and
 * the five rows are not the point — the *shape between them* is. Coffee spends
 * ninety seconds getting colder before it starts getting hotter; it is green
 * for a third of the time and only turns in the last two minutes; first crack
 * is an event that happens *to* you rather than a row in a list. A roaster
 * knows this by standing in front of the drum for twelve minutes. This is the
 * twelve minutes, at the speed of a scroll.
 *
 * Everything on screen is driven by one number — seconds into the roast —
 * which is why it reads as one process rather than five animations.
 * docs/DECISIONS.md, 2026-09-26.
 */

import { useCallback, useMemo, useRef, useState } from 'react';
import StickyStage from '@/components/primitives/StickyStage';
import RoastCurve from '@/app/(experiences)/tidepool/RoastCurve';
import { useMotionState } from '@/lib/motion/provider';

export interface RoastPoint {
  time: string;
  temp: string;
  label: string;
}

/** Bean colour at the key moments. Sampled from roasted samples by eye: the
 *  green is a washed Colombian, the last is one shade before second crack. */
const COLOURS: readonly (readonly [number, string])[] = [
  [0, '#77855a'],
  [0.16, '#8c9463'],
  [0.45, '#c6a765'],
  [0.63, '#b07f45'],
  [0.78, '#8e5a30'],
  [1, '#59351f'],
];

const PHASES: readonly (readonly [number, string, string])[] = [
  [0, 'Charge', 'Beans hit the drum. The metal gives up its heat to them and the reading falls.'],
  [0.14, 'Turnaround', 'The lowest point. From here the beans take heat instead of giving it.'],
  [0.3, 'Drying', 'Water leaves. Nothing tastes of anything yet and nothing can be rushed.'],
  [0.54, 'Maillard', 'Sugars and amino acids start reacting. This is where the flavour is decided.'],
  [0.76, 'First crack', 'The bean splits audibly. Steam leaves, the bean nearly doubles, the roast is now on a clock.'],
  [0.84, 'Development', 'Ninety seconds of judgement. Too short is sour, too long is just roast.'],
  [0.99, 'Drop', 'Out of the drum and onto the cooling tray inside forty seconds.'],
];

const seconds = (time: string) => {
  const [m, s] = time.split(':').map(Number);
  return (m ?? 0) * 60 + (s ?? 0);
};
const degrees = (temp: string) => Number.parseFloat(temp);

function mix(a: string, b: string, t: number): string {
  const parse = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  const [ar, ag, ab] = parse(a) as [number, number, number];
  const [br, bg, bb] = parse(b) as [number, number, number];
  const at = (x: number, y: number) => Math.round(x + (y - x) * t);
  return `rgb(${at(ar, br)} ${at(ag, bg)} ${at(ab, bb)})`;
}

function sample(stops: readonly (readonly [number, string])[], p: number): string {
  for (let i = 1; i < stops.length; i += 1) {
    const [at, colour] = stops[i]!;
    const [prevAt, prevColour] = stops[i - 1]!;
    if (p <= at) return mix(prevColour, colour, (p - prevAt) / Math.max(1e-6, at - prevAt));
  }
  return stops[stops.length - 1]![1];
}

const W = 1000;
const H = 300;
const PAD = 26;

export default function RoastScene({
  points,
  children,
}: {
  points: readonly RoastPoint[];
  children: React.ReactNode;
}) {
  const bean = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const temp = useRef<HTMLSpanElement>(null);
  const phase = useRef<HTMLSpanElement>(null);
  const note = useRef<HTMLSpanElement>(null);
  const crack = useRef<HTMLDivElement>(null);
  const clip = useRef<SVGRectElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const lastPhase = useRef(-1);

  const { reducedMotion, tier, ready } = useMotionState();
  const [enabled] = useState(() => true);
  const pinned = ready && !reducedMotion && tier !== 'low' && enabled;

  const { stops, total, minT, maxT, path } = useMemo(() => {
    const parsed = points.map((p) => ({ t: seconds(p.time), c: degrees(p.temp), label: p.label }));
    const last = parsed[parsed.length - 1]?.t ?? 1;
    const lo = Math.min(...parsed.map((p) => p.c));
    const hi = Math.max(...parsed.map((p) => p.c));
    const d = parsed
      .map((p, i) => {
        const x = (p.t / last) * W;
        const y = H - PAD - ((p.c - lo) / Math.max(1, hi - lo)) * (H - PAD * 2);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
    return { stops: parsed, total: last, minT: lo, maxT: hi, path: d };
  }, [points]);

  /** Bean temperature at `t` seconds, between the logged points. */
  const tempAt = useCallback(
    (t: number) => {
      for (let i = 1; i < stops.length; i += 1) {
        const a = stops[i - 1]!;
        const b = stops[i]!;
        if (t <= b.t) return a.c + (b.c - a.c) * ((t - a.t) / Math.max(1e-6, b.t - a.t));
      }
      return stops[stops.length - 1]?.c ?? 0;
    },
    [stops],
  );

  const onProgress = useCallback(
    (p: number) => {
      const t = p * total;
      const c = tempAt(t);

      if (clock.current) {
        clock.current.textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
      }
      if (temp.current) temp.current.textContent = String(Math.round(c));

      // The bean: colour, and the swell that first crack causes.
      if (bean.current) {
        bean.current.style.backgroundColor = sample(COLOURS, p);
        const swell = 1 + Math.min(0.22, Math.max(0, (p - 0.5) * 0.44));
        bean.current.style.transform = `scale(${swell.toFixed(3)})`;
      }

      // The crack itself: a thing that happens, not a row in a table.
      if (crack.current) {
        const near = Math.abs(p - 0.76);
        crack.current.style.opacity = near < 0.1 ? String(1 - near / 0.1) : '0';
      }

      if (clip.current) clip.current.setAttribute('width', (p * W).toFixed(1));
      if (dot.current) {
        dot.current.setAttribute('cx', (p * W).toFixed(1));
        dot.current.setAttribute(
          'cy',
          (H - PAD - ((c - minT) / Math.max(1, maxT - minT)) * (H - PAD * 2)).toFixed(1),
        );
      }

      let index = 0;
      for (let i = 0; i < PHASES.length; i += 1) if (p >= PHASES[i]![0]) index = i;
      if (index !== lastPhase.current) {
        lastPhase.current = index;
        if (phase.current) phase.current.textContent = PHASES[index]![1];
        if (note.current) note.current.textContent = PHASES[index]![2];
      }
    },
    [total, tempAt, minT, maxT],
  );

  if (!pinned) {
    return (
      <div className="mt-12">
        {/* The same drawing the pinned scene fills in, drawn once. */}
        <div className="overflow-x-auto">
          <RoastCurve points={points} />
        </div>
        {children}
      </div>
    );
  }

  return (
    <>
      <StickyStage height={320} scrub={0.4} onProgress={onProgress} className="roast-stage mt-10">
        <div className="flex min-h-svh flex-col justify-center gap-[clamp(1.5rem,4vh,3rem)] py-[clamp(4rem,10vh,7rem)]">
          <div className="mx-auto grid w-full max-w-[var(--container-content)] items-center gap-[clamp(1.5rem,5vw,4rem)] px-[var(--spacing-gutter)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            {/* The bean. One object, changing the way the real thing does. */}
            <div className="relative mx-auto aspect-square w-[min(58vw,18rem)] lg:w-full lg:max-w-[20rem]">
              <div
                ref={bean}
                data-roast-bean
                aria-hidden="true"
                className="absolute inset-0 rounded-full transition-colors duration-150"
                style={{
                  backgroundColor: COLOURS[0]![1],
                  // The crease. A coffee bean is not a sphere and the centre
                  // cut is the first thing that darkens.
                  backgroundImage:
                    'radial-gradient(ellipse 12% 78% at 50% 50%, rgb(0 0 0 / 0.42) 0%, transparent 70%), radial-gradient(circle at 34% 28%, rgb(255 255 255 / 0.22) 0%, transparent 52%)',
                }}
              />
              <div
                ref={crack}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="absolute inset-x-0 -bottom-2 text-center font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] tracking-[0.22em] text-[var(--accent)] uppercase"
              >
                first crack
              </div>
            </div>

            <div>
              <p className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
                <span className="flex items-baseline gap-2">
                  <span
                    ref={clock}
                    data-roast-clock
                    className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xl)] leading-none tabular-nums"
                  >
                    0:00
                  </span>
                </span>
                <span className="flex items-baseline gap-1">
                  <span
                    ref={temp}
                    data-roast-temp
                    className="font-[family-name:var(--font-mono)] text-[length:var(--text-xl)] leading-none tabular-nums"
                  >
                    {Math.round(stops[0]?.c ?? 0)}
                  </span>
                  <span className="text-[length:var(--text-lg)] text-[var(--muted)]">°C</span>
                </span>
              </p>
              <p className="mt-6">
                <span
                  ref={phase}
                  className="block text-[length:var(--text-xl)] text-[var(--accent)]"
                >
                  {PHASES[0]![1]}
                </span>
                <span ref={note} className="mt-3 block max-w-[44ch] text-[var(--muted)]">
                  {PHASES[0]![2]}
                </span>
              </p>
            </div>
          </div>

          {/* The curve, filling in behind the roast. */}
          <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
            <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="h-[clamp(7rem,20vh,12rem)] w-full" preserveAspectRatio="none">
              <defs>
                <clipPath id="roast-done">
                  <rect ref={clip} x="0" y="0" width="0" height={H} />
                </clipPath>
              </defs>
              <path
                d={path}
                fill="none"
                stroke="var(--fg)"
                strokeOpacity="0.22"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
              <g clipPath="url(#roast-done)">
                <path
                  d={path}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="3"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
              <circle ref={dot} r="7" cx="0" cy={H - PAD} fill="var(--accent)" />
            </svg>
          </div>
        </div>
      </StickyStage>

      {children}
    </>
  );
}
