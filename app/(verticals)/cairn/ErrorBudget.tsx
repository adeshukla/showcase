/**
 * ErrorBudget — the sum, written out as a sum.
 *
 * A Server Component. No JavaScript, no chart library, no bars.
 *
 * **This is the page.** Every competitor writes "survey grade" and every
 * client nods, and the one thing that would settle it is a number with an
 * arithmetic behind it. So the section is the arithmetic, set as an actual
 * displayed equation at display size — the only equation on this site, and
 * the only place where the *typography of mathematics* is the right answer.
 * A bar chart of the four terms would be prettier and would quietly hide the
 * point, which is that they do not add.
 *
 * **The total is computed here, not typed.** A hand-written 27 that stopped
 * agreeing with the terms above it would be exactly the sort of unchecked
 * claim the section exists to argue against. `tests/cairn.spec.ts` asserts
 * the page's headline accuracy figure equals this sum.
 *
 * The share shown against each term is its share of the **variance** (the
 * square), not of the total, because that is what decides where a morning is
 * worth spending: at 8 mm against 22 mm, halving the smallest term moves the
 * combined figure by about a fifth of a millimetre.
 */

export interface Term {
  id: string;
  label: string;
  /** One standard deviation, in millimetres. */
  mm: number;
  note: string;
}

/** Quadrature sum, rounded to the millimetre. Exported so the page and the
 *  tests read the same figure from the same place. */
export function combined(terms: readonly Term[]): number {
  return Math.round(Math.sqrt(terms.reduce((sum, t) => sum + t.mm * t.mm, 0)));
}

export default function ErrorBudget({ terms }: { terms: readonly Term[] }) {
  const variance = terms.reduce((sum, t) => sum + t.mm * t.mm, 0);
  const total = combined(terms);

  return (
    <div className="mt-12">
      {/* The equation. */}
      <p className="flex flex-wrap items-start gap-x-3 gap-y-2 font-[family-name:var(--font-mono)] text-[length:var(--text-xl)] leading-none tabular-nums">
        <span aria-hidden="true" className="text-[var(--muted)]">
          √
        </span>
        <span
          aria-hidden="true"
          className="border-t-2 border-[var(--muted)] pt-2"
        >
          {terms.map((term, i) => (
            <span key={term.id}>
              {i > 0 ? <span className="text-[var(--muted)]"> + </span> : null}
              {term.mm}
              <sup className="text-[0.6em]">2</sup>
            </span>
          ))}
        </span>
        <span aria-hidden="true" className="pt-2 text-[var(--muted)]">
          =
        </span>
        <span
          aria-hidden="true"
          data-quadrature={total}
          className="pt-2 text-[var(--accent)]"
        >
          {total} mm
        </span>
        <span className="sr-only">
          The root of the sum of the squares of {terms.map((t) => `${t.mm}`).join(', ')} millimetres
          is {total} millimetres, at one standard deviation.
        </span>
      </p>
      <p className="mt-3 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
        Combined, one standard deviation
      </p>

      <ol className="mt-10 grid gap-0">
        {terms.map((term) => {
          const share = (term.mm * term.mm) / variance;
          return (
            <li
              key={term.id}
              className="grid items-baseline gap-x-6 gap-y-2 border-t border-[var(--rule)] py-5 sm:grid-cols-[minmax(0,13rem)_5rem_minmax(0,1fr)]"
            >
              <span className="text-[length:var(--text-lg)]">{term.label}</span>
              <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-base)] tabular-nums">
                {term.mm} mm
              </span>
              <span>
                <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.12em] text-[var(--accent)] uppercase tabular-nums">
                  {(share * 100).toFixed(0)}% of the variance
                </span>
                <span className="mt-1 block max-w-[52ch] text-[length:var(--text-sm)] text-[var(--muted)]">
                  {term.note}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
