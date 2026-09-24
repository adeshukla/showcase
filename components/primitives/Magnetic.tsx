'use client';

/**
 * Magnetic
 * Owner: pointer events and one transform. No library, no rAF loop — a
 *   `pointermove` on the element itself, and a CSS transition doing the
 *   easing, so there is nothing running when the pointer is elsewhere.
 * Reduced motion: never attaches. The child is an ordinary element.
 * Coarse pointer / low tier: never attaches either. There is no cursor to lean
 *   towards on a phone, and a touch would make it lurch.
 *
 * The element leans towards the cursor while the cursor is inside its
 * neighbourhood, and springs back when it leaves. It is the cheapest way to
 * make a page feel responsive to a person rather than to a scrollbar, which is
 * most of what separates an award-page from a well-built one.
 *
 * Only `translate` and `scale` move, and the hit area never does: the transform
 * is on an inner span while the outer element keeps its layout box. A control
 * that dodges the pointer is a usability bug, not a flourish — this leans *in*,
 * at most a few pixels, and the click target stays exactly where it looks.
 */

import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { useMotionState } from '@/lib/motion/provider';

export interface MagneticProps {
  children: ReactNode;
  /** `span` by default. Use `div` when the child is block content — a `<p>`
   *  inside a `<span>` is invalid, and the browser reparents it out of the
   *  transformed element, so the effect silently does nothing. */
  as?: 'span' | 'div';
  /** How far the element may travel, in px. Beyond ~14 it reads as broken. */
  strength?: number;
  /** How far outside itself the element starts reacting, as a multiplier. */
  field?: number;
  className?: string;
}

export default function Magnetic({
  children,
  as: Tag = 'span',
  strength = 9,
  field = 1.6,
  className,
}: MagneticProps) {
  const root = useRef<HTMLElement>(null);
  const inner = useRef<HTMLElement>(null);
  const { reducedMotion, tier, ready } = useMotionState();

  const enabled =
    ready &&
    !reducedMotion &&
    tier !== 'low' &&
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine)').matches;

  const reset = useCallback(() => {
    if (inner.current) inner.current.style.transform = 'translate3d(0,0,0)';
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const el = root.current;
    if (!el) return;

    const onMove = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      // Normalised against the field, so the pull is strongest at the centre
      // and has faded to nothing by the edge of the neighbourhood.
      const rx = dx / ((box.width / 2) * field);
      const ry = dy / ((box.height / 2) * field);
      const distance = Math.hypot(rx, ry);
      if (distance > 1) {
        reset();
        return;
      }
      const falloff = 1 - distance;
      if (inner.current) {
        inner.current.style.transform = `translate3d(${(rx * strength * falloff).toFixed(2)}px, ${(ry * strength * falloff).toFixed(2)}px, 0)`;
      }
    };

    // Listening on the window rather than the element is what lets it react
    // *before* the cursor arrives, which is the whole effect.
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('blur', reset);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('blur', reset);
      reset();
    };
  }, [enabled, strength, field, reset]);

  return (
    <Tag
      ref={root as React.Ref<never>}
      className={className}
      style={{ display: 'inline-block' }}
    >
      <Tag
        ref={inner as React.Ref<never>}
        style={{
          display: 'inline-block',
          // The spring back. Short enough to feel elastic, long enough not to snap.
          transition: enabled ? 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)' : undefined,
          willChange: enabled ? 'transform' : undefined,
        }}
      >
        {children}
      </Tag>
    </Tag>
  );
}
