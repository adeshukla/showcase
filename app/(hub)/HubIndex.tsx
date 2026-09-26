'use client';

/**
 * HubIndex — the hub is an index, so it behaves like one.
 * Owner: one rAF entry through the governor, writing one transform and one
 *   opacity. React re-renders only when the hovered row changes.
 * Coarse pointer / reduced motion / low tier / no JS: no floating preview.
 *   Every row carries its own thumbnail inline instead, so a phone gets the
 *   pictures rather than a list of names.
 *
 * **Why a list and not two grids of cards.** The hub had a grid of five and a
 * grid of seven, both the same card, which is two thirds of the repetition on
 * a page whose entire job is to show range. A list of twelve set large, where
 * pointing at a line brings up that page's own work, is the form an index
 * takes when the index is the product — and it is a shape that appears nowhere
 * else on the site.
 *
 * The previews are **screenshots of each page's signature**, not of its hero.
 * Twelve pictures of twelve headings would tell a visitor nothing; a picture
 * of the roast, the clock, the cash-flow curve and the poster wall is the
 * argument the hub is trying to make. `scripts/hub-previews.mjs` regenerates
 * them. docs/DECISIONS.md, 2026-09-27.
 */

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';

export interface HubEntry {
  slug: string;
  name: string;
  kind: string;
  technique: string;
  preview: string;
  alt: string;
}

export default function HubIndex({ entries }: { entries: readonly HubEntry[] }) {
  const list = useRef<HTMLUListElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const at = useRef({ x: 0, y: 0 });
  const [active, setActive] = useState<number | null>(null);
  const [fine, setFine] = useState(false);

  const { reducedMotion, tier, ready } = useMotionState();
  const floats = ready && fine && !reducedMotion && tier !== 'low';

  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFine(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!floats) return;
    const el = list.current;
    if (!el) return;

    const move = (event: PointerEvent) => {
      pointer.current.x = event.clientX;
      pointer.current.y = event.clientY;
    };
    el.addEventListener('pointermove', move, { passive: true });

    return register('hub:index-preview', (_time, delta) => {
      const node = card.current;
      if (!node) return;
      const step = Math.min(1, (delta / 1000) * 11);
      const dx = pointer.current.x - at.current.x;
      at.current.x += dx * step;
      at.current.y += (pointer.current.y - at.current.y) * step;
      // The lag itself becomes the tilt: the card leans into the direction it
      // is being dragged, which is the whole reason it reads as an object
      // rather than as an image being teleported around.
      const lean = Math.max(-9, Math.min(9, dx * 0.16));
      node.style.transform = `translate3d(${at.current.x.toFixed(1)}px, ${at.current.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${lean.toFixed(2)}deg)`;
    });
  }, [floats]);

  const enter = useCallback((index: number) => setActive(index), []);
  const leave = useCallback(() => setActive(null), []);

  return (
    <div className="hub-index" data-lit={active === null ? '0' : '1'}>
      <ul ref={list} onPointerLeave={leave} className="grid gap-0">
        {entries.map((entry, i) => (
          <li key={entry.slug} className="hub-index__row" data-on={active === i ? '1' : '0'}>
            <Link
              prefetch={false}
              href={`/${entry.slug}`}
              onPointerEnter={() => enter(i)}
              onFocus={() => enter(i)}
              onBlur={leave}
              className="grid items-baseline gap-x-[clamp(1rem,3vw,3rem)] gap-y-3 border-t border-[var(--rule)] py-[clamp(1.25rem,3vw,2.25rem)] lg:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,18rem)]"
            >
              <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)] tabular-nums">
                {String(i + 1).padStart(2, '0')}
              </span>

              <span className="hub-index__name block text-[length:var(--text-2xl)] leading-[1.02]">
                {entry.name}
              </span>

              <span className="block">
                <span className="block font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
                  {entry.kind}
                </span>
                <span className="mt-1 block text-[length:var(--text-sm)] text-[var(--muted)]">
                  {entry.technique}
                </span>
              </span>

              {/* The picture, for anyone without a hovering pointer. */}
              <span className="hub-index__inline col-span-full mt-2 block overflow-hidden rounded-[var(--radius-card)]">
                <Image
                  src={entry.preview}
                  alt={entry.alt}
                  width={900}
                  height={506}
                  sizes="100vw"
                  className="w-full"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {floats ? (
        <div
          ref={card}
          aria-hidden="true"
          className="hub-index__float pointer-events-none fixed top-0 left-0 z-30 w-[clamp(18rem,26vw,26rem)] overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)]"
          data-shown={active === null ? '0' : '1'}
        >
          {entries.map((entry, i) => (
            <Image
              key={entry.slug}
              src={entry.preview}
              alt=""
              width={900}
              height={506}
              sizes="26vw"
              className={`block w-full ${i === 0 ? '' : 'absolute inset-0'}`}
              style={{ opacity: active === i ? 1 : 0, transition: 'opacity 220ms linear' }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
