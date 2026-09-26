import { cn } from '@/lib/utils/cn';

/**
 * SizeRamp — the one section that only a type foundry's page should have.
 *
 * A Server Component; the reveal is a native scroll-driven wipe declared in
 * `app/globals.css` (`.ramp-row`), so it costs no JavaScript and, without
 * `animation-timeline` or under reduced motion, every line is simply set.
 *
 * **Each size shows the amount of text that size is for.** Twelve point gets a
 * paragraph, a hundred and twenty gets one word. That is how a real specimen
 * sheet is built, and it is also the only honest way to fit 120pt on a phone:
 * the constraint and the convention happen to be the same thing.
 *
 * The tracking on the right is not decoration either — it is the value each
 * line is actually set with, and it goes negative by the bottom because large
 * type needs it to. A specimen that lies about its own fitting is an advert.
 */
export interface SizeRampProps {
  rows: readonly { size: string; track: string; text: string }[];
  className?: string;
}

/** Fluid size per row, in the order a specimen climbs. */
const SIZES = [
  'clamp(0.82rem, 0.78rem + 0.2vw, 0.95rem)',
  'clamp(1.05rem, 0.95rem + 0.4vw, 1.4rem)',
  'clamp(1.45rem, 1.15rem + 1.3vw, 2.4rem)',
  'clamp(2rem, 1.3rem + 3vw, 4rem)',
  'clamp(2.8rem, 1.3rem + 6.4vw, 7rem)',
  'clamp(3.6rem, 0.6rem + 12.8vw, 12rem)',
];

export default function SizeRamp({ rows, className }: SizeRampProps) {
  return (
    <ol className={cn('grid gap-0', className)}>
      {rows.map((row, i) => (
        <li
          key={row.size}
          className="grid items-baseline gap-x-6 gap-y-2 border-t border-[var(--rule)] py-[clamp(1rem,2.5vw,2rem)] sm:grid-cols-[4.5rem_minmax(0,1fr)_5.5rem]"
        >
          <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] tabular-nums">
            {row.size}
          </p>
          <p
            className="ramp-row [overflow-wrap:anywhere]"
            style={{
              fontSize: SIZES[i] ?? SIZES[SIZES.length - 1],
              letterSpacing: row.track,
              lineHeight: i > 2 ? 1.02 : 1.35,
            }}
          >
            {row.text}
          </p>
          <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] tabular-nums sm:text-right">
            {row.track}
          </p>
        </li>
      ))}
    </ol>
  );
}
