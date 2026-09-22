'use client';

/**
 * StickyGallery
 * Owner: GSAP, through StickyStage (pin + scrub). The scrub writes opacity and
 *   scale onto a handful of absolutely-positioned figures — no React render
 *   during scroll, no layout property touched.
 * Reduced motion: never pins. Every frame renders as a normal figure in a
 *   stack, in order, captions and all. Nothing cross-fades.
 * Low tier / no JS: identical to reduced motion. The server HTML *is* that
 *   stack, so the fallback needs no separate markup.
 *
 * This is the signature the five industry templates share, and sharing it is
 * the point: a template's value is that a business can drop six photographs and
 * six paragraphs into a slot and get a pinned, scroll-driven sequence out. The
 * five brand experiences are each a different discipline on purpose; the five
 * verticals are one system on purpose.
 *
 * Why cross-fade rather than a canvas sequence: these are six *photographs*,
 * not sixty frames of one motion. A canvas would buy nothing, cost a decode
 * pipeline, and take the images out of the document where `next/image` and the
 * accessibility tree can no longer see them.
 */

import { useCallback, useRef } from 'react';
import Image from 'next/image';
import StickyStage from '@/components/primitives/StickyStage';
import { useMotionState } from '@/lib/motion/provider';
import type { GalleryFrame } from '@/content/types';

export interface StickyGalleryProps {
  frames: readonly GalleryFrame[];
  /** Viewport heights of scroll the pin consumes, per frame. */
  perFrame?: number;
  /** Tall (4:5) crops instead of wide — for a portrait-led trade. */
  tall?: boolean;
  /** `contain` shows the whole frame inside the stage instead of filling it.
   *  Product screenshots need it: cropping a dashboard to cover a 16:9 stage
   *  cuts off the sidebar and the numbers, which are the thing being shown. */
  fit?: 'cover' | 'contain';
}

export default function StickyGallery({
  frames,
  perFrame = 90,
  tall = false,
  fit = 'cover',
}: StickyGalleryProps) {
  const figures = useRef<(HTMLElement | null)[]>([]);
  const captions = useRef<(HTMLElement | null)[]>([]);
  const dots = useRef<(HTMLElement | null)[]>([]);
  const currentIndex = useRef(-1);
  const { reducedMotion, tier, ready } = useMotionState();

  const enabled = ready && !reducedMotion && tier !== 'low';

  const onProgress = useCallback(
    (progress: number) => {
      const count = frames.length;
      // Where we are in "frames", e.g. 2.4 = 40% of the way from frame 2 to 3.
      const position = Math.min(progress * count, count - 0.0001);
      const index = Math.floor(position);
      const within = position - index;

      for (let i = 0; i < count; i++) {
        const figure = figures.current[i];
        const caption = captions.current[i];
        if (!figure) continue;

        // The current frame is solid; the next one fades up underneath it as
        // the current one lifts away. Only opacity and scale move.
        let opacity = 0;
        let scale = 1.06;
        if (i === index) {
          opacity = 1;
          scale = 1 + 0.06 * within;
        } else if (i === index + 1) {
          opacity = within;
          scale = 1.06 - 0.06 * within;
        }

        figure.style.opacity = opacity.toFixed(3);
        figure.style.transform = `scale(${scale.toFixed(4)})`;
        if (caption) {
          // Captions swap a beat after the image, so the reader is not asked to
          // re-read while the picture is still moving.
          const shown = i === index ? Math.min(1, (0.9 - within) / 0.25) : 0;
          caption.style.opacity = Math.max(0, shown).toFixed(3);
          caption.style.transform = `translate3d(0, ${((1 - Math.max(0, shown)) * 16).toFixed(1)}px, 0)`;
        }
      }

      if (index !== currentIndex.current) {
        currentIndex.current = index;
        dots.current.forEach((dot, i) => {
          if (dot) dot.dataset.active = i === index ? 'true' : undefined;
        });
      }
    },
    [frames.length],
  );

  // Unpinned, this is a plain stack: every figure and caption in the flow, in
  // order. That is also exactly the server HTML, so there is no second markup
  // path to keep in step.
  if (!enabled) {
    return (
      <ol className="mx-auto grid max-w-[var(--container-content)] gap-[clamp(3rem,8vh,6rem)] px-[var(--spacing-gutter)]">
        {frames.map((frame) => (
          <li key={frame.id}>
            <figure>
              <Image
                src={frame.src}
                alt={frame.alt}
                width={tall ? 1000 : 1600}
                height={tall ? 1250 : 900}
                sizes="(min-width: 1024px) 70vw, 100vw"
                className="w-full rounded-[var(--radius-card)] border border-[var(--rule)] object-cover"
              />
              <figcaption className="mt-5">
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--accent)] uppercase">
                  {frame.label}
                </p>
                <h3 className="mt-2 text-[length:var(--text-xl)]">{frame.heading}</h3>
                <p className="mt-2 max-w-[52ch] text-[var(--muted)]">{frame.body}</p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <StickyStage height={perFrame * frames.length} scrub={1} onProgress={onProgress}>
      <div className="relative h-svh w-full overflow-hidden">
        {frames.map((frame, i) => (
          <figure
            key={frame.id}
            ref={(el) => {
              figures.current[i] = el;
            }}
            // The first frame is solid before the scrub's first tick, so the pin
            // never opens on an empty stage.
            style={{ opacity: i === 0 ? 1 : 0, transform: 'scale(1.06)' }}
            className="absolute inset-0"
          >
            <Image
              src={frame.src}
              alt={frame.alt}
              fill
              priority={i === 0}
              sizes="100vw"
              className={fit === 'contain' ? 'object-contain p-[clamp(1rem,4vw,4rem)]' : 'object-cover'}
            />
          </figure>
        ))}

        {fit === 'cover' ? (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg)] via-transparent to-transparent" />
        ) : null}

        {/* Captions are real text, stacked and cross-faded in place. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[10svh] px-[var(--spacing-gutter)]">
          <div className="relative mx-auto h-[13rem] max-w-[var(--container-content)]">
            {frames.map((frame, i) => (
              <div
                key={frame.id}
                ref={(el) => {
                  captions.current[i] = el;
                }}
                style={{ opacity: i === 0 ? 1 : 0 }}
                className="absolute inset-x-0 bottom-0 max-w-xl rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--scrim)] p-6 backdrop-blur-sm"
              >
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--accent)] uppercase">
                  {frame.label}
                </p>
                <h3 className="mt-2 text-[length:var(--text-xl)]">{frame.heading}</h3>
                <p className="mt-2 text-[length:var(--text-sm)] text-[var(--muted)]">{frame.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* A progress rail for the sequence, so the reader knows how long it is. */}
        <ol
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-[var(--spacing-gutter)] flex -translate-y-1/2 flex-col gap-3"
        >
          {frames.map((frame, i) => (
            <li
              key={frame.id}
              ref={(el) => {
                dots.current[i] = el;
              }}
              data-active={i === 0 ? 'true' : undefined}
              className="h-6 w-px bg-[var(--rule)] transition-colors data-[active]:bg-[var(--accent)]"
            />
          ))}
        </ol>
      </div>
    </StickyStage>
  );
}
