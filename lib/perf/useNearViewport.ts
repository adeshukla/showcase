'use client';

import { useEffect, useState, type RefObject } from 'react';

/**
 * True once the element has come within `rootMargin` of the viewport, and
 * (separately) whether it is intersecting right now.
 *
 * `near` is sticky — it latches on and never turns off, because it gates a
 * dynamic import that should not be re-run. `visible` is live, and is what
 * decides whether a scene is active or dormant (docs/04-animation-system.md §7).
 */
export function useNearViewport(
  ref: RefObject<Element | null>,
  rootMargin = '200% 0px',
): { near: boolean; visible: boolean } {
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNear(true);
          nearObserver.disconnect();
        }
      },
      { rootMargin },
    );

    const visibleObserver = new IntersectionObserver(([entry]) =>
      setVisible(entry?.isIntersecting ?? false),
    );

    nearObserver.observe(el);
    visibleObserver.observe(el);

    return () => {
      nearObserver.disconnect();
      visibleObserver.disconnect();
    };
  }, [ref, rootMargin]);

  return { near, visible };
}
