'use client';

/**
 * StageDemo
 * Owner: GSAP via StickyStage. Nothing else animates here.
 * Reduced motion: no pin, and onProgress fires once with 0 — the readout shows
 *   0.000 and the bar sits empty, which is the correct final state for a demo
 *   whose only content is the progress itself.
 *
 * Note what this does with progress: it writes to the DOM through refs. No
 * setState, so no React render happens on any scroll frame. That is the pattern
 * every scrubbed scene follows.
 */

import { useCallback, useRef } from 'react';
import StickyStage from '@/components/primitives/StickyStage';

export default function StageDemo() {
  const readout = useRef<HTMLOutputElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  const onProgress = useCallback((progress: number) => {
    if (readout.current) readout.current.textContent = progress.toFixed(3);
    if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
  }, []);

  return (
    <StickyStage
      height={250}
      onProgress={onProgress}
      className="rounded-[var(--radius-card)] border border-[var(--rule)]"
    >
      <div className="flex min-h-[60svh] flex-col items-center justify-center gap-8 p-10">
        <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] text-[var(--muted)]">
          scroll progress
        </p>
        <output ref={readout} aria-live="off" className="text-[length:var(--text-3xl)] tabular-nums">
          0.000
        </output>
        <div className="h-[3px] w-full max-w-xl bg-[var(--rule)]">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-[var(--accent)]" />
        </div>
        <p className="prose-measure text-center text-[length:var(--text-sm)] text-[var(--muted)]">
          This number is written straight to the DOM from the scrub. React does not re-render while
          you scroll — that is the whole point of the callback.
        </p>
      </div>
    </StickyStage>
  );
}
