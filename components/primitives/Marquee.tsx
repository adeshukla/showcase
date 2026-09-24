'use client';

/**
 * Marquee
 * Owner: the rAF governor (lib/perf/raf-governor.ts). Neither GSAP nor Motion
 *   drives this — it is one `translate3d` written directly, which is cheaper
 *   than a tween and is exactly what the governor exists for.
 * Reduced motion: static, and the items wrap onto as many lines as they need,
 *   so every one is readable — a frozen single-line strip would hide the rest.
 *   WCAG 2.2.2 (Pause, Stop, Hide) is AA and non-negotiable for a loop.
 * Mobile / low tier: static on low tier; a marquee is decoration, and decoration
 *   is the first thing a low-tier device stops paying for.
 *
 * Pauses when offscreen (the governor's IntersectionObserver does this), on
 * hover, and on focus-within — the last one matters because a keyboard user
 * tabbing into a moving strip cannot read it otherwise.
 *
 * The track is duplicated so the loop is seamless; the copy is `aria-hidden`
 * so the content is announced once, not twice.
 */

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useDeviceTier, useReducedMotionPref } from '@/lib/motion/provider';
import { cn } from '@/lib/utils/cn';

export interface MarqueeProps {
  children: ReactNode;
  /** Pixels per second. 40–80 reads as calm; above 140 is unreadable. */
  speed?: number;
  /** Reverse the travel direction. */
  reverse?: boolean;
  className?: string;
  /** Describes the strip for assistive technology. */
  label: string;
}

export default function Marquee({
  children,
  speed = 60,
  reverse = false,
  className,
  label,
}: MarqueeProps) {
  const id = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotionPref();
  const tier = useDeviceTier();

  const still = reduced || tier === 'low';

  const pause = useCallback(() => setPaused(true), []);
  const resume = useCallback(() => setPaused(false), []);

  useEffect(() => {
    if (still || paused) return;

    const el = track.current;
    if (!el) return;

    // One copy's width — the point at which the loop wraps seamlessly.
    const span = el.scrollWidth / 2;
    if (span === 0) return;

    const direction = reverse ? 1 : -1;

    return register(
      `marquee:${id}`,
      (_time, delta) => {
        offset.current += (direction * speed * delta) / 1000;
        if (offset.current <= -span) offset.current += span;
        if (offset.current >= 0 && direction === 1) offset.current -= span;
        el.style.transform = `translate3d(${offset.current.toFixed(2)}px, 0, 0)`;
      },
      { element: viewport.current, rootMargin: '0px' },
    );
  }, [still, paused, speed, reverse, id]);

  return (
    <div
      ref={viewport}
      // `overflow-hidden` belongs here, not on the caller. The track is
      // deliberately wider than the page — that is what a marquee is — so a
      // viewport that does not clip pushes the whole document sideways. /cadence
      // scrolled horizontally at every width until this moved into the
      // primitive. docs/DECISIONS.md, 2026-09-24.
      className={cn('overflow-hidden', className)}
      onPointerEnter={pause}
      onPointerLeave={resume}
      onFocusCapture={pause}
      onBlurCapture={resume}
      role="group"
      aria-label={label}
    >
      {still ? (
        // A frozen single-line strip would hide everything past the edge of the
        // screen. Static means *all of it readable*, so it wraps, and there is no
        // duplicate copy because there is no loop to make seamless.
        <div ref={track} className="flex flex-wrap">
          {children}
        </div>
      ) : (
        <div ref={track} className="flex w-max">
          <div className="flex shrink-0">{children}</div>
          <div className="flex shrink-0" aria-hidden="true">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
