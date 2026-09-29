'use client';

/**
 * PaintBench — the fourth panel, and the one everybody actually spends their
 * afternoon on.
 *
 * The same drawing again, and by now the reader has been taught to read it
 * three different ways. Here it stops being a technical drawing and becomes
 * the thing they are going to own, which is why this section is last and why
 * the geometry is frozen: nothing is being decided any more except colour.
 *
 * Two controls, both native buttons. The two-tone toggle is a real
 * `aria-pressed` toggle rather than a checkbox styled as a switch, because
 * it turns one thing on and off and that is what a toggle button is for.
 */

import { useState } from 'react';
import FrameDrawing from './FrameDrawing';
import type { Geometry } from './frame';

export interface Finish {
  id: string;
  name: string;
  main: string;
  accent: string;
}

/** Frozen. This section is not about the numbers any more. */
const GEOMETRY: Geometry = {
  head: 72.5,
  seat: 73.5,
  reach: 390,
  stack: 572,
  chainstay: 414,
  drop: 72,
  headTube: 155,
  offset: 47,
  seatTube: 545,
  saddle: 745,
  wheel: 350,
};

export default function PaintBench({ finishes }: { finishes: readonly Finish[] }) {
  const [id, setId] = useState(finishes[0]?.id ?? '');
  const [twoTone, setTwoTone] = useState(true);
  const finish = finishes.find((f) => f.id === id) ?? finishes[0]!;

  return (
    <div data-bench="paint" className="mt-14 grid gap-[clamp(2rem,5vw,4rem)] lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-8">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--muted)] uppercase">
            Colour
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-3">
            {finishes.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => setId(f.id)}
                  aria-pressed={f.id === finish.id}
                  className="coldset-swatch group flex w-full items-center gap-3 text-left"
                >
                  <span
                    aria-hidden="true"
                    className="coldset-swatch__chip h-9 w-9 shrink-0 rounded-full border border-[var(--rule)]"
                    style={{
                      background: `linear-gradient(135deg, ${f.main} 0 58%, ${f.accent} 58% 100%)`,
                    }}
                  />
                  <span className="text-[length:var(--text-sm)]">{f.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setTwoTone((v) => !v)}
            aria-pressed={twoTone}
            className="coldset-chip"
          >
            Two-tone head tube
          </button>
          <p className="mt-3 max-w-[34ch] text-[length:var(--text-sm)] text-[var(--muted)]">
            A contrasting head tube is the oldest trick in frame painting and
            still the cheapest way to make a bike look like somebody chose it.
          </p>
        </div>
      </div>

      <FrameDrawing
        geometry={GEOMETRY}
        main={finish.main}
        accent={twoTone ? finish.accent : finish.main}
        className="w-full self-start"
        title={`The frame painted ${finish.name.toLowerCase()}${twoTone ? ', with a contrasting head tube' : ''}.`}
      />
    </div>
  );
}
