'use client';

/**
 * Parallax
 * Owner: GSAP (ScrollTrigger scrub on `y`), loaded after hydration through
 *   `loadGsap()`. Motion owns nothing here — it used to (`useScroll`), and that
 *   put Motion on the critical path of every route that wanted depth.
 * Reduced motion: the layer sits at its rest position and never moves.
 * Mobile / low tier: same as reduced motion — a low-tier device gets entrance
 *   reveals only (docs/05-performance-and-accessibility.md §4).
 *
 * Vestibular safety: `speed` is clamped to ±0.4 at runtime, and no layer on
 * this site is allowed past ±0.2 by the briefs. A layer that outruns the
 * scroll is what makes people feel ill.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { useDeviceTier, useReducedMotionPref } from '@/lib/motion/provider';
import { loadGsap } from '@/lib/motion/load-gsap';

export interface ParallaxProps {
  children: ReactNode;
  /**
   * Multiplier of scroll distance. Negative moves the layer against the scroll
   * (it reads as further away); positive moves it with the scroll.
   * Range −0.4…0.4. Beyond that it reads as broken, so it is clamped.
   */
  speed?: number;
  /** Halve the travel so the layer stays inside its container. Default on. */
  clamp?: boolean;
  className?: string;
  /** Class for the moving layer itself. A `fill` image needs this to be
   *  positioned and sized (`absolute inset-0`), or it has nothing to fill. */
  layerClassName?: string;
}

const MAX_SPEED = 0.4;
/** Travel against a nominal viewport, so the effect is the same on tall and
 *  short screens rather than exaggerated on tall ones. */
const NOMINAL_VIEWPORT = 900;

export default function Parallax({
  children,
  speed = -0.15,
  clamp = true,
  className,
  layerClassName,
}: ParallaxProps) {
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();
  const tier = useDeviceTier();
  const still = reduced || tier === 'low';

  useEffect(() => {
    if (still) return;

    const capped = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, speed));
    const travel = capped * NOMINAL_VIEWPORT * (clamp ? 0.5 : 1);
    let cancelled = false;
    let revert: (() => void) | undefined;

    void loadGsap().then(({ gsap }) => {
      if (cancelled || !root.current || !layer.current) return;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          layer.current,
          { y: -travel },
          {
            y: travel,
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }, root);
      revert = () => ctx.revert();
    });

    return () => {
      cancelled = true;
      revert?.();
    };
  }, [still, speed, clamp]);

  return (
    <div ref={root} className={className}>
      <div ref={layer} className={layerClassName}>
        {children}
      </div>
    </div>
  );
}
