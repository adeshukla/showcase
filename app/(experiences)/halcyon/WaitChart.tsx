import { cn } from '@/lib/utils/cn';

/**
 * WaitChart — where the nineteen minutes actually go.
 *
 * A Server Component. No JavaScript at all: the bars grow from a native
 * scroll-driven animation declared in `app/globals.css` (`.wait-bar`), and
 * without `animation-timeline` support, under reduced motion, or with the
 * bundle missing, they render at full length with every figure beside them.
 *
 * **Why this section exists.** The page's whole argument is one sentence —
 * "which single edge in that diagram is the reason your deploys take nineteen
 * minutes" — and the page then made that argument entirely in prose. A
 * proportion is not a thing anyone can picture from a number; it is a thing
 * you see when one bar is twice its neighbour. The queue bar being the longest
 * *and* the only one that is not work is the point, and it lands in about a
 * second.
 *
 * `scaleX` from a left origin rather than `width`, per CLAUDE.md §2.3, so the
 * growth is compositor work and nothing reflows. It is full bleed on purpose:
 * of thirteen pages the two that worked were the two whose imagery ran to both
 * edges of the screen, and a bar chart is imagery.
 */
export interface WaitChartProps {
  heading: string;
  body: string;
  total: string;
  bars: readonly {
    id: string;
    label: string;
    detail: string;
    seconds: number;
    blocking: boolean;
  }[];
  headingId: string;
}

function clock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}

export default function WaitChart({ heading, body, total, bars, headingId }: WaitChartProps) {
  const longest = Math.max(...bars.map((b) => b.seconds));

  return (
    <section aria-labelledby={headingId} className="py-[clamp(3rem,9vh,6rem)]">
      <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
        <h2 id={headingId} className="text-[length:var(--text-2xl)]">
          {heading}
        </h2>
        <p className="prose-measure mt-5 text-[var(--muted)]">{body}</p>
      </div>

      {/* Edge to edge. The bars are the picture on a page that has no
          photographs in it. */}
      <ol className="mt-12 grid gap-0 border-y border-[var(--rule)]">
        {bars.map((bar) => (
          <li
            key={bar.id}
            className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-t border-[var(--rule)] px-[var(--spacing-gutter)] py-[clamp(0.9rem,2.2vw,1.6rem)] first:border-t-0"
          >
            {/* The bar itself sits behind the row's text, so the label is
                always legible whatever the bar is doing. */}
            <span
              aria-hidden="true"
              className={cn(
                'wait-bar absolute inset-y-0 left-0 -z-10',
                // 22% put enough light behind the row that the muted detail text
                // measured 3.76:1 and axe failed the page. The tint is the
                // emphasis; the text colour below carries the rest.
                bar.blocking ? 'bg-[var(--accent)]/[0.14]' : 'bg-[var(--fg)]/[0.07]',
              )}
              style={{ ['--wait' as string]: (bar.seconds / longest).toFixed(4) }}
            />
            <span className="min-w-0">
              <span
                className={cn(
                  'block text-[length:var(--text-lg)]',
                  bar.blocking && 'text-[var(--accent)]',
                )}
              >
                {bar.label}
                {bar.blocking ? (
                  <span className="ml-3 align-middle font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--accent)] uppercase">
                    not work
                  </span>
                ) : null}
              </span>
              <span
                className={cn(
                  'mt-1 block text-[length:var(--text-sm)]',
                  // The blocking row is the argument; its detail should not be
                  // the same grey as the five rows that are ordinary work, and
                  // over a tinted bar that grey does not clear AA either.
                  bar.blocking ? 'text-[var(--fg)]' : 'text-[var(--muted)]',
                )}
              >
                {bar.detail}
              </span>
            </span>
            <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] tabular-nums">
              {clock(bar.seconds)}
            </span>
          </li>
        ))}
      </ol>

      <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-5">
        <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
          Median pipeline · {total} · measured over 30 days
        </p>
      </div>
    </section>
  );
}
