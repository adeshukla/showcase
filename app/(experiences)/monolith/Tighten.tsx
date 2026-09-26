'use client';

/**
 * Tighten — /monolith's one slow paragraph, closing to a tolerance.
 * Owner: one rAF entry through the governor, writing one `letter-spacing`.
 * Reduced motion / low tier / no JS: the line is already at its final
 *   tracking. Nothing is hidden and nothing moves.
 *
 * The text begins impossibly loose and closes to exactly its resting fit as
 * the reader scrolls. On a page about an object machined from one piece to a
 * tolerance no hand can feel, the type doing the same thing is the argument in
 * the only register the page has — this one has no photographs and no colour.
 *
 * `letter-spacing` is not a compositable property, so this is deliberately
 * *one element* with a short string in it, not a paragraph of forty words.
 * One re-layout of one line per frame is affordable; forty is not, and that
 * distinction is the whole reason `ScrubText` animates opacity instead.
 */

import { useEffect, useRef } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';

/** Starting tracking, in em. Wide enough to read as deliberate, not broken. */
const OPEN = 0.5;

export default function Tighten({ lead, body }: { lead: string; body: string }) {
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const { reducedMotion, tier, ready } = useMotionState();
  const animated = ready && !reducedMotion && tier !== 'low';

  useEffect(() => {
    if (!animated) return;
    const el = root.current;
    if (!el) return;
    let previous = -1;

    return register(
      'monolith:tighten',
      () => {
        const box = el.getBoundingClientRect();
        const start = window.innerHeight * 0.9;
        const end = window.innerHeight * 0.35;
        const travel = Math.max(1, start - end + box.height);
        const p = Math.max(0, Math.min(1, (start - box.top) / travel));
        // Eases hard at the end, the way a fit does: most of the travel is
        // gone early and the last thousandth takes the longest.
        const eased = 1 - (1 - p) ** 3;
        const tracking = OPEN * (1 - eased);
        if (Math.abs(tracking - previous) < 0.002) return;
        previous = tracking;
        if (line.current) line.current.style.letterSpacing = `${tracking.toFixed(4)}em`;
      },
      { element: el, rootMargin: '15% 0px' },
    );
  }, [animated]);

  return (
    <div ref={root} className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
      <p
        ref={line}
        className="max-w-[26ch] text-[length:var(--text-xl)] leading-[1.15]"
        style={animated ? { letterSpacing: `${OPEN}em` } : undefined}
      >
        {lead}
      </p>
      <p className="mt-8 max-w-[46ch] text-[length:var(--text-sm)] text-[var(--muted)]">{body}</p>
    </div>
  );
}
