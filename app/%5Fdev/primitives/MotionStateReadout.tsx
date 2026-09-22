'use client';

import { useMotionState } from '@/lib/motion/provider';

/** What the provider currently sees. If this says `reduce`, every primitive on
 *  the page below must be static. */
export default function MotionStateReadout() {
  const { reducedMotion, tier, ready } = useMotionState();

  return (
    <dl
      // Tests gate on this: styles read before hydration come back empty.
      data-motion-ready={ready || undefined}
      className="mt-8 flex flex-wrap gap-x-10 gap-y-3 rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-5 font-[family-name:var(--font-mono)] text-[length:var(--text-xs)]">
      <div>
        <dt className="text-[var(--muted)]">prefers-reduced-motion</dt>
        <dd className="text-[var(--accent)]">{reducedMotion ? 'reduce' : 'no-preference'}</dd>
      </div>
      <div>
        <dt className="text-[var(--muted)]">device tier</dt>
        <dd className="text-[var(--accent)]">{tier}</dd>
      </div>
      <div>
        <dt className="text-[var(--muted)]">provider</dt>
        <dd className="text-[var(--accent)]">{ready ? 'ready' : 'server default'}</dd>
      </div>
    </dl>
  );
}
