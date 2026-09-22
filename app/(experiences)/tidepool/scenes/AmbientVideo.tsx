'use client';

/**
 * AmbientVideo
 * Owner: the element itself. No library, no rAF.
 * Reduced motion: **never plays**. The poster frame is shown and the video is
 *   not even fetched (`preload="none"`, no `autoPlay`) — WCAG 2.2.2 treats an
 *   unstoppable loop as a failure, and "paused" here means "never started".
 * Offscreen: paused by an IntersectionObserver, so a loop the reader cannot
 *   see is not decoding frames or draining battery.
 * Low tier / save-data: same as reduced motion — poster only.
 *
 * Both formats are served: Firefox is choppy with MP4 and iOS Safari dislikes
 * WebM (docs/06-asset-pipeline.md §3). Muted + playsInline is what lets it
 * autoplay at all on iOS.
 */

import { useEffect, useRef } from 'react';
import { useDeviceTier, useReducedMotionPref } from '@/lib/motion/provider';

export interface AmbientVideoProps {
  webm: string;
  mp4: string;
  poster: string;
  /** Describes the footage for people who cannot see it. */
  label: string;
  className?: string;
}

export default function AmbientVideo({ webm, mp4, poster, label, className }: AmbientVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotionPref();
  const tier = useDeviceTier();
  const still = reduced || tier === 'low';

  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void el.play().catch(() => {});
        else el.pause();
      },
      { rootMargin: '10% 0px' },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      el.pause();
    };
  }, [still]);

  return (
    <figure className={className}>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        poster={poster}
        aria-label={label}
        className="aspect-video w-full rounded-[var(--radius-card)] border border-[var(--rule)] object-cover"
      >
        {/* Sources are only attached when the video may play: with reduced
            motion the element renders its poster and fetches nothing. */}
        {still ? null : (
          <>
            <source src={webm} type="video/webm" />
            <source src={mp4} type="video/mp4" />
          </>
        )}
      </video>
      <figcaption className="sr-only">{label}</figcaption>
    </figure>
  );
}
