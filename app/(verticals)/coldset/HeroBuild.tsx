'use client';

/**
 * HeroBuild — the frame builds itself as you scroll into the page.
 *
 * Owner: GSAP pins and scrubs (StickyStage). `paint()` writes inline styles
 *   on nine SVG nodes and four counters. No React state, no re-render, and
 *   nothing allocated per frame.
 * Reduced motion: never pins, and the stage is never marked — the
 *   server-rendered frame is the finished one and nothing is hidden.
 * No JavaScript: the same. The CSS that hides the tubes is armed by a
 *   `data-building` flag set from an effect, so it can never apply to a
 *   reader who has no JavaScript to remove it again.
 *
 * **Why the hero and not a section further down.** The first version of this
 * page opened with a headline and a drawing that did one CSS stroke-in on
 * load, and the note back was that the page had no motion at all. That was
 * fair: an entrance you miss by scrolling in the first second is not motion
 * design. The hero now *is* the mechanism — seven tubes arriving from seven
 * directions and drawing themselves in, wheels fading up and spinning, the
 * shop's four figures counting to their values — tied to the scroll, so it
 * cannot be missed and it runs backwards when you scroll up.
 *
 * **The build order is the real build order.** Chain stays, seat stays,
 * fork, down tube, top tube, seat tube, head tube: rear triangle first, main
 * triangle onto it, which is roughly how a frame goes together in a jig. The
 * animation is teaching the order rather than decorating it, and each tube
 * flies in from its own side so nothing crosses anything else.
 */

import { useCallback, useEffect, useRef } from 'react';
import StickyStage from '@/components/primitives/StickyStage';
import FrameDrawing from './FrameDrawing';
import type { Geometry } from './frame';
import { useReducedMotionPref } from '@/lib/motion/provider';

export interface Stat {
  value: string;
  unit?: string;
  label: string;
}

/** Tube name → the direction it flies in from, in SVG units. The order of
 *  this array is the order of assembly. */
const BUILD: readonly { name: string; dx: number; dy: number }[] = [
  { name: 'chainstay', dx: -300, dy: 150 },
  { name: 'seatstay', dx: -230, dy: -210 },
  { name: 'fork', dx: 320, dy: 210 },
  { name: 'downtube', dx: 40, dy: 330 },
  { name: 'toptube', dx: -40, dy: -300 },
  { name: 'seattube', dx: -330, dy: -80 },
  { name: 'headtube', dx: 360, dy: -150 },
];

/** Each tube takes this much of the scroll; they start `STEP` apart. */
const SPAN = 0.4;
const STEP = 0.075;
/**
 * How far into the build the hero already is before the reader scrolls.
 *
 * Without it the top of the page is an empty rectangle where a bicycle
 * should be, which is a worse first impression than a static drawing and
 * exactly the sort of thing that makes a page look broken rather than
 * animated. At this value the rear triangle is already in the jig when you
 * arrive, and the rest of the frame arrives as you scroll.
 */
const HEAD_START = 0.16;

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

interface Nodes {
  tubes: (SVGLineElement | null)[];
  wheels: (SVGGElement | null)[];
  parts: (SVGGElement | null)[];
  counts: (HTMLElement | null)[];
}

/**
 * Find every node the build touches, once.
 *
 * The first version ran fifteen `querySelector` calls inside the scroll
 * handler — per frame, for nodes that never change — and cost four frames
 * over 50 ms on a throttled profile for nothing.
 */
function collect(root: HTMLElement, stats: readonly Stat[]): Nodes {
  return {
    tubes: BUILD.map((t) => root.querySelector<SVGLineElement>(`[data-tube="${t.name}"]`)),
    wheels: (['rear', 'front'] as const).map((w) =>
      root.querySelector<SVGGElement>(`[data-wheel="${w}"]`),
    ),
    parts: (['post', 'saddle'] as const).map((w) =>
      root.querySelector<SVGGElement>(`[data-part="${w}"]`),
    ),
    counts: stats.map((_, i) => root.querySelector<HTMLElement>(`[data-count="${i}"]`)),
  };
}

/** The whole scene, as a function of scroll. Module scope so the mount
 *  effect and the scrub call exactly the same code. */
function paint(nodes: Nodes, p: number, stats: readonly Stat[]): void {
  for (const [i, tube] of BUILD.entries()) {
    const el = nodes.tubes[i];
    if (!el) continue;
    const t = easeOut(clamp01((p + HEAD_START - i * STEP) / SPAN));
    const len = Number(el.dataset.len ?? 600);
    el.style.strokeDasharray = String(len);
    el.style.strokeDashoffset = (len * (1 - t)).toFixed(1);
    el.style.transform = `translate(${(tube.dx * (1 - t)).toFixed(1)}px, ${(tube.dy * (1 - t)).toFixed(1)}px)`;
    el.style.opacity = Math.min(1, t * 4).toFixed(3);
  }

  // The wheels arrive once there is a frame to hang them on, and then they
  // turn — the only part of this drawing that can be seen to be *moving*
  // rather than to have moved. This is why they have spokes.
  const wheelsIn = clamp01((p - 0.34) / 0.2);
  for (const g of nodes.wheels) {
    if (!g) continue;
    g.style.opacity = wheelsIn.toFixed(3);
    // Centres come from the markup. Reading them with getBBox() instead
    // forced a layout per wheel per frame — the most expensive possible way
    // to ask a question whose answer never changes.
    g.setAttribute(
      'transform',
      `rotate(${(p * 520).toFixed(1)} ${g.dataset.cx ?? '0'} ${g.dataset.cy ?? '0'})`,
    );
  }

  const partsIn = clamp01((p - 0.42) / 0.18).toFixed(3);
  for (const g of nodes.parts) {
    if (g) g.style.opacity = partsIn;
  }

  const count = easeOut(clamp01((p - 0.45) / 0.35));
  for (const [i, stat] of stats.entries()) {
    const out = nodes.counts[i];
    if (!out) continue;
    const target = Number.parseFloat(stat.value);
    if (Number.isNaN(target)) continue;
    out.textContent = (target * count).toFixed(stat.value.includes('.') ? 1 : 0);
  }
}

/**
 * Put every node back exactly as the server sent it.
 *
 * `useReducedMotionPref` is false on the first render and becomes true once
 * the preference has been read, so the build can paint one frame before the
 * component learns it should not have. Without this, a reader who asked for
 * stillness was left looking at a permanently half-assembled bicycle with
 * the counters stopped at zero — the worst possible outcome of a motion
 * feature, and invisible unless you test with the preference set.
 */
function reset(nodes: Nodes, stats: readonly Stat[]): void {
  for (const el of nodes.tubes) {
    if (!el) continue;
    el.style.removeProperty('stroke-dasharray');
    el.style.removeProperty('stroke-dashoffset');
    el.style.removeProperty('transform');
    el.style.removeProperty('opacity');
  }
  for (const g of nodes.wheels) {
    if (!g) continue;
    g.style.removeProperty('opacity');
    g.removeAttribute('transform');
  }
  for (const g of nodes.parts) g?.style.removeProperty('opacity');
  for (const [i, stat] of stats.entries()) {
    const out = nodes.counts[i];
    if (out) out.textContent = stat.value;
  }
}

export default function HeroBuild({
  geometry,
  stats,
}: {
  geometry: Geometry;
  stats: readonly Stat[];
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<Nodes | null>(null);
  const reduced = useReducedMotionPref();
  // `stats` is a frozen array from the content module, so closing over it
  // directly is stable and there is nothing to mirror into a ref.

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    if (reduced) {
      // Possibly undoing a build that a first render already started.
      if (nodesRef.current) reset(nodesRef.current, stats);
      delete el.dataset.building;
      nodesRef.current = null;
      return;
    }

    el.dataset.building = '1';
    const nodes = collect(el, stats);
    nodesRef.current = nodes;
    // Paint the opening state at once. ScrollTrigger does not call
    // `onUpdate` until the reader scrolls, so without this the CSS above
    // would hide the frame and nothing would put it back.
    paint(nodes, 0, stats);

    return () => {
      delete el.dataset.building;
      reset(nodes, stats);
      nodesRef.current = null;
    };
  }, [reduced, stats]);

  const onProgress = useCallback(
    (p: number) => {
      const root = rootRef.current;
      const nodes = nodesRef.current;
      if (!root || !nodes || root.dataset.building !== '1') return;
      paint(nodes, p, stats);
    },
    [stats],
  );

  return (
    <StickyStage height={190} onProgress={onProgress} scrub={0.35}>
      <div ref={rootRef} className="coldset-hero relative flex min-h-svh flex-col justify-end">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[6vh] flex justify-center px-[var(--spacing-gutter)] opacity-30 lg:top-auto lg:right-[-4%] lg:bottom-[13vh] lg:left-auto lg:w-[62%] lg:justify-end lg:opacity-100"
        >
          <FrameDrawing
            geometry={geometry}
            main="var(--fg)"
            accent="var(--accent)"
            className="w-full max-w-[52rem]"
            title=""
          />
        </div>

        <div className="relative mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[clamp(2rem,6vh,3.5rem)]">
          <h1 className="max-w-[16ch] text-[length:var(--text-3xl)] leading-[0.92]">
            Nobody buys a photograph of a frame.
          </h1>
          <p className="mt-7 max-w-[44ch] text-[length:var(--text-lg)] text-[var(--muted)]">
            They buy seven numbers and a promise about how it will feel at sixty kilometres. So
            this page is the numbers, and every one of them is yours to move.
          </p>
          <p className="mt-9 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <span className="border-b-2 border-[var(--accent)] pb-1 text-[length:var(--text-lg)] text-[var(--accent)]">
              Join the list
            </span>
            <span className="text-[length:var(--text-xs)] text-[var(--muted)]">
              Concept work — fictional brand, built to demonstrate technique. Nothing is for sale.
            </span>
          </p>
        </div>

        <div className="relative border-t border-[var(--rule)]">
          <h2 className="sr-only">The shop</h2>
          <dl className="mx-auto grid max-w-[var(--container-content)] grid-cols-2 px-[var(--spacing-gutter)] sm:grid-cols-4">
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                className="relative border-l border-[var(--rule)] py-5 pl-4 first:border-l-0 first:pl-0"
              >
                <dd className="font-[family-name:var(--font-mono)] text-[length:var(--text-xl)] leading-none tabular-nums">
                  <span data-count={i}>{stat.value}</span>
                  <span className="text-[length:var(--text-sm)] text-[var(--accent)]">
                    {stat.unit}
                  </span>
                </dd>
                <dt className="mt-2 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </StickyStage>
  );
}
