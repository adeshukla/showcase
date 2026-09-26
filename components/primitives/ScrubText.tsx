'use client';

/**
 * ScrubText — a paragraph that resolves word by word as you scroll through it.
 * Owner: one rAF entry through the governor, gated on the block's own element.
 *   It writes one opacity per word and only when that word's value has actually
 *   moved, so a settled paragraph costs a comparison and nothing else.
 * Reduced motion / low tier: never armed. The text is ordinary text.
 * No JS: the same. The words ship at full opacity and stay there.
 *
 * **This is the one device all five reference sites are built on**, and the
 * site had nothing like it. A heading that wipes in once is an entrance; this
 * is *continuous* — the reader's scroll is what develops the sentence, so the
 * motion lasts as long as they are reading rather than being over before they
 * have arrived. It is the difference between a page that animates and a page
 * that responds. docs/DECISIONS.md, 2026-09-26.
 *
 * **Opacity, not colour.** The obvious implementation tweens each word from a
 * grey to the foreground colour, and `color` is not a compositable property —
 * forty words re-painting every frame is exactly the kind of thing that made
 * this site feel heavy in the first place. Opacity over the real text colour
 * gets the identical look and stays on the compositor.
 *
 * The words are real words in the server HTML, each in its own span. Nothing
 * is `aria-hidden` and there is no duplicate copy for assistive technology:
 * a screen reader reads the sentence, because the sentence is what is there.
 */

import { useEffect, useMemo, useRef } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';
import { cn } from '@/lib/utils/cn';

export interface ScrubTextProps {
  children: string;
  as?: 'p' | 'h2' | 'h3' | 'blockquote' | 'div';
  className?: string;
  /**
   * Opacity of a word the scroll has not reached.
   *
   * The floor is an accessibility constraint, not a taste one. At 0.2 the
   * unresolved words are genuinely unreadable and axe failed every page that
   * carried one on `color-contrast` — correctly, because a reader whose scroll
   * happens to rest mid-paragraph is looking at text below AA. The lift is
   * what carries the effect instead.
   *
   * 0.56 was then enough only while every statement was set at `--text-xl`,
   * where WCAG's large-text threshold of 3:1 applies. The moment one was set
   * smaller — /keystone's pull-quote — the 4.5:1 rule applied instead and it
   * failed again. The floor is set for the *small* case, because that is the
   * one that has to hold.
   */
  from?: number;
  /**
   * How much of the block's travel one word's fade occupies, as a fraction of
   * the whole. Larger is softer and more words are mid-fade at once.
   */
  spread?: number;
}

export default function ScrubText({
  children,
  as: Tag = 'p',
  className,
  from = 0.68,
  spread = 0.45,
}: ScrubTextProps) {
  const root = useRef<HTMLElement>(null);
  const { reducedMotion, tier, ready } = useMotionState();
  const armed = ready && !reducedMotion && tier !== 'low';

  const words = useMemo(() => children.split(/(\s+)/), [children]);

  useEffect(() => {
    if (!armed) return;
    const el = root.current;
    if (!el) return;

    const spans = [...el.querySelectorAll<HTMLElement>('[data-word]')];
    if (spans.length === 0) return;
    const last: number[] = new Array(spans.length).fill(1);

    return register(
      'scrub-text',
      () => {
        const box = el.getBoundingClientRect();
        // 0 when the block's top sits at 82% of the viewport, 1 when its
        // bottom has risen to 38%. Both ends inside the screen, so the whole
        // resolve happens where the reader is actually looking.
        const start = window.innerHeight * 0.82;
        const end = window.innerHeight * 0.38;
        const travel = Math.max(1, start - end + box.height);
        const progress = Math.max(0, Math.min(1, (start - box.top) / travel));

        for (let i = 0; i < spans.length; i += 1) {
          // Each word's own window opens a little after the one before it.
          const at = (i / spans.length) * (1 - spread);
          const local = Math.max(0, Math.min(1, (progress - at) / spread));
          const opacity = from + (1 - from) * local;
          // Writing an unchanged value still dirties style for that element,
          // so a settled paragraph must cost nothing.
          if (Math.abs(opacity - last[i]!) < 0.01) continue;
          last[i] = opacity;
          spans[i]!.style.opacity = opacity.toFixed(3);
          // A small lift as well as the fade. With the opacity floor raised to
          // clear AA the fade alone is too polite to read as motion; the lift
          // is what makes the sentence look like it is assembling. Transform,
          // so it stays on the compositor.
          spans[i]!.style.transform = `translate3d(0, ${((1 - local) * 0.22).toFixed(3)}em, 0)`;
        }
      },
      { element: el, rootMargin: '10% 0px' },
    );
  }, [armed, from, spread]);

  return (
    <Tag ref={root as never} className={cn('scrub-text', className)}>
      {words.map((word, i) =>
        /^\s+$/.test(word) ? (
          word
        ) : (
          <span key={`${word}-${i}`} data-word className="scrub-text__word">
            {word}
          </span>
        ),
      )}
    </Tag>
  );
}
