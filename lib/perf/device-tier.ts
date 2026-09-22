/**
 * Device tier. Computed once on first client render and held for the session.
 * docs/05-performance-and-accessibility.md §4.
 *
 * `computeTier` is pure so it can be tested; `detectTier` reads the browser.
 */

export type Tier = 'high' | 'mid' | 'low';

export interface TierSignals {
  cores?: number | undefined;
  memoryGb?: number | undefined;
  dpr?: number | undefined;
  coarsePointer?: boolean | undefined;
  saveData?: boolean | undefined;
  effectiveType?: string | undefined;
  viewportWidth?: number | undefined;
}

/** Width at or above which a device can qualify as `high` — the full-size
 *  frame sets and the uncapped DPR. It is *not* a gate on whether a heavy
 *  scene runs at all; that is `allowsHeavyScene`, and it asks about capability
 *  rather than width. docs/DECISIONS.md, 2026-09-23. */
export const HIGH_TIER_MIN_WIDTH = 1024;

export function computeTier(s: TierSignals): Tier {
  // Hard demotions first — these override hardware entirely.
  if (s.saveData === true) return 'low';
  if (s.effectiveType === '2g' || s.effectiveType === 'slow-2g') return 'low';

  const cores = s.cores ?? 8;
  const memory = s.memoryGb ?? 8;
  const width = s.viewportWidth ?? 1440;
  const coarse = s.coarsePointer ?? false;

  const isHigh = cores >= 8 && memory >= 8 && !coarse && width >= HIGH_TIER_MIN_WIDTH;
  if (isHigh) return 'high';

  // A modern phone is a `mid` device, not a `low` one. It runs the scenes at
  // the mobile frame set and a capped DPR.
  const isMid = cores >= 4 && memory >= 4;
  if (isMid) return 'mid';

  return 'low';
}

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: { effectiveType?: string; saveData?: boolean };
}

export function readSignals(): TierSignals {
  if (typeof window === 'undefined') return {};
  const nav = navigator as NavigatorWithHints;
  return {
    cores: nav.hardwareConcurrency,
    memoryGb: nav.deviceMemory,
    dpr: window.devicePixelRatio,
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    saveData: nav.connection?.saveData,
    effectiveType: nav.connection?.effectiveType,
    viewportWidth: window.innerWidth,
  };
}

export function detectTier(): Tier {
  return computeTier(readSignals());
}

/** Cap at 2 everywhere — a 3× phone allocates 2.25× the pixels for no gain. */
export function cappedDpr(): number {
  if (typeof window === 'undefined') return 1;
  return Math.min(window.devicePixelRatio || 1, 2);
}

/**
 * Heavy scenes (canvas sequence, WebGL) are permitted only here.
 *
 * There is deliberately no viewport-width test. A 1024px floor meant every
 * phone got a static poster on every route, which is the whole site's reason
 * for existing switched off for most of its visitors. A phone that reports
 * four cores and 4 GB is a `mid` device and runs the mobile frame set at a
 * capped DPR; a phone on save-data or a 2G connection is `low` and still gets
 * the poster. Capability decides, not screen size.
 * docs/DECISIONS.md, 2026-09-23.
 */
export function allowsHeavyScene(tier: Tier, reducedMotion: boolean): boolean {
  if (reducedMotion) return false;
  return tier === 'high' || tier === 'mid';
}
