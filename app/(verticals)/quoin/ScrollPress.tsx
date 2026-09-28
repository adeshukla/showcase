'use client';

/**
 * ScrollPress — the machine runs at the speed you scroll, and stops when you do.
 * Owner: one rAF entry through the governor, gated on the section's element.
 *   It sets `playbackRate` and calls play/pause. Nothing else.
 * Reduced motion / low tier / no JS: the poster frame and the figures. The
 *   clip is never fetched.
 *
 * **Not a scrub.** /wheelhouse seeks a video to an absolute position — scroll
 * halfway down the section, see the frame from halfway through the take.
 * This one *plays*, and the scroll sets how fast: the film runs forward the
 * whole time and the reader controls the speed, which is what standing next
 * to a press and working the treadle actually feels like. Pause it and the
 * machine stops mid-cycle, which a scrub can never do because a scrub has no
 * idea of speed.
 *
 * `playbackRate`, not `currentTime`: a rate change is a hint to the decoder
 * and costs nothing, where sixty seeks a second is sixty cancelled seeks.
 * It cannot go negative, so scrolling up runs the press forwards too — which
 * is right. A press does not run backwards.
 *
 * The impression counter is driven off the *film*, not off a timer, so it and
 * the picture cannot disagree: at 1,100 an hour, one impression is 3.27
 * seconds of machine time, and the film is a real cycle of the same machine.
 */

import { useEffect, useRef, useState } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';

/** Below this, the reader has stopped and so does the press. */
const STILL = 0.04;
/** Pixels per frame that map to normal speed. */
const FULL_SPEED = 26;
const MIN_RATE = 0.12;
const MAX_RATE = 3.2;

export interface ScrollPressProps {
  src: string;
  webm: string;
  poster: string;
  alt: string;
  /** Impressions per hour at running speed. */
  rate: number;
}

export default function ScrollPress({ src, webm, poster, alt, rate }: ScrollPressProps) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const speedOut = useRef<HTMLSpanElement>(null);
  const countOut = useRef<HTMLSpanElement>(null);
  const lastY = useRef(0);
  const smoothed = useRef(0);
  const turned = useRef(0);
  const lastShown = useRef(-1);
  const [armed, setArmed] = useState(false);

  const { reducedMotion, tier, ready } = useMotionState();
  const runs = ready && !reducedMotion && tier !== 'low';

  useEffect(() => {
    if (!runs) return;
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setArmed(true);
          observer.disconnect();
        }
      },
      { rootMargin: '80% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [runs]);

  useEffect(() => {
    if (!armed) return;
    const el = root.current;
    const node = video.current;
    if (!el || !node) return;

    lastY.current = window.scrollY;
    /** Seconds of machine time per impression, from the shop's own figure. */
    const perImpression = 3600 / rate;

    // The governor *skips* an offscreen callback, which is the right thing for
    // a canvas — it stops drawing — but a `<video>` that was left playing goes
    // on decoding off the bottom of the screen with nothing left to turn it
    // off. Scroll past the press quickly and it never sees the frame that
    // would have paused it. So pause on the way out, here, where the element
    // is.
    const exit = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          smoothed.current = 0;
          if (!node.paused) node.pause();
          if (speedOut.current) speedOut.current.textContent = 'stopped';
        }
      },
      { rootMargin: '0px' },
    );
    exit.observe(el);

    const stop = register(
      'quoin:press',
      (_time, delta) => {
        const y = window.scrollY;
        const moved = Math.abs(y - lastY.current);
        lastY.current = y;

        // Smoothed, or the rate flickers on every trackpad tremor.
        const target = Math.min(1.6, moved / FULL_SPEED);
        smoothed.current += (target - smoothed.current) * Math.min(1, (delta / 1000) * 9);

        if (smoothed.current < STILL) {
          if (!node.paused) node.pause();
        } else {
          node.playbackRate = Math.max(MIN_RATE, Math.min(MAX_RATE, smoothed.current * 2));
          if (node.paused) void node.play().catch(() => {});
          // Machine time, accumulated from the rate the film is running at.
          turned.current += (delta / 1000) * node.playbackRate;
        }

        if (speedOut.current) {
          speedOut.current.textContent = node.paused
            ? 'stopped'
            : `${Math.round(rate * node.playbackRate).toLocaleString('en-GB')}/hr`;
        }
        const impressions = Math.floor(turned.current / perImpression);
        if (impressions !== lastShown.current && countOut.current) {
          lastShown.current = impressions;
          countOut.current.textContent = impressions.toLocaleString('en-GB');
        }
      },
      { element: el, rootMargin: '0px' },
    );

    return () => {
      exit.disconnect();
      stop();
    };
  }, [armed, rate]);

  return (
    <div ref={root} className="press mt-10">
      <figure className="relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)]">
        {runs ? (
          <video
            ref={video}
            className="block aspect-[1000/512] w-full object-cover"
            poster={poster}
            preload={armed ? 'auto' : 'none'}
            muted
            loop
            playsInline
            disablePictureInPicture
            aria-label={alt}
          >
            {armed ? (
              <>
                <source src={webm} type="video/webm" />
                <source src={src} type="video/mp4" />
              </>
            ) : null}
          </video>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={poster} alt={alt} width={1000} height={512} className="block w-full" />
        )}

        {runs ? (
          <figcaption
            className="absolute inset-x-0 bottom-0 flex flex-wrap items-baseline gap-x-6 gap-y-1 px-4 py-3"
            style={{
              background:
                'linear-gradient(0deg, color-mix(in oklch, #000 74%, transparent) 0%, transparent 100%)',
            }}
          >
            <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-white/70 uppercase">
              Running at{' '}
              <span ref={speedOut} className="text-[var(--accent)] tabular-nums">
                stopped
              </span>
            </span>
            <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-white/70 uppercase">
              <span ref={countOut} className="text-white tabular-nums">
                0
              </span>{' '}
              impressions since you arrived
            </span>
          </figcaption>
        ) : null}
      </figure>
    </div>
  );
}
