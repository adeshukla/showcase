'use client';

/**
 * StackCards — /offcut's signature.
 * Owner: CSS `position: sticky`, and nothing else. There is no scroll
 *   listener, no ScrollTrigger, no rAF, and no JavaScript of any kind in the
 *   scrolling path — each card simply sticks at a slightly different offset,
 *   so the browser's own compositor does the whole effect.
 * Reduced motion: the cards un-stick and become a plain vertical list.
 * Low tier / no JS: identical to the full path, because there is nothing to
 *   load. This is the cheapest scene on the site and one of the most effective.
 *
 * **The technique: the range deals itself like a deck.** Each product is a full
 * card that sticks to the top, and the next one slides up over it and stops a
 * few pixels lower — so by the end the reader is looking at the spine of the
 * whole range at once, with the last piece face-up. It suits a maker with six
 * products exactly, and it would be useless for a catalogue of ten thousand.
 *
 * The scale-down as a card is covered is a `scroll-driven animation`, behind
 * `@supports (animation-timeline: view())`. That is not Baseline yet
 * (CLAUDE.md §5), so it is pure enhancement: without it the cards still stack,
 * they just do not shrink.
 */

import Image from 'next/image';
import type { GalleryFrame, VerticalRow } from '@/content/types';

export interface StackCardsProps {
  frames: readonly GalleryFrame[];
  /** Matched by index, to put the price on the card. */
  rows: readonly VerticalRow[];
}

export default function StackCards({ frames, rows }: StackCardsProps) {
  return (
    <ol className="stack mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
      {frames.map((frame, index) => {
        const row = rows[index];
        return (
          <li
            key={frame.id}
            className="stack__item"
            // Each card stops 18px lower than the one before it, so the covered
            // cards leave a visible edge and the stack reads as a stack.
            style={{ ['--stack-index' as string]: index }}
          >
            <article className="stack__card grid items-stretch gap-0 overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
              {/* A fixed 3:2 box, close to the source's own 16:9, so the crop
                  is about 19% and always the same. Previously this was a
                  min-height that stretched to match the text column next to it:
                  the taller the copy, the more of the chair was cut off. */}
              <figure className="relative aspect-[3/2] w-full self-center">
                <Image
                  src={frame.src}
                  alt={frame.alt}
                  fill
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="object-cover object-center"
                />
              </figure>

              <div className="flex flex-col justify-between gap-8 p-[clamp(1.5rem,3vw,2.75rem)]">
                <div>
                  <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
                    {frame.label}
                  </p>
                  <h3 className="mt-4 text-[length:var(--text-xl)]">{frame.heading}</h3>
                  <p className="mt-4 max-w-[44ch] text-[length:var(--text-sm)] text-[var(--muted)]">
                    {frame.body}
                  </p>
                </div>

                {row ? (
                  <dl className="grid grid-cols-3 gap-4 border-t border-[var(--rule)] pt-5 text-[length:var(--text-2xs)]">
                    <div>
                      <dt className="text-[var(--muted)]">Material</dt>
                      <dd className="mt-1">{row.meta}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--muted)]">Lead time</dt>
                      <dd className="mt-1">{row.detail}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--muted)]">Price</dt>
                      <dd className="mt-1 tabular-nums">{row.price}</dd>
                    </div>
                  </dl>
                ) : null}
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
