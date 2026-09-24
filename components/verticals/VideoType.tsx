'use client';

/**
 * VideoType — /cadence's signature.
 * Owner: CSS compositing, plus one video element. No animation library: the
 *   motion is the footage, seen only through the shape of the letters.
 * Reduced motion: the video is never created and never fetched. The heading is
 *   white on the panel colour, which is what the server sent.
 * Low tier / no JS: identical.
 *
 * **The technique — a blend-mode knockout, not `background-clip`.** The obvious
 * approach is `background-clip: text`, and it cannot work here: a CSS
 * background can be an image but never a video, so the letters would show a
 * frozen poster frame. What does work is a knockout:
 *
 *   1. the clip plays, full-bleed, at the bottom of the stack;
 *   2. a panel sits on top of it filled with the page's own near-black, in
 *      `mix-blend-mode: multiply`;
 *   3. the heading inside that panel is pure white.
 *
 * Multiply keeps the backdrop wherever the source is white and paints black
 * wherever the source is black — so the letters become windows onto the moving
 * footage and everything around them stays solid.
 *
 * Why it is safe rather than a party trick:
 *
 *   - **The text is real text**, selectable and in the accessibility tree. The
 *     video is `aria-hidden` decoration.
 *   - **Its failure mode is legible.** If `mix-blend-mode` does not apply, the
 *     reader gets white text on near-black — the ordinary heading. Compare
 *     `background-clip: text`, whose failure mode is transparent letters and an
 *     invisible heading, which is why that technique keeps breaking in the wild.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { useMotionState } from '@/lib/motion/provider';

/** Asked once per session, on the client only. This is an environment fact,
 *  not React state — putting it in `useState` from an effect means a second
 *  render for something that can never change. */
let blendSupport: boolean | undefined;
function supportsKnockout(): boolean {
  if (typeof window === 'undefined') return false;
  blendSupport ??= CSS.supports('mix-blend-mode', 'multiply');
  return blendSupport;
}

export interface VideoTypeProps {
  children: ReactNode;
  webm: string;
  mp4: string;
  poster: string;
  as?: 'h1' | 'h2';
  id?: string;
  /** Extra content below the heading, inside the knockout panel. */
  footnote?: string;
}

export default function VideoType({
  children,
  webm,
  mp4,
  poster,
  as: Tag = 'h2',
  id,
  footnote,
}: VideoTypeProps) {
  const video = useRef<HTMLVideoElement>(null);
  const { reducedMotion, tier, ready } = useMotionState();

  // `ready` is false on the server and true on the client's first render, so
  // the knockout is never part of the server HTML and the heading always ships
  // as plain, legible text.
  const live = ready && !reducedMotion && tier !== 'low' && supportsKnockout();

  useEffect(() => {
    if (!live) return;
    const el = video.current;
    if (!el) return;
    void el.play().catch(() => {});
    return () => el.pause();
  }, [live]);

  return (
    <div className="relative isolate overflow-hidden">
      {live ? (
        <video
          ref={video}
          muted
          playsInline
          loop
          preload="auto"
          poster={poster}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        >
          <source src={webm} type="video/webm" />
          <source src={mp4} type="video/mp4" />
        </video>
      ) : null}

      {/* The knockout panel. `--knockout` is the theme's own near-black, so the
          solid area matches the page around it exactly. */}
      <div
        style={live ? { mixBlendMode: 'multiply', background: 'var(--bg)' } : undefined}
        className="relative px-[var(--spacing-gutter)] py-[clamp(4rem,14vh,9rem)]"
      >
        <div className="mx-auto max-w-[var(--container-content)]">
          <Tag
            id={id}
            // 4xl is 69px on a 390px screen — a fifth of the viewport per line.
            className={`text-[length:var(--text-2xl)] leading-[1.02] [overflow-wrap:anywhere] sm:text-[length:var(--text-3xl)] sm:leading-[0.98] lg:text-[length:var(--text-4xl)] lg:leading-[0.94] ${
              live ? 'text-white' : 'text-[var(--fg)]'
            }`}
          >
            {children}
          </Tag>
          {footnote ? (
            <p
              className={`mt-8 max-w-[52ch] text-[length:var(--text-base)] ${
                live ? 'text-white/80' : 'text-[var(--muted)]'
              }`}
            >
              {footnote}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
