'use client';

/**
 * GlazeWall — the shelf of test tiles.
 * Owner: React state for which tile is under the pointer. CSS for everything
 *   that moves. No rAF, no library, no scroll listener.
 * Reduced motion: the tile still lights — that is a response to the reader,
 *   not an animation — but it does not lift.
 * No JS: every tile renders with its name and cone, and the recipes are all
 *   in the list beneath. Nothing is only available on hover.
 *
 * **These are drawn, not photographed, and that is the honest choice.** A
 * glaze chip shot under one studio light lies about the colour more than a
 * flat swatch does — it tells you about the photographer's lamp. Two flat
 * fields and a speckle get closer to what a potter means by "celadon", cost
 * nothing to licence, and cannot go stale when the camera changes.
 *
 * The speckle is a repeating radial gradient at a prime-ish offset from the
 * tile size, so it does not tile visibly at any of the sizes this grid uses.
 */

import { useState } from 'react';

export interface Glaze {
  id: string;
  name: string;
  hex: string;
  speckle: string;
  cone: string;
  note: string;
}

export default function GlazeWall({ items }: { items: readonly Glaze[] }) {
  const [active, setActive] = useState<string | null>(null);
  const shown = items.find((item) => item.id === active) ?? items[0];

  return (
    <div className="mt-12 grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
      <ul
        className="glaze-wall grid grid-cols-3 gap-[clamp(0.5rem,1.4vw,1rem)]"
        onPointerLeave={() => setActive(null)}
      >
        {items.map((glaze) => (
          <li key={glaze.id}>
            <button
              type="button"
              aria-pressed={glaze.id === active}
              onPointerEnter={() => setActive(glaze.id)}
              onFocus={() => setActive(glaze.id)}
              onClick={() => setActive(glaze.id)}
              className="glaze block w-full text-left"
              data-on={glaze.id === active ? '1' : '0'}
            >
              <span
                aria-hidden="true"
                className="glaze__chip block aspect-square w-full rounded-[var(--radius-card)] border border-[var(--rule)]"
                style={{
                  backgroundColor: glaze.hex,
                  backgroundImage: `radial-gradient(circle at 34% 28%, rgb(255 255 255 / 0.16) 0%, transparent 46%), repeating-radial-gradient(circle at 17px 23px, ${glaze.speckle} 0 0.7px, transparent 0.7px 13px)`,
                }}
              />
              <span className="mt-2 block text-[length:var(--text-sm)]">{glaze.name}</span>
              <span className="block font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)]">
                {glaze.cone}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {/* The recipe for whichever tile is under the pointer. It starts on the
          first one rather than empty, so the panel is never a hole. */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
          {shown?.cone}
        </p>
        <h3 className="mt-3 text-[length:var(--text-xl)]">{shown?.name}</h3>
        <p className="mt-3 max-w-[42ch] text-[length:var(--text-sm)] text-[var(--muted)]">
          {shown?.note}
        </p>
        <p className="mt-6 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)]">
          Point at a tile.
        </p>
      </div>

      {/* Every recipe, for anyone not using a pointer. */}
      <dl className="sr-only">
        {items.map((glaze) => (
          <div key={glaze.id}>
            <dt>
              {glaze.name}, {glaze.cone}
            </dt>
            <dd>{glaze.note}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
