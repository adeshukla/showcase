/**
 * Minima — four instrument gauges, read vertically.
 *
 * A Server Component. The state is in the content file, not in the browser.
 *
 * **Vertical on purpose.** /cadence already draws a horizontal capacity bar,
 * and a second horizontal bar somewhere else on this site would be the same
 * section twice. These are instruments: a column that fills from the bottom
 * with a hard line drawn across it, which is how every gauge in a cockpit is
 * laid out and nothing like a progress bar.
 *
 * **One of the four reads the other way.** Wind, gust and rain are ceilings —
 * over the line and the show stops. Visibility is a floor: *under* the line
 * and it stops. A gauge set that drew all four the same way would be wrong
 * about the one that matters most on a bad night, so the floor gauge fills
 * from the top and says so.
 *
 * Colour is never the only channel (WCAG 1.4.1): every gauge carries the word
 * "Within" or "Over", and all of the type is the page's own foreground colour
 * so that nothing here depends on a hue being legible.
 */

export interface Minimum {
  id: string;
  label: string;
  limit: number;
  unit: string;
  reading: number;
  /** True where the limit is a floor — visibility, not wind. */
  floor?: boolean;
  note: string;
}

const H = 132;

export default function Minima({ items }: { items: readonly Minimum[] }) {
  return (
    <ul className="mt-12 grid gap-x-[clamp(1rem,3vw,2.5rem)] gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const axis = Math.max(item.limit, item.reading) * 1.35 || 1;
        const fill = Math.min(1, item.reading / axis);
        const mark = Math.min(1, item.limit / axis);
        const within = item.floor ? item.reading >= item.limit : item.reading <= item.limit;

        return (
          <li key={item.id}>
            <div className="flex items-end gap-4">
              {/* The gauge. A column, a fill, and one hard line. */}
              <div
                aria-hidden="true"
                className="relative w-11 shrink-0 rounded-[2px] border border-[var(--rule)] bg-[var(--bg-raised)]"
                style={{ height: `${H}px` }}
              >
                <span
                  className="absolute inset-x-0 bottom-0 rounded-b-[1px]"
                  style={{
                    height: `${fill * 100}%`,
                    background: within ? 'var(--accent)' : 'var(--fg)',
                    opacity: within ? 0.55 : 0.85,
                  }}
                />
                {/* The limit, drawn across the column and overhanging it, the
                    way a redline is painted on a dial. */}
                <span
                  className="absolute -inset-x-1.5 h-[2px] bg-[var(--fg)]"
                  style={{ bottom: `calc(${mark * 100}% - 1px)` }}
                />
                {/* A floor gauge is hatched *below* the line — that is the
                    region that stops the show, and it is the opposite region
                    to the other three. */}
                {item.floor ? (
                  <span
                    className="absolute inset-x-0 bottom-0"
                    style={{
                      height: `${mark * 100}%`,
                      backgroundImage:
                        'repeating-linear-gradient(45deg, var(--rule) 0 1px, transparent 1px 5px)',
                    }}
                  />
                ) : null}
              </div>

              <div>
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
                  {item.label}
                </p>
                <p className="mt-2 text-[length:var(--text-xl)] leading-none tabular-nums">
                  {item.reading}
                  <span className="text-[length:var(--text-sm)] text-[var(--muted)]"> {item.unit}</span>
                </p>
                <p className="mt-2 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] tabular-nums">
                  {within ? 'Within' : 'Over'} · {item.floor ? 'min' : 'max'} {item.limit} {item.unit}
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-[36ch] text-[length:var(--text-sm)] text-[var(--muted)]">
              {item.note}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
