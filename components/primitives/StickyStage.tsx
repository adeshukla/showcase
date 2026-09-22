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
 * **Progress is delivered by callback, not by re-render.** The architecture
 * sketch in docs/04-animation-system.md §3 showed a render prop
 * `(progress) => ReactNode`; that would re-render React on every scroll frame,
 * which is precisely the thing that ruins INP. `onProgress` writes to a canvas,
 * a ref or a custom property instead. The doc has been corrected.
 */

import { useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from 'motion/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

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
  const reduced = useReducedMotion();
  const active = enabled && !reduced;

  useGSAP(
    () => {
      if (!active) {
        // Final-state, once. The scene paints and stops.
        onProgress?.(0);
        return;
      }

      const trigger = ScrollTrigger.create({
        trigger: root.current,
        pin: stage.current,
        start: 'top top',
        // A function, because the viewport changes — mobile URL bars especially.
        end: () => '+=' + Math.round(window.innerHeight * (height / 100)),
        scrub,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: (self) => onProgress?.(self.progress),
      });

      // Layout is not final until the fonts are. One refresh, not a listener.
      void document.fonts?.ready.then(() => trigger.refresh());
    },
    { scope: root, dependencies: [active, height, scrub] },
  );

  return (
    <div
      ref={root}
      className={className}
      style={active ? { minHeight: `${height}svh` } : undefined}
      data-stage-active={active || undefined}
    >
      <div ref={stage} className={active ? 'min-h-svh' : undefined}>
        {children}
      </div>
    </div>
  );
}
