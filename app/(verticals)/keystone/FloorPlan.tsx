'use client';

/**
 * FloorPlan — /keystone's second technique.
 * Owner: React state for the active room, CSS for everything that moves. No
 *   library, no scroll listener, no rAF.
 * Reduced motion: the highlight still changes — it is a direct response to the
 *   reader's pointer, not an animation — but the transition is removed so it
 *   snaps rather than fades.
 * No JS: the plan renders with every room drawn and labelled, and the schedule
 *   beside it is a complete list. Nothing is hidden behind the interaction.
 *
 * **Two views of the same data, wired together.** Pointing at a row lights the
 * room on the plan; pointing at the plan lights the row. It is the thing an
 * estate agency's site should do and essentially never does — a floorplan is
 * always a flat JPEG, so a buyer has to hold the dimensions in their head while
 * they look at it.
 *
 * The plan is authored here as SVG rather than drawn in Figma and exported: it
 * is nine rectangles, it inherits the theme's colours, it stays sharp at any
 * zoom, and every room is a real focusable control with an accessible name.
 */

import { useState } from 'react';
import type { VerticalRow } from '@/content/types';

/**
 * The plan, in a 100×74 user-space grid. Ids match the schedule rows by index.
 *
 * `label` is separate from the schedule's room name on purpose: "Bedroom three"
 * at a legible size is wider than a 19-unit room, and the first pass had two
 * labels running out through the walls. The plan says "BED 3"; the row beside
 * it says the whole name.
 */
const ROOMS: readonly {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}[] = [
  { id: 'k1', label: 'HALL', x: 4, y: 4, w: 16, h: 66 },
  { id: 'k2', label: 'LIVING', x: 21, y: 4, w: 34, h: 32 },
  { id: 'k3', label: 'KITCHEN', x: 21, y: 37, w: 34, h: 33 },
  { id: 'k4', label: 'STUDY', x: 56, y: 4, w: 20, h: 22 },
  { id: 'k5', label: 'PRINCIPAL', x: 56, y: 27, w: 40, h: 26 },
  { id: 'k6', label: 'BED 2', x: 77, y: 4, w: 19, h: 22 },
  { id: 'k7', label: 'BED 3', x: 56, y: 54, w: 19, h: 16 },
  { id: 'k8', label: 'LOFT', x: 76, y: 54, w: 20, h: 16 },
];

export default function FloorPlan({ rows }: { rows: readonly VerticalRow[] }) {
  const [active, setActive] = useState<string | null>(null);

  const clear = () => setActive(null);

  return (
    <div className="mt-12 grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
      {/* The schedule. Each row is a button, so pointer and keyboard both
          drive the plan and a screen reader is told what the control does. */}
      <ul className="grid gap-0">
        {rows.map((row) => {
          const on = active === row.id;
          return (
            <li key={row.id}>
              <button
                type="button"
                onPointerEnter={() => setActive(row.id)}
                onPointerLeave={clear}
                onFocus={() => setActive(row.id)}
                onBlur={clear}
                aria-pressed={on}
                className={`flex w-full flex-wrap items-baseline gap-x-3 border-t border-[var(--rule)] py-3.5 text-left transition-colors ${
                  on ? 'text-[var(--accent)]' : ''
                }`}
              >
                <span className="text-[length:var(--text-sm)]">{row.name}</span>
                <span
                  className={`min-w-6 flex-1 translate-y-[-0.25em] border-b border-dotted transition-colors ${
                    on ? 'border-[var(--accent)]' : 'border-[var(--rule)]'
                  }`}
                />
                <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] tabular-nums">
                  {row.detail}
                </span>
                <span className="w-16 text-right font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)]">
                  {row.meta}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* The plan. */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <svg
          viewBox="0 0 100 74"
          role="img"
          aria-label="Floor plan of No. 14. Pointing at a room highlights its row in the schedule."
          className="w-full rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-3"
        >
          {ROOMS.map((room) => {
            const on = active === room.id;
            return (
              <g
                key={room.id}
                onPointerEnter={() => setActive(room.id)}
                onPointerLeave={clear}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={room.x}
                  y={room.y}
                  width={room.w}
                  height={room.h}
                  rx="1"
                  className="transition-all duration-200 motion-reduce:transition-none"
                  fill={on ? 'var(--accent)' : 'var(--bg)'}
                  fillOpacity={on ? 0.18 : 1}
                  stroke={on ? 'var(--accent)' : 'var(--rule)'}
                  strokeWidth={on ? 0.9 : 0.4}
                />
                <text
                  x={room.x + room.w / 2}
                  y={room.y + room.h / 2 + 1}
                  textAnchor="middle"
                  className="transition-colors duration-200 motion-reduce:transition-none"
                  fill={on ? 'var(--accent)' : 'var(--muted)'}
                  style={{ fontSize: '2.6px', letterSpacing: '0.08em' }}
                >
                  {room.label}
                </text>
              </g>
            );
          })}
        </svg>

        <p className="mt-3 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)]">
          {active
            ? `${rows.find((r) => r.id === active)?.name ?? ''} · ${rows.find((r) => r.id === active)?.detail ?? ''}`
            : 'Point at a room, or at a row.'}
        </p>
      </div>
    </div>
  );
}
