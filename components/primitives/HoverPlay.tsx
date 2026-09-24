'use client';

/**
 * HoverPlay
 * Owner: the video element. No library, no scroll listener, no rAF — a pointer
 *   enter starts it, a pointer leave stops it, and nothing runs in between.
 * Reduced motion: never plays. The poster is the figure, permanently.
 * Low tier / coarse pointer: never plays either, and **never downloads**. There
 *   is no hover on a phone, so a phone must not pay for one.
 * Keyboard: focus starts it and blur stops it, so it is not a mouse-only
 *   feature — the figure is focusable only when there is something to play.
 *
 * `preload="none"` until the pointer is actually over the figure. A grid of six
 * of these would otherwise fetch six videos on page load to serve an
 * interaction most readers never trigger; this fetches on the first hover and
 * keeps it after.
 *
 * The poster stays underneath rather than being replaced, so there is no gap
 * while the first frame decodes and no layout change at any point — the figure
 * is a fixed aspect box and the video fills it.
 */

import { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import { useMotionState } from '@/lib/motion/provider';

export interface HoverPlayProps {
  poster: string;
  alt: string;
  webm: string;
  mp4: string;
  /** Aspect of the figure box. Fixed, so nothing reflows when the clip loads. */
  className?: string;
  children?: React.ReactNode;
}

export default function HoverPlay({ poster, alt, webm, mp4, className, children }: HoverPlayProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [armed, setArmed] = useState(false);
  const { reducedMotion, tier, ready } = useMotionState();

  const interactive =
    ready &&
    !reducedMotion &&
    tier !== 'low' &&
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine)').matches;

  const start = useCallback(() => {
    if (!interactive) return;
    // First hover is also the first byte: nothing was fetched before this.
    setArmed(true);
    const el = video.current;
    if (el) void el.play().catch(() => {});
  }, [interactive]);

  const stop = useCallback(() => {
    const el = video.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
  }, []);

  return (
    <figure
      className={`group relative overflow-hidden ${className ?? ''}`}
      onPointerEnter={start}
      onPointerLeave={stop}
      onFocus={start}
      onBlur={stop}
      tabIndex={interactive ? 0 : undefined}
    >
      <Image src={poster} alt={alt} fill sizes="(min-width: 1024px) 32vw, 100vw" className="object-cover" />

      {armed ? (
        <video
          ref={video}
          muted
          playsInline
          loop
          preload="auto"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus:opacity-100"
        >
          <source src={webm} type="video/webm" />
          <source src={mp4} type="video/mp4" />
        </video>
      ) : null}

      {/* A quiet mark, so it is discoverable that the figure does something.
          It disappears once the clip is running. */}
      {interactive ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-3 rounded-full border border-white/35 bg-black/45 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.12em] text-white/85 uppercase backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-0"
        >
          Hover
        </span>
      ) : null}

      {children}
    </figure>
  );
}
