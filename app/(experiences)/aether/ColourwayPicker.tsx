/**
 * ColourwayPicker
 * Owner: CSS only. Native radio inputs, and `:has(:checked)` selects which
 *   swatch is visible — a Server Component with **zero JavaScript**.
 * Reduced motion: the cross-fade transition is off; the swap is instant.
 * No JS: fully working, because nothing here needs it.
 *
 * It was a client component with React state until Phase 4, and on the mobile
 * profile its share of the route's JavaScript put /aether 30 ms over the LCP
 * budget. A radio group that switches a visible layer is exactly what CSS can
 * do on its own. docs/DECISIONS.md, 2026-09-22.
 *
 * Keyboard: a real radio group — arrow keys move between colourways, and each
 * option is announced by its own label.
 */

export interface Colourway {
  id: string;
  name: string;
  hint: string;
}

/** Per colourway: upper, sole, accent. Presentational — the words are in `hint`. */
const PALETTES: Record<string, readonly [string, string, string]> = {
  void: ['oklch(0.22 0.01 250)', 'oklch(0.16 0.01 250)', 'oklch(0.78 0.18 150)'],
  signal: ['oklch(0.92 0.01 90)', 'oklch(0.97 0.004 90)', 'oklch(0.8 0.2 145)'],
  ash: ['oklch(0.62 0.01 70)', 'oklch(0.72 0.06 70)', 'oklch(0.9 0.03 90)'],
};

const UPPER =
  'M330 560 C318 480 352 402 424 372 L520 352 C562 346 602 362 640 382 C700 412 762 402 822 390 C952 368 1082 420 1182 470 C1252 505 1277 540 1262 566 Z';
const SOLE = 'M308 560 L1272 560 C1288 586 1272 612 1230 616 L360 616 C320 613 298 590 308 560 Z';

export default function ColourwayPicker({ options }: { options: readonly Colourway[] }) {
  return (
    <div className="colourways mt-12 grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-[1.4fr_1fr] lg:items-center">
      <div
        aria-hidden="true"
        className="relative aspect-[16/9] overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)]"
      >
        {options.map((option, index) => {
          const [upper, sole, accent] = PALETTES[option.id] ?? PALETTES.void!;
          return (
            <svg
              key={option.id}
              viewBox="0 0 1600 900"
              data-swatch={option.id}
              className={`colourway absolute inset-0 h-full w-full ${index === 0 ? 'is-default' : ''}`}
            >
              <path d={UPPER} fill={upper} />
              <path d={SOLE} fill={sole} />
              <path d="M360 588 L1222 588" stroke={accent} strokeWidth="8" strokeLinecap="round" />
            </svg>
          );
        })}
      </div>

      <fieldset>
        <legend className="sr-only">Choose a colourway</legend>
        <div className="flex flex-col gap-3">
          {options.map((option, index) => (
            <label
              key={option.id}
              className="flex cursor-pointer items-start gap-4 rounded-[var(--radius-card)] border border-[var(--rule)] p-5 has-checked:border-[var(--accent)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--accent)]"
            >
              <input
                type="radio"
                name="colourway"
                value={option.id}
                defaultChecked={index === 0}
                className="mt-1.5 accent-[var(--accent)]"
              />
              <span>
                <span className="block text-[length:var(--text-lg)]">{option.name}</span>
                <span className="mt-1 block text-[length:var(--text-sm)] text-[var(--muted)]">
                  {option.hint}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
