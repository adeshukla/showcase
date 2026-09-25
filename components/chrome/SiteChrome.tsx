'use client';

/**
 * SiteChrome — the curtain and the cursor, on every route.
 * Owner: one rAF entry for the cursor; the curtain is CSS and owns nothing.
 * Reduced motion: neither exists. The curtain's animation is inside a
 *   `no-preference` query and its resting state is already off-screen, so it is
 *   never seen; the cursor is not mounted at all.
 * Coarse pointer / no JS: no cursor. The curtain still plays, from CSS alone.
 *
 * **Why this is chrome and not a page component.** Every page here had its own
 * technique and the site as a whole still read as a stack of documents, because
 * the moments that make a reference site feel built — the transition on
 * arrival, the pointer that acknowledges you — are the ones that happen before
 * anybody scrolls. Five of those sites do all three of these; this one did
 * none. docs/DECISIONS.md, 2026-09-26.
 */

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';

/** Anything a reader can act on. The ring opens over these. */
const INTERACTIVE = 'a,button,[role="button"],label,summary,input,select,textarea';

function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const at = useRef({ x: 0, y: 0 });
  const hot = useRef(false);
  const seen = useRef(false);

  useEffect(() => {
    const el = ring.current;
    if (!el) return;

    const move = (event: PointerEvent) => {
      pointer.current.x = event.clientX;
      pointer.current.y = event.clientY;
      if (!seen.current) {
        // First sighting: place the ring rather than flying it in from 0,0.
        seen.current = true;
        at.current.x = event.clientX;
        at.current.y = event.clientY;
        el.dataset.on = '1';
      }
      const target = event.target;
      const next = target instanceof Element ? Boolean(target.closest(INTERACTIVE)) : false;
      if (next !== hot.current) {
        hot.current = next;
        el.dataset.hot = next ? '1' : '0';
      }
    };

    const leave = () => {
      el.dataset.on = '0';
      seen.current = false;
    };

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);

    const unregister = register('chrome:cursor', (_time, delta) => {
      if (!seen.current) return;
      // Frame-rate independent chase: the same feel at 60 and at 144.
      const step = Math.min(1, (delta / 1000) * 14);
      at.current.x += (pointer.current.x - at.current.x) * step;
      at.current.y += (pointer.current.y - at.current.y) * step;
      const scale = hot.current ? 1.9 : 1;
      el.style.transform = `translate3d(${at.current.x.toFixed(1)}px, ${at.current.y.toFixed(1)}px, 0) scale(${scale})`;
    });

    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      unregister();
    };
  }, []);

  return <div ref={ring} className="cursor-ring" aria-hidden="true" data-on="0" data-hot="0" />;
}

export default function SiteChrome() {
  const pathname = usePathname();
  const { reducedMotion, tier, ready } = useMotionState();
  const [fine, setFine] = useState(false);

  useEffect(() => {
    // A pointer that can hover and is precise. Not a width query: a laptop with
    // a touchscreen has both, and `pointer: fine` is what actually decides
    // whether a 26px ring is pointing at anything.
    const query = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFine(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  return (
    <>
      {/* Keyed on the route so it replays on navigation, not only on load. */}
      <div key={pathname} className="curtain" aria-hidden="true" />
      {ready && fine && !reducedMotion && tier !== 'low' ? <Cursor /> : null}
    </>
  );
}
