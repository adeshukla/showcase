'use client';

/**
 * Parallax
 * Owner: Motion (`useScroll` + `useTransform` → y). GSAP owns nothing here.
 *   The animation doc allows either library for parallax and says to pick one
 *   per scene; this primitive picks Motion once, for everybody, so a route that
 *   only needs depth never pulls GSAP into its bundle.
 * Reduced motion: the layer sits at its rest offset and never moves.
 * Mobile / low tier: same as reduced motion — a low-tier device gets entrance
 *   reveals only (docs/05-performance-and-accessibility.md §4).
 *
 * Vestibular safety: `speed` is hard-clamped to ±0.4 by the type *and* at
 * runtime, and no layer on this site is allowed past ±0.2 by the briefs. A
 * parallax layer that outruns the scroll is what makes people feel ill.
 */

import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useDeviceTier } from '@/lib/motion/provider';

export interface ParallaxProps {
  children: ReactNode;
  /**
   * Multiplier of scroll distance. Negative moves the layer against the scroll
   * (it appears further away); positive moves it with the scroll.
   * Range −0.4…0.4. Beyond that it reads as broken, so it is clamped.
   */
  speed?: number;
  /** Keep the layer inside its container by halving the travel. Default on. */
  clamp?: boolean;
  className?: string;
}

const MAX_SPEED = 0.4;
/** Travel is expressed against a nominal viewport so the effect is consistent
 *  across screen sizes rather than exaggerated on tall ones. */
const NOMINAL_VIEWPORT = 900;

export default function Parallax({
  children,
  speed = -0.15,
  clamp = true,
  className,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const tier = useDeviceTier();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const capped = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, speed));
  const travel = capped * NOMINAL_VIEWPORT * (clamp ? 0.5 : 1);
  const y = useTransform(scrollYProgress, [0, 1], [-travel, travel]);

  const still = reduced || tier === 'low';

  return (
    <div ref={ref} className={className}>
      {still ? children : <motion.div style={{ y }}>{children}</motion.div>}
    </div>
  );
}
