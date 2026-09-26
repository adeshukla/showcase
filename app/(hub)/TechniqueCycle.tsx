'use client';

/**
 * TechniqueCycle — the headline argues for itself.
 * Owner: one rAF entry through the governor, gated on the heading's own
 *   element, swapping a class every few seconds. Nothing runs off screen.
 * Reduced motion / low tier / no JS: the board names the first page and stops
 *   there. It still says something true, which is what every fallback here has
 *   to do.
 *
 * **The site's thesis is "twelve pages, twelve techniques", and the hero used
 * to assert that in a sentence.** This is a now-showing board under the
 * headline that names each page in turn — and *every change uses a different
 * transition*, one per page. A reader has seen twelve distinct pieces of
 * motion before they have scrolled once, which is the only honest way for a
 * page about range to open.
 *
 * **It is a sibling of the heading, not part of it.** The first version
 * swapped the word "techniques" inside the `h1`, which broke the sentence's
 * grammar the moment a technique was not a plural noun, and set the line's
 * width to the longest name in the list — "Image-sequence canvas scrub" at
 * display size pushed the rest of the headline off the screen. The heading is
 * the LCP element and has no business changing.
 *
 * **No layout shift.** All twelve rows occupy one grid cell, so the block is
 * as tall as the tallest and nothing below it moves. Animating a height
 * instead would animate layout, which CLAUDE.md §2.3 forbids outright.
 *
 * `aria-hidden`, with the current page named in ordinary text elsewhere: a
 * live region that renames itself every few seconds is a screen reader reading
 * the page aloud forever. docs/DECISIONS.md, 2026-09-27.
 */

import { useEffect, useRef } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';

/** One transition per page. The order is the order of the index below. */
const MOVES = [
  'tc-rise',
  'tc-wipe-right',
  'tc-split',
  'tc-fall',
  'tc-type',
  'tc-scale',
  'tc-skew',
  'tc-wipe-left',
  'tc-flip',
  'tc-flicker',
  'tc-slide',
  'tc-close',
] as const;

/** Milliseconds each word holds before the next one takes over. */
const HOLD = 2600;

export interface CycleEntry {
  slug: string;
  name: string;
  technique: string;
}

export default function TechniqueCycle({ entries }: { entries: readonly CycleEntry[] }) {
  const root = useRef<HTMLDivElement>(null);
  const cells = useRef<(HTMLElement | null)[]>([]);
  const { reducedMotion, tier, ready } = useMotionState();
  const cycling = ready && !reducedMotion && tier !== 'low' && entries.length > 1;

  useEffect(() => {
    if (!cycling) return;
    const el = root.current;
    if (!el) return;

    let index = 0;
    let waited = 0;

    return register(
      'hub:technique-cycle',
      (_time, delta) => {
        waited += delta;
        if (waited < HOLD) return;
        waited = 0;

        const previous = cells.current[index];
        index = (index + 1) % entries.length;
        const next = cells.current[index];

        if (previous) {
          previous.dataset.on = '0';
          previous.className = 'tc-word';
        }
        if (next) {
          next.dataset.on = '1';
          // Restarting an animation means removing and re-adding the class
          // with a reflow between, or the second run of the same move does
          // nothing at all.
          next.className = 'tc-word';
          void next.offsetWidth;
          next.className = `tc-word ${MOVES[index % MOVES.length]}`;
        }
      },
      { element: el, rootMargin: '0px' },
    );
  }, [cycling, entries.length]);

  const first = entries[0];

  // Not cycling: name the first page and stop. The board still says something
  // true, which is what every fallback on this site has to do.
  if (!cycling || !first) {
    return (
      <p className="tc-still font-[family-name:var(--font-mono)] text-[length:var(--text-sm)]">
        <span className="text-[var(--accent)]">01</span> {first?.name} —{' '}
        <span className="text-[var(--muted)]">{first?.technique}</span>
      </p>
    );
  }

  return (
    <div ref={root} className="tc" aria-hidden="true">
      {entries.map((entry, i) => (
        <p
          key={entry.slug}
          ref={(node) => {
            cells.current[i] = node;
          }}
          data-on={i === 0 ? '1' : '0'}
          className="tc-word font-[family-name:var(--font-mono)] text-[length:var(--text-sm)]"
        >
          <span className="text-[var(--accent)]">{String(i + 1).padStart(2, '0')}</span>{' '}
          {entry.name} <span className="text-[var(--muted)]">— {entry.technique}</span>
        </p>
      ))}
    </div>
  );
}
