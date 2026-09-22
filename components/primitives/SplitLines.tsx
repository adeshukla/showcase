'use client';

/**
 * SplitLines
 * Owner: GSAP (SplitText + the entrance tween). Motion owns nothing here.
 * Reduced motion: SplitText is **never applied**. The element renders as plain,
 *   final, unsplit text. This is not "the same animation, faster" — the split
 *   itself does not happen.
 * Mobile / low tier: identical to the full path. Splitting one heading is cheap;
 *   what is not cheap is splitting a paragraph by characters, which this
 *   component refuses to do (see `by`).
 *
 * What this gets right that most kinetic type gets wrong:
 *
 *   1. It splits only after `document.fonts.ready`. Splitting before the
 *      webfont lands measures line breaks against the fallback face, and the
 *      masks then sit in the wrong places.
 *
 *   2. The accessible text is a real, visually-hidden copy of the string, and
 *      the split fragments live in an `aria-hidden` span beside it. SplitText's
 *      own `aria: "auto"` puts `aria-label` on the element, which is prohibited
 *      on `<p>` and `<div>` (Lighthouse: `aria-prohibited-attr`).
 *
 *   3. `revert()` runs on cleanup and before every re-split, so navigating away
 *      and back does not accumulate DOM nodes. A re-split after the reveal has
 *      played only re-measures; it never replays the entrance.
 *
 *   4. GSAP and SplitText are loaded after hydration, never on the critical
 *      path (lib/motion/load-gsap.ts). If they arrive later than `maxDelay`
 *      after navigation, the text is left exactly as the reader has already
 *      been reading it — content that has been on screen for a second and a
 *      half does not vanish in order to make an entrance.
 *
 * Never put this on the route's largest above-the-fold text block: that block
 * is the LCP element, and hiding its lines in masks moves LCP to the end of
 * the reveal. docs/DECISIONS.md, 2026-09-22.
 */

import { useEffect, useRef } from 'react';
import type { SplitText as SplitTextType } from 'gsap/SplitText';
import { useReducedMotionPref } from '@/lib/motion/provider';
import { loadGsap } from '@/lib/motion/load-gsap';

/** Above this length, a character split creates hundreds of nodes for no gain. */
const MAX_CHARS_FOR_CHAR_SPLIT = 30;

export interface SplitLinesProps {
  children: string;
  /** A closed set of text tags. An open `ElementType` also admits every
   *  React Three Fiber intrinsic (`mesh`, `line`…), whose props do not mix. */
  as?: 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'span' | 'div';
  /** `chars` is only honoured for strings under 30 characters; longer strings
   *  fall back to `lines` rather than silently costing a thousand nodes. */
  by?: 'lines' | 'chars';
  /** Seconds between siblings. 40–80 ms is the house range. */
  stagger?: number;
  delay?: number;
  /** Skip the entrance if the libraries arrive later than this many ms after
   *  navigation. Use it on anything above the fold. */
  maxDelay?: number;
  className?: string;
}

export default function SplitLines({
  children,
  as: Tag = 'p',
  by = 'lines',
  stagger = 0.08,
  delay = 0,
  maxDelay,
  className,
}: SplitLinesProps) {
  const visual = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotionPref();

  const mode = by === 'chars' && children.length < MAX_CHARS_FOR_CHAR_SPLIT ? 'chars' : 'lines';

  useEffect(() => {
    const el = visual.current;
    if (!el || reduced) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;
    // Measured from mount, not from navigation start: after a client-side
    // navigation back to this page, `performance.now()` is already minutes old
    // and every entrance would be skipped.
    const mountedAt = performance.now();

    void Promise.all([loadGsap(), import('gsap/SplitText'), document.fonts.ready]).then(
      ([{ gsap, ScrollTrigger }, { SplitText }]) => {
        if (cancelled) return;
        if (maxDelay !== undefined && performance.now() - mountedAt > maxDelay) return;

        gsap.registerPlugin(SplitText);

        let split: SplitTextType | undefined;
        let tween: ReturnType<typeof gsap.to> | undefined;
        let pending: ReturnType<typeof gsap.delayedCall> | undefined;
        let revealed = false;
        let resizeTimer: number | undefined;
        let lastWidth = window.innerWidth;

        const build = () => {
          pending?.kill();
          tween?.scrollTrigger?.kill();
          tween?.kill();
          split?.revert();

          split = new SplitText(el, {
            // Characters are split inside lines so each line carries its own mask.
            type: mode === 'chars' ? 'lines,chars' : 'lines',
            // A clipping wrapper per line: text rises out of its own line, and
            // the motion is a transform, not a clip-path animation.
            mask: 'lines',
            linesClass: 'split-line',
            charsClass: 'split-char',
            // The container is already aria-hidden and the accessible copy
            // lives beside it, so SplitText must not add ARIA of its own.
            aria: 'none',
          });

          // A re-split after the reveal (a resize) only re-measures the lines.
          if (revealed) return;

          const targets = mode === 'chars' ? split.chars : split.lines;
          gsap.set(targets, { yPercent: 110 });

          // Create the tween on the next GSAP tick, not now. This code runs at
          // the end of a long task (chunk load, font wait, split), and the
          // Lenis wiring sets `lagSmoothing(0)`, so GSAP does not paper over
          // stalls: a tween stamped with the pre-stall clock found ~1 s already
          // elapsed on its first tick and jumped straight to the end. The
          // entrance simply never played. Measured, not guessed —
          // docs/DECISIONS.md, 2026-09-22.
          pending = gsap.delayedCall(0, () => {
            if (cancelled) return;
            tween = gsap.to(targets, {
              yPercent: 0,
              duration: 0.75,
              ease: 'expo.out',
              stagger,
              delay,
              scrollTrigger: { trigger: el, start: 'top 85%', once: true },
              onStart: () => {
                revealed = true;
              },
            });
          });
        };

        build();
        ScrollTrigger.refresh();

        // Only a width change can move a line break. A mobile URL bar changing
        // the height must not trigger a re-split.
        const onResize = () => {
          if (window.innerWidth === lastWidth) return;
          lastWidth = window.innerWidth;
          window.clearTimeout(resizeTimer);
          resizeTimer = window.setTimeout(() => {
            build();
            ScrollTrigger.refresh();
          }, 180);
        };
        window.addEventListener('resize', onResize);

        cleanup = () => {
          window.clearTimeout(resizeTimer);
          window.removeEventListener('resize', onResize);
          pending?.kill();
          tween?.scrollTrigger?.kill();
          tween?.kill();
          split?.revert();
        };
      },
    );

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [children, mode, stagger, delay, maxDelay, reduced]);

  if (reduced) {
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <Tag className={className}>
      <span className="sr-only">{children}</span>
      <span ref={visual} aria-hidden="true" style={{ display: 'block' }}>
        {children}
      </span>
    </Tag>
  );
}
