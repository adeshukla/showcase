/**
 * One requestAnimationFrame loop for the whole page.
 * docs/04-animation-system.md §6.
 *
 * Scenes register a callback instead of calling rAF themselves, so there is one
 * loop, it stops when nothing is registered, and a callback whose element is
 * offscreen is skipped rather than merely being cheap. That skip is the single
 * biggest practical performance win in this project, and this file is why it is
 * guaranteed rather than remembered.
 *
 * GSAP has its own ticker; that is fine. This exists for canvas, WebGL and
 * marquee loops that are not GSAP tweens.
 */

export type RafCallback = (time: number, delta: number) => void;

export interface RegisterOptions {
  /** Higher runs first. Default 0. */
  priority?: number;
  /** When given, the callback is skipped while this element is out of view. */
  element?: Element | null;
  /** Margin for the visibility observer. Default '0px'. */
  rootMargin?: string;
  /** Invoke once, then unregister. Reduced motion forces this on. */
  once?: boolean;
}

interface Entry {
  id: string;
  cb: RafCallback;
  priority: number;
  visible: boolean;
  observer?: IntersectionObserver;
}

const entries = new Map<string, Entry>();
let ordered: Entry[] = [];
let frame: number | null = null;
let last = 0;

function reorder(): void {
  ordered = [...entries.values()].sort((a, b) => b.priority - a.priority);
}

function tick(time: number): void {
  const delta = last === 0 ? 16.7 : time - last;
  last = time;

  for (const entry of ordered) {
    if (entry.visible) entry.cb(time, delta);
  }

  frame = entries.size > 0 ? requestAnimationFrame(tick) : null;
  if (frame === null) last = 0;
}

function start(): void {
  if (frame !== null || typeof window === 'undefined') return;
  frame = requestAnimationFrame(tick);
}

function prefersReducedNow(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Register a per-frame callback. Returns its unregister function — always call
 * it in cleanup.
 */
export function register(id: string, cb: RafCallback, options: RegisterOptions = {}): () => void {
  if (typeof window === 'undefined') return () => {};

  const { priority = 0, element = null, rootMargin = '0px', once = false } = options;

  // Under reduced motion nothing loops: the callback runs once so the scene can
  // paint its final state, then unregisters itself.
  if (once || prefersReducedNow()) {
    const handle = requestAnimationFrame((t) => cb(t, 0));
    return () => cancelAnimationFrame(handle);
  }

  const entry: Entry = { id, cb, priority, visible: element === null };

  if (element !== null) {
    entry.observer = new IntersectionObserver(
      ([e]) => {
        entry.visible = e?.isIntersecting ?? false;
      },
      { rootMargin },
    );
    entry.observer.observe(element);
  }

  entries.set(id, entry);
  reorder();
  start();

  return () => {
    entry.observer?.disconnect();
    entries.delete(id);
    reorder();
    if (entries.size === 0 && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
      last = 0;
    }
  };
}

/** Test/diagnostic hook — how many callbacks are live right now. */
export function registeredCount(): number {
  return entries.size;
}

/** Test/diagnostic hook — is the loop running. */
export function isRunning(): boolean {
  return frame !== null;
}
