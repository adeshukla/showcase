'use client';

/**
 * MotionProvider
 * Owner: nothing visual. It owns four things and nothing else
 * (docs/02-architecture.md §4):
 *   1. reduced-motion state (reactive)
 *   2. device tier (computed once, held for the session)
 *   3. Lenis — instantiated only when motion is allowed and tier is not low,
 *      driven from gsap.ticker, calling ScrollTrigger.update on scroll
 *   4. one debounced ScrollTrigger.refresh() after fonts load
 *
 * The rAF governor is a module singleton in lib/perf/raf-governor.ts; it needs
 * no provider state, so it is not duplicated here.
 *
 * Motion state is an external store read through useSyncExternalStore rather
 * than effect-driven state: the media query and the hardware signals ARE an
 * external system, and this keeps the value correct on the very first client
 * render instead of one render later.
 *
 * GSAP and Lenis are imported dynamically so neither lands in the initial
 * bundle of a route that never scrolls smoothly (reduced motion, low tier).
 */

import { createContext, useContext, useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import type LenisType from 'lenis';
import { detectTier, type Tier } from '@/lib/perf/device-tier';
import { onReducedMotionChange, prefersReduced } from '@/lib/motion/reduced-motion';
import { loadGsap } from '@/lib/motion/load-gsap';

interface MotionState {
  reducedMotion: boolean;
  tier: Tier;
  /** False on the server. Scenes must not mount until this is true. */
  ready: boolean;
}

/** The server assumes motion is allowed; nothing animates before hydration, and
 *  every scene branches at mount, so this is never observed as movement. */
const SERVER_STATE: MotionState = { reducedMotion: false, tier: 'high', ready: false };

const listeners = new Set<() => void>();
let snapshot: MotionState = SERVER_STATE;
let tier: Tier | null = null;
let unsubscribeMedia: (() => void) | null = null;

function read(): MotionState {
  tier ??= detectTier();
  return { reducedMotion: prefersReduced(), tier, ready: true };
}

function refresh(): void {
  snapshot = read();
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  unsubscribeMedia ??= onReducedMotionChange(refresh);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      unsubscribeMedia?.();
      unsubscribeMedia = null;
    }
  };
}

function getSnapshot(): MotionState {
  // Cached so the reference is stable between renders, as the store contract
  // requires. Only a media-query change replaces it.
  if (!snapshot.ready) snapshot = read();
  return snapshot;
}

function getServerSnapshot(): MotionState {
  return SERVER_STATE;
}

const MotionContext = createContext<MotionState>(SERVER_STATE);

export function useMotionState(): MotionState {
  return useContext(MotionContext);
}

export function useReducedMotionPref(): boolean {
  return useContext(MotionContext).reducedMotion;
}

export function useDeviceTier(): Tier {
  return useContext(MotionContext).tier;
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const smoothScroll = state.ready && !state.reducedMotion && state.tier !== 'low';
  const lenisRef = useRef<LenisType | null>(null);
  const traversal = useRef(false);
  const pathname = usePathname();
  const lastPath = useRef(pathname);

  useEffect(() => {
    if (!smoothScroll) return;

    let cancelled = false;
    let teardown: (() => void) | undefined;

    void (async () => {
      const [{ default: Lenis }, { gsap, ScrollTrigger }] = await Promise.all([
        import('lenis'),
        loadGsap(),
      ]);
      if (cancelled) return;

      // One ticker. Never Lenis autoRaf alongside gsap.ticker — that is two loops.
      // lerp 0.2, not Lenis's default 0.1. At 0.1 one wheel notch reached 90%
      // of its travel after 380 ms and settled after ~700 ms (measured on the
      // hub); every pinned scene then added its own catch-up on top, and the
      // reader felt the page drift after their hand had stopped. At 0.2 the
      // same notch is at 90% in ~170 ms and still glides.
      // docs/DECISIONS.md, 2026-10-13.
      // anchors: in-page links ("Watch the film") glide through Lenis now that
      // the CSS smooth scroll is off wherever Lenis runs.
      const lenis = new Lenis({ autoRaf: false, lerp: 0.2, anchors: true });
      lenisRef.current = lenis;
      const raf = (time: number) => lenis.raf(time * 1000);

      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      // Pinning or splitting before fonts settle produces wrong measurements.
      let refreshTimer: number | undefined;
      const refreshTriggers = () => {
        window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 120);
      };
      void document.fonts?.ready.then(refreshTriggers);

      teardown = () => {
        window.clearTimeout(refreshTimer);
        gsap.ticker.remove(raf);
        lenis.destroy();
        lenisRef.current = null;
      };
    })();

    return () => {
      cancelled = true;
      teardown?.();
    };
  }, [smoothScroll]);

  // Back and forward restore the page where the reader left it; a new page
  // starts at its top. Lenis outlives the route — it lives in the root layout —
  // so without this it carried the previous page's scroll, and any glide still
  // in flight, onto the next one: a reader clicking from the hub's index
  // arrived at the end of the page they had chosen. docs/DECISIONS.md, 2026-10-19.
  useEffect(() => {
    const onPop = () => {
      traversal.current = true;
    };
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (traversal.current) {
      traversal.current = false;
      // Adopt the position history restored, once it has been restored,
      // rather than gliding to it from the old page's.
      const frame = requestAnimationFrame(() =>
        lenis.scrollTo(window.scrollY, { immediate: true, force: true }),
      );
      return () => cancelAnimationFrame(frame);
    }
    if (!window.location.hash) lenis.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  return <MotionContext value={state}>{children}</MotionContext>;
}
