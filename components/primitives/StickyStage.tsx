'use client';

/**
 * StickyStage
 * Owner: GSAP (pin + scrub). Motion owns nothing inside this component.
 * Reduced motion: never pins. Children render in normal document flow and
 *   `onProgress` is called exactly once with 0, so a scene can draw its single
 *   representative frame and stop.
 * Mobile / low tier: the caller decides — pass `enabled={false}` and the stage
 *   is inert in exactly the same way as under reduced motion.
 *
 * The only sanctioned way to pin. No scene writes `pin: true` itself.
 *
 * **Progress is delivered by callback, not by re-render.** A render prop would
 * re-render React on every scroll frame, which is precisely the thing that
 * ruins INP. `onProgress` writes to a canvas, a ref or a custom property.
 *
 * GSAP arrives through `loadGsap()` after hydration, not as a static import, so
 * it never sits on the critical path (lib/motion/load-gsap.ts). Cleanup goes
 * through `gsap.context().revert()` — the same mechanism `useGSAP` wraps, used
 * directly because `@gsap/react` imports GSAP statically.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { useReducedMotionPref } from '@/lib/motion/provider';
import { loadGsap } from '@/lib/motion/load-gsap';

export interface StickyStageProps {
  children: ReactNode;
  /** Scroll distance the pin consumes, in `svh`. 300 means three viewports. */
  height?: number;
  /** 0→1, called from the GSAP scrub. Never call setState from this. */
  onProgress?: (progress: number) => void;
  /** Seconds of catch-up smoothing. `true` maps exactly to scroll but jitters
   *  on trackpads with short sequences. */
  scrub?: number | boolean;
  /** Set false to opt out entirely (mobile, low tier, no WebGL). */
  enabled?: boolean;
  className?: string;
}

export default function StickyStage({
  children,
  height = 300,
  onProgress,
  scrub = 0.5,
  enabled = true,
  className,
}: StickyStageProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();
  const active = enabled && !reduced;

  // The trigger is built once per configuration; the latest callback is read
  // through a ref so a new function identity does not rebuild the pin.
  const progressRef = useRef(onProgress);
  useEffect(() => {
    progressRef.current = onProgress;
  });

  useEffect(() => {
    if (!active) {
      // Final state, once. The scene paints and stops.
      progressRef.current?.(0);
      return;
    }

    let cancelled = false;
    let revert: (() => void) | undefined;

    void loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !root.current) return;

      const ctx = gsap.context(() => {
        const trigger = ScrollTrigger.create({
          trigger: root.current,
          pin: stage.current,
          start: 'top top',
          // A function, because the viewport changes — mobile URL bars especially.
          end: () => '+=' + Math.round(window.innerHeight * (height / 100)),
          scrub,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => progressRef.current?.(self.progress),
        });

        // Layout is not final until the fonts are. One refresh, not a listener.
        void document.fonts?.ready.then(() => trigger.refresh());
      }, root);

      revert = () => ctx.revert();
    });

    return () => {
      cancelled = true;
      revert?.();
    };
  }, [active, height, scrub]);

  return (
    <div
      ref={root}
      className={className}
      // Reserve the height the pin will occupy once GSAP arrives: the pinned
      // stage (one viewport) plus the scroll distance. Without this, everything
      // below the stage jumped down by a viewport when the pin was created.
      style={active ? { minHeight: `${height + 100}svh` } : undefined}
      data-stage-active={active || undefined}
    >
      <div ref={stage} className={active ? 'min-h-svh' : undefined}>
        {children}
      </div>
    </div>
  );
}
