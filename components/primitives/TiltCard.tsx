'use client';

/**
 * TiltCard
 * Owner: pointer events on the card, one transform, one radial highlight. No
 *   library and no rAF loop — the pointer event is the clock, and a CSS
 *   transition handles the return.
 * Reduced motion: never attaches; the card is an ordinary card.
 * Coarse pointer / low tier: never attaches. There is no hover on a phone.
 *
 * The card rotates a few degrees towards the cursor in 3D and a soft highlight
 * follows it across the surface, so a grid of cards stops being a grid of
 * rectangles and becomes something the reader is touching.
 *
 * Two details that separate this from the version everyone writes:
 *
 *   1. **The rotation is tiny.** Six degrees. The common mistake is fifteen,
 *      which looks like a gimmick and makes the text keystone badly.
 *   2. **The content is not counter-rotated.** Lifting the text out of the
 *      plane is what makes these feel cheap; keeping it in the plane makes the
 *      card read as a solid object rather than as layers on a parallax.
 *
 * **Why there is no `will-change` and no `preserve-3d` here.** Both promote
 * the card to its own compositor layer, and a promoted layer is rasterised
 * *once* at its untransformed size and then resampled by the GPU for every
 * frame of the rotation — which is precisely why text and one-pixel borders go
 * soft on every tilt card on the internet. Without them the browser
 * re-rasterises as the transform changes: crisp type, clean edges, and a
 * little more paint work on a handful of cards under a pointer, which is
 * affordable. The tilt is 4 degrees rather than 6 for the same reason — the
 * softness a 3D rotation cannot avoid scales with the angle.
 * docs/DECISIONS.md, 2026-09-27.
 */

import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { useMotionState } from '@/lib/motion/provider';

export interface TiltCardProps {
  children: ReactNode;
  /** Maximum rotation in degrees on each axis. */
  tilt?: number;
  className?: string;
}

export default function TiltCard({ children, tilt = 4, className }: TiltCardProps) {
  const root = useRef<HTMLDivElement>(null);
  const { reducedMotion, tier, ready } = useMotionState();

  const enabled =
    ready &&
    !reducedMotion &&
    tier !== 'low' &&
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine)').matches;

  const reset = useCallback(() => {
    const el = root.current;
    if (!el) return;
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    el.style.setProperty('--tilt-glare', '0');
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const el = root.current;
    if (!el) return;

    const onMove = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      // -0.5 … 0.5 across the card.
      const px = (event.clientX - box.left) / box.width - 0.5;
      const py = (event.clientY - box.top) / box.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-py * tilt * 2).toFixed(2)}deg) rotateY(${(px * tilt * 2).toFixed(2)}deg)`;
      el.style.setProperty('--tilt-x', `${((px + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--tilt-y', `${((py + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--tilt-glare', '1');
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', reset);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', reset);
    };
  }, [enabled, tilt, reset]);

  return (
    <div
      ref={root}
      className={`tilt-card ${className ?? ''}`}
      style={
        enabled
          ? {
              transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
            }
          : undefined
      }
    >
      {children}
      {enabled ? <span aria-hidden="true" className="tilt-card__glare" /> : null}
    </div>
  );
}
