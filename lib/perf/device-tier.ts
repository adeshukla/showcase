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

/** Width below which heavy scenes always serve their fallback, whatever the tier. */
export const HEAVY_SCENE_MIN_WIDTH = 1024;

export function computeTier(s: TierSignals): Tier {
  // Hard demotions first — these override hardware entirely.
  if (s.saveData === true) return 'low';
  if (s.effectiveType === '2g' || s.effectiveType === 'slow-2g') return 'low';

  const cores = s.cores ?? 8;
  const memory = s.memoryGb ?? 8;
  const width = s.viewportWidth ?? 1440;
  const coarse = s.coarsePointer ?? false;

  const isHigh = cores >= 8 && memory >= 8 && !coarse && width >= HEAVY_SCENE_MIN_WIDTH;
  if (isHigh) return 'high';

  const isMid = (cores >= 4 && memory >= 4) || (coarse && width >= 768);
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

/** Heavy scenes (canvas sequence, WebGL) are permitted only here. */
export function allowsHeavyScene(tier: Tier, viewportWidth: number, reducedMotion: boolean): boolean {
  if (reducedMotion) return false;
  if (viewportWidth < HEAVY_SCENE_MIN_WIDTH) return false;
  return tier === 'high' || tier === 'mid';
}
