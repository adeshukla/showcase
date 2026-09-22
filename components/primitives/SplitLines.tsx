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
 * Three things this gets right that most kinetic type gets wrong:
 *
 *   1. It splits only after `document.fonts.ready`. Splitting before the
 *      webfont lands measures line breaks against the fallback face, and the
 *      reveal masks then sit in the wrong places.
 *
 *   2. The accessible text is a real, visually-hidden copy of the string, and
 *      the split fragments live in an `aria-hidden` span beside it.
 *      SplitText's own `aria: "auto"` was tried first and is wrong here: it puts
 *      `aria-label` on the element, and `aria-label` is *prohibited* on elements
 *      with no implicit role — which `<p>` and `<div>` are. Lighthouse flags it
 *      as `aria-prohibited-attr`. This structure works for any tag.
 *
 *   3. `revert()` runs on cleanup and before every re-split, so navigating away
 *      and back does not accumulate DOM nodes.
 */

import { useRef, type ElementType } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from 'motion/react';

/** Above this length, a character split creates hundreds of nodes for no gain. */
const MAX_CHARS_FOR_CHAR_SPLIT = 30;

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export interface SplitLinesProps {
  children: string;
  as?: ElementType;
  /** `chars` is only honoured for strings under 30 characters; longer strings
   *  fall back to `lines` rather than silently costing a thousand nodes. */
  by?: 'lines' | 'chars';
  /** Seconds between siblings. 40–80 ms is the house range. */
  stagger?: number;
  delay?: number;
  className?: string;
}

export default function SplitLines({
  children,
  as: Tag = 'p',
  by = 'lines',
  stagger = 0.08,
  delay = 0,
  className,
}: SplitLinesProps) {
  const root = useRef<HTMLElement>(null);
  const visual = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  const mode = by === 'chars' && children.length < MAX_CHARS_FOR_CHAR_SPLIT ? 'chars' : 'lines';

  useGSAP(
    () => {
      const el = visual.current;
      if (!el || reduced) return;

      let split: SplitText | undefined;
      let resizeTimer: number | undefined;
      let lastWidth = window.innerWidth;

      const build = () => {
        split?.revert();
        split = new SplitText(el, {
          type: mode,
          linesClass: 'split-line',
          charsClass: 'split-char',
          // The container is already aria-hidden and the accessible copy lives
          // beside it, so SplitText must not add ARIA of its own.
          aria: 'none',
        });

        const targets = mode === 'chars' ? split.chars : split.lines;
        gsap.set(targets, { yPercent: 110 });
        gsap.to(targets, {
          yPercent: 0,
          duration: 0.75,
          ease: 'expo.out',
          stagger,
          delay,
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        });
      };

      // Wrong line breaks are the classic failure: measure after fonts settle.
      void document.fonts.ready.then(() => {
        build();
        ScrollTrigger.refresh();
      });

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

      return () => {
        window.clearTimeout(resizeTimer);
        window.removeEventListener('resize', onResize);
        split?.revert();
      };
    },
    { scope: root, dependencies: [children, mode, stagger, delay, reduced] },
  );

  if (reduced) {
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <Tag ref={root} className={className}>
      <span className="sr-only">{children}</span>
      <span ref={visual} aria-hidden="true" style={{ display: 'block', overflow: 'hidden' }}>
        {children}
      </span>
    </Tag>
  );
}
