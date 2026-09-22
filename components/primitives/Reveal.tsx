'use client';

/**
 * Reveal
 * Owner: CSS transitions, armed by an IntersectionObserver. No animation
 *   library at all.
 * Reduced motion: nothing is ever hidden. The observer is never created.
 * Mobile / low tier: identical. This is the cheap primitive.
 * No JavaScript: every item is visible. The server HTML is the final state.
 *
 * **Why this is not Motion any more.** The first version used Motion's
 * `whileInView`. Motion server-renders the `initial` state, so the HTML
 * shipped thirteen elements on /verso as `style="opacity:0"` — invisible
 * without JavaScript, invisible while it loaded, and invisible to Lighthouse's
 * LCP. It also put Motion on every route's critical path.
 *
 * Now the server renders everything visible. After hydration, only items that
 * are *below the fold* are armed (hidden, with no transition, before the
 * reader can reach them); each is revealed as it enters. Anything already on
 * screen at hydration is left alone, so nothing the reader can see ever blinks.
 * docs/DECISIONS.md, 2026-09-22.
 *
 * `stagger` wraps each direct child in its own element so it can be delayed,
 * and that wrapper becomes the grid/flex item. When the container is a list,
 * pass `itemAs="li"` and give Reveal the item *content*, not `<li>` elements —
 * otherwise a div sits between `<ul>` and `<li>` (Lighthouse: list/listitem).
 */

import { Children, useEffect, useRef, type ReactNode } from 'react';
import { useReducedMotionPref } from '@/lib/motion/provider';
import { cn } from '@/lib/utils/cn';

/** `draw` animates SVG strokes marked `.draw-path` (with pathLength="1") and
 *  fades `.draw-fade` labels in after them; the container itself does not fade. */
export type RevealVariant = 'rise' | 'fade' | 'mask' | 'scale' | 'draw';
export type RevealTag = 'div' | 'section' | 'article' | 'ul' | 'ol' | 'li' | 'header' | 'figure';
export type RevealItemTag = 'div' | 'li' | 'figure';

export interface RevealProps {
  children: ReactNode;
  as?: RevealTag;
  variant?: RevealVariant;
  /** Seconds before this reveal starts. */
  delay?: number;
  /** Seconds between direct children. 0 reveals the container as one block.
   *  40–80 ms is the house range; above 100 ms it feels sluggish. */
  stagger?: number;
  /** Element wrapped around each staggered child. Must be a legal child of `as`. */
  itemAs?: RevealItemTag;
  className?: string;
}

export default function Reveal({
  children,
  as: Tag = 'div',
  variant = 'rise',
  delay = 0,
  stagger = 0,
  itemAs: Item = 'div',
  className,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotionPref();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;

    // Already on screen when the client took over: leave it exactly as it is.
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) return;

    el.dataset.reveal = 'armed';

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        el.dataset.reveal = 'shown';
        observer.disconnect();
      },
      { rootMargin: '0px 0px -15% 0px' },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      delete el.dataset.reveal;
    };
  }, [reduced]);

  const baseDelay = `${Math.round(delay * 1000)}ms`;

  if (stagger > 0) {
    return (
      <Tag
        // The ref's element type varies with `as`; all of them are HTMLElements.
        ref={ref as React.Ref<never>}
        className={className}
        data-variant={variant}
      >
        {Children.toArray(children).map((child, index) => (
          <Item
            key={index}
            className="reveal-item"
            style={{
              ['--reveal-delay' as string]: `${Math.round((delay + index * stagger) * 1000)}ms`,
            }}
          >
            {child}
          </Item>
        ))}
      </Tag>
    );
  }

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={cn('reveal-item', className)}
      data-variant={variant}
      style={{ ['--reveal-delay' as string]: baseDelay }}
    >
      {children}
    </Tag>
  );
}
