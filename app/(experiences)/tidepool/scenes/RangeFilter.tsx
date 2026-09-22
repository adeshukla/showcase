'use client';

/**
 * RangeFilter
 * Owner: the Web Animations API (`element.animate`). No animation library.
 * Reduced motion: filtering is instant. Nothing slides, nothing fades.
 * Mobile / low tier: identical — one short animation per click, no scroll link.
 *
 * The brief asks for Motion `layout` animation here. This is the same effect —
 * FLIP: measure, change, invert, play — written against the browser's own
 * animation engine, because Motion in this route would sit on the critical path
 * of a page whose budget is already tight (docs/DECISIONS.md, 2026-09-22).
 * Transform and opacity only.
 *
 * Every product is in the server HTML. Without JavaScript the buttons do
 * nothing and the full range is shown, which is the complete content.
 */

import { useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotionPref } from '@/lib/motion/provider';

export interface Product {
  id: string;
  name: string;
  origin: string;
  roast: string;
  notes: string;
  price: string;
}

export interface RangeFilterProps {
  filters: readonly string[];
  products: readonly Product[];
}

const EASE = 'cubic-bezier(0.83, 0, 0.17, 1)'; // --ease-in-out-quint
const MOVE_MS = 450;
const FADE_MS = 180;

export default function RangeFilter({ filters, products }: RangeFilterProps) {
  const [filter, setFilter] = useState(filters[0] ?? 'All');
  const grid = useRef<HTMLUListElement>(null);
  const before = useRef<Map<string, DOMRect> | null>(null);
  const busy = useRef(false);
  const reduced = useReducedMotionPref();

  const visible = products.filter((p) => filter === 'All' || p.roast === filter);

  const cards = () =>
    new Map(
      [...(grid.current?.querySelectorAll<HTMLElement>('[data-product]') ?? [])].map((el) => [
        el.dataset.product ?? '',
        el,
      ]),
    );

  const choose = async (next: string) => {
    if (next === filter || busy.current) return;
    if (reduced) {
      setFilter(next);
      return;
    }

    busy.current = true;
    const current = cards();
    const leaving = [...current].filter(
      ([id]) => !products.some((p) => p.id === id && (next === 'All' || p.roast === next)),
    );

    // 1. Fade out what is leaving.
    await Promise.all(
      leaving.map(
        ([, el]) =>
          el.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.96)' }], {
            duration: FADE_MS,
            easing: 'ease-in',
            fill: 'forwards',
          }).finished,
      ),
    );

    // 2. First: record where everything that stays is now.
    before.current = new Map([...current].map(([id, el]) => [id, el.getBoundingClientRect()]));
    setFilter(next);
  };

  // 3. Last, invert, play — after React has committed the new grid.
  useLayoutEffect(() => {
    const first = before.current;
    if (!first) return;
    before.current = null;

    for (const [id, el] of cards()) {
      const was = first.get(id);
      if (was) {
        const now = el.getBoundingClientRect();
        const dx = was.left - now.left;
        const dy = was.top - now.top;
        if (dx || dy) {
          el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], {
            duration: MOVE_MS,
            easing: EASE,
          });
        }
      } else {
        el.animate(
          [
            { opacity: 0, transform: 'scale(0.96)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: MOVE_MS, easing: EASE, delay: 80, fill: 'backwards' },
        );
      }
    }
    busy.current = false;
  }, [filter]);

  return (
    <div className="mt-12">
      <div role="group" aria-label="Filter by roast" className="flex flex-wrap gap-3">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => void choose(f)}
            className="min-h-11 rounded-full border border-[var(--rule)] px-5 text-[length:var(--text-sm)] aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent)] aria-pressed:text-[var(--accent-fg)]"
          >
            {f}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {`Showing ${visible.length} of ${products.length} coffees`}
      </p>

      <ul ref={grid} className="mt-8 grid gap-[clamp(1rem,2vw,2rem)] sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((product) => (
          <li
            key={product.id}
            data-product={product.id}
            className="bag flex flex-col rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-[clamp(1.25rem,3vw,2rem)]"
          >
            <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--accent)] uppercase">
              {product.roast}
            </p>
            <h3 className="mt-4 text-[length:var(--text-lg)]">{product.name}</h3>
            <p className="text-[length:var(--text-xs)] text-[var(--muted)]">{product.origin}</p>
            <p className="mt-5 text-[length:var(--text-sm)]">{product.notes}</p>
            <p className="mt-auto pt-6 text-[length:var(--text-lg)] tabular-nums">{product.price}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
