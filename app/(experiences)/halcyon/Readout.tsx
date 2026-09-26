'use client';

/**
 * Readout — /halcyon's one slow paragraph, as terminal output.
 * Owner: one rAF entry through the governor, writing one clip per line.
 * Reduced motion / low tier / no JS: every line is printed and the cursor
 *   does not blink. The paragraph is ordinary text either way.
 *
 * Not a fade and not a wipe-up: lines *print*, left to right, with a block
 * cursor sitting at the edge of the last one. It is the only device of its
 * kind on the site and it belongs to the only page about a command-line tool.
 *
 * The lines are authored rather than measured. A terminal breaks where the
 * author decided, not where the container happens to end, and hard-wrapping
 * four short lines is also the only way the cursor can sit in a sensible
 * place.
 */

import { useEffect, useRef } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';

export default function Readout({ lines, command }: { lines: readonly string[]; command: string }) {
  const root = useRef<HTMLDivElement>(null);
  const { reducedMotion, tier, ready } = useMotionState();
  const animated = ready && !reducedMotion && tier !== 'low';

  useEffect(() => {
    if (!animated) return;
    const el = root.current;
    if (!el) return;
    const spans = [...el.querySelectorAll<HTMLElement>('[data-line]')];
    const cursor = el.querySelector<HTMLElement>('[data-cursor]');
    if (spans.length === 0) return;
    const last: number[] = new Array(spans.length).fill(-1);

    return register(
      'halcyon:readout',
      () => {
        const box = el.getBoundingClientRect();
        const start = window.innerHeight * 0.86;
        const end = window.innerHeight * 0.34;
        const travel = Math.max(1, start - end + box.height);
        const p = Math.max(0, Math.min(1, (start - box.top) / travel));

        let done = true;
        for (let i = 0; i < spans.length; i += 1) {
          const slice = 1 / spans.length;
          const local = Math.max(0, Math.min(1, (p - i * slice) / slice));
          if (local < 1) done = false;
          if (Math.abs(local - last[i]!) < 0.005) continue;
          last[i] = local;
          spans[i]!.style.clipPath = `inset(0 ${((1 - local) * 100).toFixed(1)}% 0 0)`;
        }
        // The cursor only blinks once the output has finished printing, the
        // way a prompt does.
        if (cursor) cursor.dataset.idle = done ? '1' : '0';
      },
      { element: el, rootMargin: '15% 0px' },
    );
  }, [animated]);

  return (
    <div
      ref={root}
      className="readout mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)]"
    >
      <div className="max-w-[64ch] rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-[clamp(1.25rem,3vw,2.25rem)] font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] leading-[1.75]">
        <p className="text-[var(--muted)]">
          <span className="text-[var(--accent)]">$</span> {command}
        </p>
        <div className="mt-4">
          {lines.map((line) => (
            <span key={line} data-line className="readout__line block">
              {line}
            </span>
          ))}
          <span
            data-cursor
            data-idle="0"
            aria-hidden="true"
            className="readout__cursor mt-1 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-[var(--accent)]"
          />
        </div>
      </div>
    </div>
  );
}
