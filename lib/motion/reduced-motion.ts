export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Imperative read, for code outside React. */
export const prefersReduced = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches;

/**
 * Subscribe to changes. Returns an unsubscribe function.
 * The provider is the only thing that should call this; components use
 * `useReducedMotionPref()`.
 */
export function onReducedMotionChange(fn: (reduced: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  const handler = (e: MediaQueryListEvent) => fn(e.matches);
  mql.addEventListener('change', handler);
  return () => mql.removeEventListener('change', handler);
}
