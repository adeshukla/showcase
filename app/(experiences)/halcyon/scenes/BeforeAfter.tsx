'use client';

/**
 * BeforeAfter
 * Owner: none — a native range input drives two transforms. No library.
 * Reduced motion: identical. Dragging is the user's own movement, not
 *   animation, and there is no easing on it.
 * Below 768px / no JS: the two panels stacked, both fully visible — which is
 *   also the server HTML.
 *
 * Transform-only split: the "after" layer is a window whose left edge is the
 * divider, moved with translateX(pos%), and its content is counter-moved by
 * translateX(-pos%) so the text stays put while the window slides over it. No
 * clip-path, no width animation.
 *
 * The control is a real <input type="range">: arrow keys, Home/End and page
 * keys work natively, and it has a visible focus state on the handle.
 */

import { useState } from 'react';
import { useMotionState } from '@/lib/motion/provider';

export interface BeforeAfterProps {
  beforeLabel: string;
  afterLabel: string;
  before: readonly string[];
  after: readonly string[];
}

const TABLET = 768;

function Before({ label, lines }: { label: string; lines: readonly string[] }) {
  return (
    <div className="h-full rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-[clamp(1.25rem,3vw,2rem)]">
      <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
        {label}
      </p>
      <pre className="mt-5 overflow-x-auto font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] leading-relaxed text-[var(--muted)]">
        {lines.join('\n')}
      </pre>
    </div>
  );
}

function After({ label, lines }: { label: string; lines: readonly string[] }) {
  return (
    <div className="h-full rounded-[var(--radius-card)] border border-[var(--accent)] bg-[var(--bg-raised)] p-[clamp(1.25rem,3vw,2rem)]">
      <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--accent)] uppercase">
        {label}
      </p>
      <ul className="mt-5 flex flex-col gap-3 text-[length:var(--text-sm)]">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}

export default function BeforeAfter({ beforeLabel, afterLabel, before, after }: BeforeAfterProps) {
  const [pos, setPos] = useState(50);
  const { ready } = useMotionState();
  const split = ready && window.innerWidth >= TABLET;

  if (!split) {
    return (
      <div className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] lg:grid-cols-2">
        <Before label={beforeLabel} lines={before} />
        <After label={afterLabel} lines={after} />
      </div>
    );
  }

  return (
    <div className="relative mt-12 grid overflow-hidden rounded-[var(--radius-card)]">
      <div className="[grid-area:1/1]">
        <Before label={beforeLabel} lines={before} />
      </div>

      {/* The window. Its left edge is the divider. */}
      <div
        className="pointer-events-none overflow-hidden border-l-2 border-[var(--accent)] [grid-area:1/1]"
        style={{ transform: `translateX(${pos}%)` }}
      >
        <div className="h-full" style={{ transform: `translateX(${-pos}%)` }}>
          <After label={afterLabel} lines={after} />
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`Compare: slide to reveal ${afterLabel}`}
        className="peer absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />

      {/* Handle: decorative, positioned by the same transform. It follows the
          input so the input's focus state can style it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none flex items-center [grid-area:1/1] peer-focus-visible:[&_.handle]:outline-2 peer-focus-visible:[&_.handle]:outline-offset-4 peer-focus-visible:[&_.handle]:outline-[var(--accent)]"
        style={{ transform: `translateX(${pos}%)` }}
      >
        <span className="handle -ml-5 flex size-10 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--bg)] font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] text-[var(--accent)]">
          ⇆
        </span>
      </div>

    </div>
  );
}
