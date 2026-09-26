'use client';

/**
 * CashFlow — the scroll is a quarter of trading.
 * Owner: StickyStage's GSAP scrub. One callback writes the readouts, the clip
 *   and nine chip states; React never re-renders while it runs.
 * Reduced motion / low tier / no JS: no pin. The whole curve is drawn, the
 *   shortfall is marked on it, and the nine invoices are an ordinary table
 *   with their dates and outcomes.
 *
 * **What only motion can say here.** Ledgerly's actual pitch is one sentence:
 * *it tells you which week you run short, before you get there*. Every
 * invoicing tool shows you a chart of what already happened. A forecast is a
 * different thing, and the difference is temporal — so the way to argue it is
 * to put the reader inside the ninety days and let them watch the balance fall
 * towards nothing while one client sits on four thousand pounds.
 *
 * The curve is **derived from the invoice list**, not authored beside it. A
 * chart that can disagree with the table under it is worse than no chart, and
 * this way the shortfall day is computed rather than claimed — move a payment
 * date in `content/` and the trough moves with it. docs/DECISIONS.md.
 */

import { useCallback, useMemo, useRef } from 'react';
import StickyStage from '@/components/primitives/StickyStage';
import { useMotionState } from '@/lib/motion/provider';

export interface Invoice {
  id: string;
  client: string;
  amount: number;
  sent: number;
  due: number;
  paid: number | null;
}

export interface CashFlowProps {
  opening: number;
  perDay: number;
  days: number;
  invoices: readonly Invoice[];
}

const W = 1000;
const H = 320;
const PAD = 22;

const money = (n: number) =>
  `${n < 0 ? '−' : ''}£${Math.abs(Math.round(n)).toLocaleString('en-GB')}`;

/** Sent, then overdue if it passed its date unpaid, then paid. */
function stateOf(invoice: Invoice, day: number): 'waiting' | 'sent' | 'overdue' | 'paid' {
  if (day < invoice.sent) return 'waiting';
  if (invoice.paid !== null && day >= invoice.paid) return 'paid';
  if (day > invoice.due) return 'overdue';
  return 'sent';
}

const LABEL = { waiting: 'Not yet sent', sent: 'Sent', overdue: 'Overdue', paid: 'Paid' } as const;

export default function CashFlow({ opening, perDay, days, invoices }: CashFlowProps) {
  const dayOut = useRef<HTMLSpanElement>(null);
  const balanceOut = useRef<HTMLSpanElement>(null);
  const alert = useRef<HTMLParagraphElement>(null);
  const clip = useRef<SVGRectElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const chips = useRef<(HTMLElement | null)[]>([]);
  const lastDay = useRef(-1);

  const { reducedMotion, tier, ready } = useMotionState();
  const pinned = ready && !reducedMotion && tier !== 'low';

  const { series, low, high, path, area, zeroY, shortfall, worst } = useMemo(() => {
    const paidBy = (d: number) =>
      invoices.reduce((sum, i) => (i.paid !== null && i.paid <= d ? sum + i.amount : sum), 0);
    const values = Array.from({ length: days + 1 }, (_, d) => opening - perDay * d + paidBy(d));
    const lo = Math.min(...values, 0);
    const hi = Math.max(...values);
    const y = (v: number) => H - PAD - ((v - lo) / Math.max(1, hi - lo)) * (H - PAD * 2);
    const d = values
      .map((v, i) => `${i === 0 ? 'M' : 'L'}${((i / days) * W).toFixed(1)} ${y(v).toFixed(1)}`)
      .join(' ');
    const first = values.findIndex((v) => v < 0);
    const trough = values.indexOf(Math.min(...values));
    return {
      series: values,
      low: lo,
      high: hi,
      path: d,
      area: `${d} L${W} ${H} L0 ${H} Z`,
      zeroY: y(0),
      shortfall: first,
      worst: trough,
    };
  }, [opening, perDay, days, invoices]);

  /** The invoice that ends the shortfall — the one everybody is waiting on. */
  const blocker = useMemo(() => {
    if (shortfall < 0) return undefined;
    return invoices
      .filter((i) => i.paid !== null && i.paid > shortfall)
      .sort((a, b) => (a.paid ?? 0) - (b.paid ?? 0))[0];
  }, [invoices, shortfall]);

  const onProgress = useCallback(
    (p: number) => {
      const day = Math.round(p * days);
      const value = series[day] ?? 0;

      if (dayOut.current) dayOut.current.textContent = String(day);
      if (balanceOut.current) {
        balanceOut.current.textContent = money(value);
        balanceOut.current.dataset.short = value < 0 ? '1' : '0';
      }
      // The warning is a *forecast* until the day arrives, and a fact after.
      // Showing it only once the balance has already gone negative would be
      // the thing every other invoicing tool does, which is the thing this
      // page exists to argue against.
      if (alert.current) alert.current.dataset.now = value < 0 ? '1' : '0';
      if (clip.current) clip.current.setAttribute('width', (p * W).toFixed(1));
      if (dot.current) {
        dot.current.setAttribute('cx', ((day / days) * W).toFixed(1));
        dot.current.setAttribute(
          'cy',
          (H - PAD - ((value - low) / Math.max(1, high - low)) * (H - PAD * 2)).toFixed(1),
        );
      }

      if (day !== lastDay.current) {
        lastDay.current = day;
        invoices.forEach((invoice, i) => {
          const chip = chips.current[i];
          if (!chip) return;
          const state = stateOf(invoice, day);
          if (chip.dataset.state === state) return;
          chip.dataset.state = state;
          // The word as well as the colour. A chip that only changes hue is a
          // decoration; a chip that says "Overdue" is the product working.
          const label = chip.querySelector('.cash-chip__state');
          if (label) label.textContent = LABEL[state];
        });
      }
    },
    [days, series, low, high, invoices],
  );

  const chart = (walked: boolean) => (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden={walked} preserveAspectRatio="none" className="h-[clamp(8rem,22vh,13rem)] w-full">
      <defs>
        <clipPath id="cash-walked">
          <rect ref={walked ? clip : undefined} x="0" y="0" width={walked ? 0 : W} height={H} />
        </clipPath>
      </defs>
      {/* Nothing. The line everyone actually cares about. */}
      <line x1="0" y1={zeroY} x2={W} y2={zeroY} stroke="var(--rule)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      {/* Below the line is shaded, so a dip is red before any number is read. */}
      <rect x="0" y={zeroY} width={W} height={Math.max(0, H - zeroY)} fill="var(--cash-short)" fillOpacity="0.12" />
      {walked ? (
        <path d={path} fill="none" stroke="var(--fg)" strokeOpacity="0.2" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      ) : null}
      <g clipPath="url(#cash-walked)">
        <path d={area} fill="var(--accent)" fillOpacity="0.14" />
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </g>
      {shortfall >= 0 ? (
        <line
          x1={(shortfall / days) * W}
          y1="0"
          x2={(shortfall / days) * W}
          y2={H}
          stroke="var(--cash-short)"
          strokeWidth="2"
          strokeDasharray="6 5"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      {walked ? <circle ref={dot} r="7" cx="0" cy={zeroY} fill="var(--accent)" /> : null}
    </svg>
  );

  const table = (
    <table className="mt-10 w-full border-collapse text-left">
      <caption className="sr-only">Every invoice in the quarter, with the day it was sent, due and paid</caption>
      <thead>
        <tr className="border-b border-[var(--rule)]">
          {['Client', 'Amount', 'Sent', 'Due', 'Paid'].map((h, i) => (
            <th
              key={h}
              scope="col"
              className={`py-3 text-[length:var(--text-2xs)] font-normal tracking-[0.12em] text-[var(--muted)] uppercase ${i > 0 ? 'text-right' : ''}`}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {invoices.map((invoice) => (
          <tr key={invoice.id} className="border-b border-[var(--rule)]">
            <th scope="row" className="py-3 text-[length:var(--text-sm)] font-normal">
              {invoice.client}
            </th>
            <td className="py-3 text-right font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] tabular-nums">
              £{invoice.amount.toLocaleString('en-GB')}
            </td>
            <td className="py-3 text-right font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] tabular-nums">
              day {invoice.sent}
            </td>
            <td className="py-3 text-right font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] tabular-nums">
              day {invoice.due}
            </td>
            <td className="py-3 text-right font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tabular-nums">
              {invoice.paid === null ? (
                <span className="text-[var(--cash-short)]">still out</span>
              ) : (
                `day ${invoice.paid}`
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  if (!pinned) {
    return (
      <div className="cash mt-12">
        {chart(false)}
        {shortfall >= 0 ? (
          <p className="mt-4 text-[length:var(--text-sm)]">
            <span className="text-[var(--cash-short)]">Short on day {shortfall}</span>
            <span className="text-[var(--muted)]">
              {' '}
              — lowest at {money(series[worst] ?? 0)} on day {worst}
              {blocker ? `, ${blocker.paid! - shortfall} days before ${blocker.client} pays` : ''}.
            </span>
          </p>
        ) : null}
        {table}
      </div>
    );
  }

  return (
    <div className="cash">
      <StickyStage height={300} scrub={0.35} onProgress={onProgress} className="mt-10">
        <div className="flex min-h-svh flex-col justify-center gap-[clamp(1.25rem,3vh,2.5rem)] py-[clamp(4rem,10vh,7rem)]">
          <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
            <p className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
              <span className="flex items-baseline gap-2">
                <span className="text-[length:var(--text-sm)] text-[var(--muted)]">Day</span>
                <span
                  ref={dayOut}
                  className="font-[family-name:var(--font-mono)] text-[length:var(--text-lg)] leading-none tabular-nums"
                >
                  0
                </span>
                <span className="text-[length:var(--text-sm)] text-[var(--muted)]">of {days}</span>
              </span>
              <span
                ref={balanceOut}
                data-short="0"
                className="cash-balance font-[family-name:var(--font-mono)] text-[length:var(--text-2xl)] leading-none tabular-nums"
              >
                {money(opening)}
              </span>
            </p>
            {shortfall >= 0 ? (
              <p ref={alert} data-now="0" className="cash-alert mt-3 text-[length:var(--text-sm)]">
                {/* Each on its own line. Two inline spans that wrap at phone
                    width report bounding boxes covering both lines, which
                    really does overlap — the layout suite was right again. */}
                <span className="cash-alert__ahead block text-[var(--muted)]">
                  Forecast: short on day {shortfall}.
                </span>
                <span className="cash-alert__now block text-[var(--cash-short)]">
                  You are short.
                </span>
                <span className="block text-[var(--muted)]">
                  {blocker
                    ? `${blocker.client} does not pay until day ${blocker.paid}.`
                    : 'Nothing lands in time.'}
                </span>
              </p>
            ) : null}
          </div>

          <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
            {chart(true)}
          </div>

          {/* Nine invoices, changing state as the quarter runs. */}
          <ul className="mx-auto flex w-full max-w-[var(--container-content)] flex-wrap gap-2 px-[var(--spacing-gutter)]">
            {invoices.map((invoice, i) => (
              <li
                key={invoice.id}
                ref={(node) => {
                  chips.current[i] = node;
                }}
                data-state="waiting"
                className="cash-chip flex items-baseline gap-2 rounded-full border px-3 py-1.5 text-[length:var(--text-2xs)]"
              >
                <span>{invoice.client}</span>
                <span className="font-[family-name:var(--font-mono)] tabular-nums">
                  £{invoice.amount.toLocaleString('en-GB')}
                </span>
                <span className="cash-chip__state tracking-[0.1em] uppercase">
                  {LABEL.waiting}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </StickyStage>

      {table}
    </div>
  );
}
