'use client';

/**
 * Control — one labelled slider, set out like a machinist's block.
 *
 * A **native `input[type=range]`**, deliberately. It arrives with keyboard
 * support, arrow-key stepping, page-up/down, a focus ring, touch handling,
 * screen-reader announcement of the value, and correct behaviour at 200%
 * zoom — none of which a div with a pointer listener has, and all of which
 * would have to be rebuilt badly to gain nothing but a custom thumb. The
 * colour comes from `accent-color`, which is one line of CSS.
 *
 * The value is echoed in a `<output>` beside the label rather than in a
 * tooltip on the thumb: a tooltip is invisible to a keyboard user and gone
 * the moment you let go, and the number is the point of this whole page.
 */

import { useId } from 'react';

export interface ControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Rendered after the number — mm, °, cm. */
  unit?: string;
  /** Short line under the slider explaining what moving it does. */
  hint?: string;
  onChange: (value: number) => void;
}

export default function Control({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  hint,
  onChange,
}: ControlProps) {
  const id = useId();

  return (
    <div className="coldset-control">
      <div className="flex items-baseline justify-between gap-4">
        <label
          htmlFor={id}
          className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--muted)] uppercase"
        >
          {label}
        </label>
        <output
          htmlFor={id}
          className="font-[family-name:var(--font-mono)] text-[length:var(--text-lg)] leading-none tabular-nums"
        >
          {value}
          <span className="text-[length:var(--text-sm)] text-[var(--accent)]">{unit}</span>
        </output>
      </div>

      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-3 w-full"
      />

      {/* The ends of the scale, so the slider says what its range *is*
          without anyone having to drag it to both ends to find out. */}
      <div className="mt-1 flex justify-between font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] tabular-nums">
        <span>
          {min}
          {unit}
        </span>
        <span>
          {max}
          {unit}
        </span>
      </div>

      {hint ? (
        <p className="mt-3 max-w-[40ch] text-[length:var(--text-sm)] text-[var(--muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
