'use client';

/**
 * PaperStack — five stocks, stacked the way they sit on the shelf.
 * Owner: React state for which sheet is under the pointer. CSS for the lift.
 * Reduced motion: the sheet still comes forward — that is a response to the
 *   reader, not an animation — but it does not slide.
 * No JS: the stack renders fanned out with every name, weight and note
 *   readable, and the list beneath repeats them. Nothing is hover-only.
 *
 * **A stack, not a grid.** The glaze shelf on /wheelhouse is a grid because
 * glaze tiles hang on a wall in rows; paper lives in a pile, and the thing a
 * printer does is pull one out far enough to see its edge. The overlap is the
 * section: it is how you compare two whites, which is otherwise impossible.
 *
 * Each sheet's *height* is set from its real weight in gsm, so the 640 board
 * is visibly thicker than the 300 — the one number that matters, drawn rather
 * than only written.
 */

import { useState } from 'react';

export interface Paper {
  id: string;
  name: string;
  gsm: number;
  colour: string;
  note: string;
}

const INK = '#17130f';
const WHITE = '#f6f2ea';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255) as [
    number,
    number,
    number,
  ];
  const channel = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * Ink or white on a stock, whichever actually reads better on it.
 *
 * Two earlier versions of this got it wrong in the same way: both guessed.
 * The first keyed off the *weight* — `gsm === 540` — which is not a colour,
 * so the terracotta 640 board got dark type at 78% alpha and measured
 * 4.41:1. The second used a luminance threshold, and terracotta sits in the
 * band where a threshold has to pick a side: at 0.22 it falls below any
 * sensible line and gets white, which is 3.48:1 — worse than the bug.
 *
 * There is no threshold that is right for every ground, because contrast is
 * a ratio between two colours and a threshold only looks at one of them. So
 * compute both ratios and take the larger. Mid-tone grounds are exactly
 * where this matters and exactly where a guess fails.
 */
function inkFor(hex: string): string {
  const bg = luminance(hex);
  const against = (fg: number) => (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
  return against(luminance(INK)) >= against(luminance(WHITE)) ? INK : WHITE;
}

export default function PaperStack({ items }: { items: readonly Paper[] }) {
  const [active, setActive] = useState<string | null>(null);
  const shown = items.find((item) => item.id === active) ?? items[0];
  const heaviest = Math.max(...items.map((item) => item.gsm));

  return (
    <div className="mt-12 grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
      <ul className="paper-stack grid gap-0" onPointerLeave={() => setActive(null)}>
        {items.map((paper) => (
          <li key={paper.id}>
            <button
              type="button"
              aria-pressed={paper.id === active}
              onPointerEnter={() => setActive(paper.id)}
              onFocus={() => setActive(paper.id)}
              onClick={() => setActive(paper.id)}
              data-on={paper.id === active ? '1' : '0'}
              className="sheet block w-full text-left"
            >
              <span
                className="sheet__edge flex items-end justify-between gap-4 rounded-[3px] border border-[var(--rule)] px-4 pb-2"
                style={{
                  backgroundColor: paper.colour,
                  // Real thickness, to scale: the 640 board against the 300.
                  paddingTop: `${(paper.gsm / heaviest) * 2.4 + 0.6}rem`,
                  color: inkFor(paper.colour),
                }}
              >
                <span className="text-[length:var(--text-sm)]">{paper.name}</span>
                <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tabular-nums">
                  {paper.gsm} gsm
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
          {shown?.gsm} gsm
        </p>
        <h3 className="mt-3 text-[length:var(--text-xl)]">{shown?.name}</h3>
        <p className="mt-3 max-w-[42ch] text-[length:var(--text-sm)] text-[var(--muted)]">
          {shown?.note}
        </p>
        <p className="mt-6 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)]">
          Point at a sheet to pull it out.
        </p>
      </div>

      <dl className="sr-only">
        {items.map((paper) => (
          <div key={paper.id}>
            <dt>
              {paper.name}, {paper.gsm} gsm
            </dt>
            <dd>{paper.note}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
