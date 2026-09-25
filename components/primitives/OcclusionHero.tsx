'use client';

/**
 * OcclusionHero
 * Owner: one scroll listener through the rAF governor, writing two transforms.
 *   Nothing runs while the hero is off screen.
 * Reduced motion: the layers are placed at their resting offsets and never
 *   move. The composition is identical; only the drift is gone.
 * Low tier / no JS: the same, from CSS alone. The heading is ordinary text in
 *   the server HTML and the object is an ordinary image behind it.
 *
 * **The technique: the subject passes in front of its own wordmark.** A word is
 * set very large, an object is placed over it, and the two travel at different
 * speeds as the page scrolls. The overlap is what does the work — the moment a
 * photograph crosses a letter, the page stops being a flat document and
 * acquires a foreground and a background. It is the one thing the strongest
 * reference sites have in common and the one thing this site did not do
 * anywhere. docs/DECISIONS.md, 2026-09-25.
 *
 * The object is composited with `screen` rather than cut out to a transparent
 * PNG. On a dark ground `screen` drops black to nothing, so a render on a black
 * backdrop becomes a cutout for free — no alpha channel, no matting, and the
 * file is the one the page already ships.
 *
 * `screen` only erases *pure* black, though, and the still is rendered on the
 * theme's near-black rather than on #000 — so the frame showed as a visible
 * rectangle around the object. A radial mask feathers the edges away, which
 * fixes it for any backdrop rather than only for the one this page happens to
 * use, and costs nothing.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';

export interface OcclusionHeroProps {
  /** The very large word. Sits at the back. */
  word: string;
  /** The object that crosses it. */
  object: ReactNode;
  /** Everything that reads normally: eyebrow, sub, call to action. */
  children: ReactNode;
  /** Travel in px across the whole hero, for word and object respectively. */
  drift?: [number, number];
}

export default function OcclusionHero({
  word,
  object,
  children,
  drift = [-70, 110],
}: OcclusionHeroProps) {
  const root = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const { reducedMotion, tier, ready } = useMotionState();

  const enabled = ready && !reducedMotion && tier !== 'low';

  useEffect(() => {
    if (!enabled) return;
    const el = root.current;
    if (!el) return;

    return register(
      'monolith:occlusion',
      () => {
        const box = el.getBoundingClientRect();
        // 0 when the hero's top meets the viewport top, 1 when it has left.
        const progress = Math.max(
          -1,
          Math.min(1, -box.top / Math.max(1, box.height + window.innerHeight)),
        );
        if (back.current) {
          back.current.style.transform = `translate3d(0, ${(progress * drift[0]).toFixed(1)}px, 0)`;
        }
        if (front.current) {
          front.current.style.transform = `translate3d(0, ${(progress * drift[1]).toFixed(1)}px, 0)`;
        }
      },
      { element: el, rootMargin: '10% 0px' },
    );
  }, [enabled, drift]);

  return (
    <div ref={root} className="relative isolate overflow-hidden">
      {/* The word. Aria-hidden because the real heading is in `children`; this
          is the same text set as a graphic, and a screen reader should hear it
          once. */}
      <div
        ref={back}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[12%] -z-10 flex justify-center will-change-transform"
      >
        <span className="block leading-[0.8] font-semibold tracking-[-0.04em] text-[var(--fg)]/[0.07] select-none [font-size:clamp(5rem,19vw,17rem)]">
          {word}
        </span>
      </div>

      {/* The object, over the word and under the copy. */}
      <div
        ref={front}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[6%] -z-10 flex justify-center will-change-transform"
        style={{
          mixBlendMode: 'screen',
          maskImage: 'radial-gradient(72% 72% at 50% 46%, #000 58%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(72% 72% at 50% 46%, #000 58%, transparent 100%)',
        }}
      >
        {object}
      </div>

      {children}
    </div>
  );
}
