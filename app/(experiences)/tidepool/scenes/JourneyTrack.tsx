'use client';

/**
 * JourneyTrack
 * Owner: GSAP, through StickyStage (pin + scrub). The track moves by **one
 *   transform on one element**, written from the scrub callback. No per-panel
 *   transforms, no React render while scrolling.
 * Reduced motion / low tier / no JS: the server-rendered vertical stack of the
 *   same five panels.
 *
 * The track runs on phones too. It is driven by *vertical* scroll against a pin,
 * so the native gesture is the one the reader already makes — nothing is
 * hijacked, and the panels simply move sideways as the page moves down.
 *
 * The panels are rendered by the server and passed in as `children`; this
 * component only enhances them. Every heading and paragraph is therefore in
 * the HTML whatever happens here.
 *
 * Keyboard: the dot navigation is a real <nav> of buttons that scroll to each
 * panel, and focus landing anywhere inside a panel scrolls the track to it.
 */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import StickyStage from '@/components/primitives/StickyStage';
import { useMotionState } from '@/lib/motion/provider';

export interface JourneyTrackProps {
  children: ReactNode;
  /** Short labels for the dot navigation, in panel order. */
  labels: readonly string[];
}

export default function JourneyTrack({ children, labels }: JourneyTrackProps) {
  const track = useRef<HTMLDivElement>(null);
  const range = useRef({ start: 0, end: 0 });
  const maxX = useRef(0);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const { reducedMotion, tier, ready } = useMotionState();

  // `ready` is false on the server and during hydration, so `window` is only
  // read on the client. Width *demotes*, never promotes.
  const horizontal =
    ready && !reducedMotion && tier !== 'low';

  const distance = useCallback(() => {
    const el = track.current;
    if (!el) return 0;
    maxX.current = Math.max(0, el.scrollWidth - window.innerWidth);
    return maxX.current;
  }, []);

  const onProgress = useCallback(
    (progress: number) => {
      const el = track.current;
      if (!el) return;
      el.style.transform = `translate3d(${(-progress * maxX.current).toFixed(1)}px, 0, 0)`;
      const index = Math.round(progress * (labels.length - 1));
      // Re-render only when the active panel changes, not on every frame.
      if (index !== activeRef.current) {
        activeRef.current = index;
        setActive(index);
      }
    },
    [labels.length],
  );

  const onRange = useCallback((r: { start: number; end: number }) => {
    range.current = r;
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const { start, end } = range.current;
      const target = start + ((end - start) * index) / Math.max(1, labels.length - 1);
      window.scrollTo({ top: Math.round(target), behavior: 'smooth' });
    },
    [labels.length],
  );

  // Focus inside a panel brings that panel into view.
  useEffect(() => {
    const el = track.current;
    if (!el || !horizontal) return;
    const onFocus = (e: FocusEvent) => {
      const panel = (e.target as Element).closest('[data-panel]');
      if (!panel) return;
      const index = [...el.querySelectorAll('[data-panel]')].indexOf(panel);
      if (index >= 0) goTo(index);
    };
    el.addEventListener('focusin', onFocus);
    return () => el.removeEventListener('focusin', onFocus);
  }, [horizontal, goTo]);

  // Leaving horizontal mode (resize into reduced motion, say) must not strand
  // the track mid-transform.
  useEffect(() => {
    if (!horizontal && track.current) track.current.style.transform = '';
  }, [horizontal]);

  return (
    <StickyStage
      enabled={horizontal}
      distance={distance}
      onProgress={onProgress}
      onRange={onRange}
      scrub={0.6}
    >
      <div
        className={horizontal ? 'journey is-horizontal flex min-h-svh flex-col justify-center' : 'journey'}
      >
        <div className="overflow-visible">
          <div ref={track} className="journey-track">
            {children}
          </div>
        </div>

        {horizontal ? (
          <nav aria-label="Journey panels" className="mt-10 px-[var(--spacing-gutter)]">
            <ol className="flex flex-wrap gap-3">
              {labels.map((label, index) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => goTo(index)}
                    aria-current={active === index ? 'step' : undefined}
                    className="flex min-h-11 items-center gap-2 rounded-full border border-[var(--rule)] px-4 text-[length:var(--text-xs)] aria-[current=step]:border-[var(--accent)] aria-[current=step]:text-[var(--accent)]"
                  >
                    <span
                      aria-hidden="true"
                      className="block size-2 rounded-full bg-current opacity-60"
                    />
                    {label}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
      </div>
    </StickyStage>
  );
}
