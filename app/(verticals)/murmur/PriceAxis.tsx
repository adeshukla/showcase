/**
 * PriceAxis — five shows as five points on one axis.
 *
 * A Server Component.
 *
 * **Not a table.** /quoin already prices a job in a table, and a table is the
 * right shape there because the argument is a *curve* down a column. Here the
 * argument is a single gap: re-flying a show you have already designed costs a
 * third of designing it, and the four-night tour is cheaper per night than any
 * single night. On one axis that is visible in a second; in a table it is five
 * numbers a reader has to subtract for themselves.
 *
 * The axis is linear and starts at zero, because a price axis that starts
 * anywhere else is an argument dressed as a drawing.
 */

export interface Show {
  id: string;
  name: string;
  meta: string;
  detail: string;
  price?: string;
}

/** "£148,000" → 148000. Our own content, and `tests/murmur.spec.ts` asserts
 *  that every row still parses — a price that silently became NaN would draw
 *  every dot on top of the axis origin and look deliberate. */
function amount(price: string | undefined): number {
  return Number((price ?? '').replace(/[^0-9.]/g, ''));
}

export default function PriceAxis({ items }: { items: readonly Show[] }) {
  const values = items.map((item) => amount(item.price));
  const top = Math.max(...values);
  /** Round the axis up to the next £25k so the ticks are numbers, not results. */
  const ceiling = Math.ceil(top / 25000) * 25000;
  const ticks = Array.from({ length: ceiling / 25000 + 1 }, (_, i) => i * 25000);

  return (
    <div className="mt-12">
      <ol className="grid gap-0">
        {items.map((item, i) => {
          const value = values[i]!;
          const at = (value / ceiling) * 100;
          return (
            <li
              key={item.id}
              className="grid items-center gap-x-5 gap-y-2 border-t border-[var(--rule)] py-5 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]"
            >
              <div>
                <p className="text-[length:var(--text-base)]">{item.name}</p>
                <p className="mt-1 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.1em] text-[var(--muted)] uppercase">
                  {item.meta} aircraft · {item.detail}
                </p>
              </div>

              <div className="relative h-8">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[var(--rule)]"
                />
                {/* The run to the dot, so the eye reads a length and not just
                    a position. */}
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-0 h-px -translate-y-1/2 bg-[var(--accent)]"
                  style={{ width: `${at}%` }}
                />
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)]"
                  style={{ left: `${at}%` }}
                />
                <span
                  className="absolute top-1/2 -translate-y-1/2 pl-3 font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] whitespace-nowrap tabular-nums"
                  style={at > 72 ? { right: `${100 - at}%`, paddingRight: '1.25rem', paddingLeft: 0 } : { left: `${at}%` }}
                >
                  {item.price}
                </span>
              </div>
            </li>
          );
        })}
      </ol>

      {/* The axis itself, once, at the foot — where a chart puts it. */}
      <div className="grid gap-x-5 border-t border-[var(--fg)] pt-2 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <span className="hidden sm:block" />
        <div className="relative h-5">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute top-0 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] tabular-nums"
              style={{
                left: `${(tick / ceiling) * 100}%`,
                transform: tick === ceiling ? 'translateX(-100%)' : tick === 0 ? 'none' : 'translateX(-50%)',
              }}
            >
              {tick === 0 ? '£0' : `${tick / 1000}k`}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
