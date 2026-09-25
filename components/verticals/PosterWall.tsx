'use client';

/**
 * PosterWall — /nocturne's signature.
 * Owner: one rAF entry through the governor, gated on the wall's own element,
 *   writing one transform per poster. Nothing runs while the wall is off screen.
 * Reduced motion / low tier: no drift. The wall is a plain grid of posters and
 *   every word of every one of them is still there.
 * No JS: identical to the reduced-motion case — the transforms are the only
 *   thing JavaScript contributes.
 *
 * **The technique: a wall that breathes.** Each poster is given its own drift
 * rate, so the grid separates into layers as the page moves past it instead of
 * travelling as one slab. The rates alternate in sign, which is what makes it
 * read as depth rather than as a slow scroll — two things moving the same way
 * at different speeds looks like lag; two things moving *opposite* ways looks
 * like distance.
 *
 * The rate is per poster rather than per column on purpose. A column-based
 * version is the usual way to build this and it collapses on a phone, where
 * there is only one column and therefore only one speed. This one works at
 * every width, which is what CLAUDE.md §2.5 asks for: a phone gets the motion,
 * not a poster of it.
 *
 * There is no image here. A venue's poster is type; building it as live DOM
 * costs nothing to licence, stays sharp at any zoom, and leaves every act name
 * as indexable text rather than a picture of a word.
 */

import { useEffect, useRef } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';
import type { GigPoster } from '@/content/types';

/** Peak travel in px, at rate 1. Small on purpose: the gap between posters is
 *  the budget, and drifting further than that makes them collide. */
const TRAVEL = 44;

/** One rate per poster, cycled. Mixed signs, none of them equal. */
const RATES = [-1, 0.62, -0.38, 0.9, -0.74, 0.44, -0.95, 0.7, -0.5];

export default function PosterWall({ posters }: { posters: readonly GigPoster[] }) {
  const wall = useRef<HTMLDivElement>(null);
  const { reducedMotion, tier, ready } = useMotionState();
  const enabled = ready && !reducedMotion && tier !== 'low';

  useEffect(() => {
    if (!enabled) return;
    const el = wall.current;
    if (!el) return;

    const cards = [...el.querySelectorAll<HTMLElement>('[data-rate]')];
    if (cards.length === 0) return;

    return register(
      'nocturne:poster-wall',
      () => {
        const box = el.getBoundingClientRect();
        // 0 while the wall is still below the fold, 1 once it has left above.
        const span = window.innerHeight + box.height;
        const progress = Math.max(0, Math.min(1, 1 - (box.top + box.height) / span));
        // Centred, so a poster sits at its authored position mid-pass and the
        // drift is symmetric either side of it.
        const offset = (progress - 0.5) * 2 * TRAVEL;
        for (const card of cards) {
          const rate = Number(card.dataset.rate) || 0;
          card.style.transform = `translate3d(0, ${(offset * rate).toFixed(1)}px, 0)`;
        }
      },
      { element: el, rootMargin: '15% 0px' },
    );
  }, [enabled]);

  return (
    <div
      ref={wall}
      className="grid grid-cols-2 gap-[clamp(0.75rem,2vw,1.5rem)] lg:grid-cols-3"
    >
      {posters.map((poster, index) => (
        <article
          key={poster.id}
          data-rate={RATES[index % RATES.length]}
          className="flex min-h-[clamp(11rem,26vw,18rem)] flex-col justify-between border border-[var(--rule)] bg-[var(--bg-raised)] p-[clamp(0.85rem,2vw,1.5rem)] will-change-transform"
        >
          <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
            {poster.date}
          </p>
          <h3 className="mt-5 text-[length:var(--text-lg)] leading-[0.95] tracking-[-0.02em] [overflow-wrap:anywhere] lg:text-[length:var(--text-xl)]">
            {poster.act}
          </h3>
          {poster.support ? (
            <p className="mt-2 text-[length:var(--text-xs)] text-[var(--muted)]">{poster.support}</p>
          ) : null}
          <p className="mt-6 flex flex-wrap items-baseline justify-between gap-x-3 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.1em] uppercase">
            <span className="text-[var(--muted)]">{poster.room}</span>
            <span className="text-[var(--fg)]">{poster.status}</span>
          </p>
        </article>
      ))}
    </div>
  );
}
