'use client';

/**
 * BeforeAfter
 * Owner: none — two real buttons and a cross-fade. No library.
 * Reduced motion: the transition is removed; the panels swap instantly.
 * No JS: both panels render stacked and fully visible, which is the server HTML.
 *
 * **It was a drag-wipe, and a drag-wipe cannot compare two blocks of text.**
 * The window was translated to the divider and its content counter-translated
 * back, which is the standard trick and is right for two photographs: every
 * pixel of the revealed strip has image in it. Text is left-aligned, so
 * revealing the strip from the divider rightwards revealed the *empty right
 * half* of the second panel — the comparison rendered as a CI log next to a
 * blank box, which is what shipped. `/keystone` uses the drag-wipe on
 * photographs, where it works.
 *
 * A toggle instead: two buttons, one panel, cross-faded. It reads at a glance,
 * it is legible at any width, both panels are always in the DOM for a screen
 * reader, and it is a different interaction from the one Keystone owns.
 * docs/DECISIONS.md, 2026-09-25.
 */

import { useState } from 'react';
import { useMotionState } from '@/lib/motion/provider';
import { useReducedMotionPref } from '@/lib/motion/provider';

export interface BeforeAfterProps {
  beforeLabel: string;
  afterLabel: string;
  before: readonly string[];
  after: readonly string[];
}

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
  const [showing, setShowing] = useState<'before' | 'after'>('before');
  const { ready } = useMotionState();
  const reduced = useReducedMotionPref();

  // Server and first paint: both panels, side by side, no control. That is the
  // no-JS experience and it is complete.
  if (!ready) {
    return (
      <div className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] lg:grid-cols-2">
        <Before label={beforeLabel} lines={before} />
        <After label={afterLabel} lines={after} />
      </div>
    );
  }

  const isAfter = showing === 'after';

  return (
    <div className="mt-12">
      <div
        role="group"
        aria-label="Compare the CI log with Halcyon's summary"
        className="inline-flex rounded-full border border-[var(--rule)] p-1"
      >
        {(
          [
            ['before', beforeLabel],
            ['after', afterLabel],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={showing === key}
            onClick={() => setShowing(key)}
            className={`rounded-full px-4 py-2 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] uppercase transition-colors ${
              showing === key
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'text-[var(--muted)] hover:text-[var(--fg)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Both panels stay in the flow so the box never changes height as you
          switch, and both stay in the accessibility tree. Only opacity moves. */}
      <div className="relative mt-6 grid">
        <div
          className={`[grid-area:1/1] ${reduced ? '' : 'transition-opacity duration-300'}`}
          style={{ opacity: isAfter ? 0 : 1 }}
          aria-hidden={isAfter}
          inert={isAfter}
        >
          <Before label={beforeLabel} lines={before} />
        </div>
        <div
          className={`[grid-area:1/1] ${reduced ? '' : 'transition-opacity duration-300'}`}
          style={{ opacity: isAfter ? 1 : 0 }}
          aria-hidden={!isAfter}
          inert={!isAfter}
        >
          <After label={afterLabel} lines={after} />
        </div>
      </div>
    </div>
  );
}
