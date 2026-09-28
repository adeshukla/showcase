import { cn } from '@/lib/utils/cn';

/**
 * PassBuild — the poster prints itself, one ink at a time.
 *
 * A Server Component. Each pass arrives from a native scroll-driven animation
 * declared in `app/globals.css` (`.pass`), so it costs no JavaScript, and
 * without `animation-timeline`, under reduced motion, or with no JS at all,
 * the poster renders finished — which is the only honest fallback for a
 * picture of a printed thing.
 *
 * **Each layer lands slightly out of register and then settles**, which is the
 * whole texture of the trade: four separate trips through a machine, lined up
 * by eye against a pin. A build that snapped each ink exactly into place would
 * be describing digital printing.
 *
 * The inks are painted in the order they go on the paper — ground, spot,
 * rule, type — because that order is the section's argument, and SVG paints
 * in document order, so the file and the process agree by construction.
 */
export interface Pass {
  id: string;
  ink: string;
  pantone: string;
  day: string;
  note: string;
  hex: string;
  shape: string;
}

/** One layer's marks. Kept here rather than in content: these are the drawing,
 *  not the copy, and a colour swap should not need a new path. */
function marks(shape: string, hex: string) {
  switch (shape) {
    case 'ground':
      return <rect x="0" y="0" width="300" height="400" fill={hex} fillOpacity="0.14" />;
    case 'band':
      return (
        <>
          <rect x="0" y="120" width="300" height="86" fill={hex} />
          <circle cx="248" cy="58" r="26" fill={hex} />
        </>
      );
    case 'rule':
      return (
        <>
          <rect x="28" y="232" width="244" height="3" fill={hex} />
          <rect x="28" y="330" width="244" height="3" fill={hex} />
          <rect x="28" y="246" width="96" height="3" fill={hex} />
        </>
      );
    case 'type':
      return (
        <>
          <text x="28" y="100" fill={hex} fontSize="54" fontWeight="700" letterSpacing="-2">
            QUOIN
          </text>
          <text x="28" y="272" fill={hex} fontSize="17" letterSpacing="5">
            LETTERPRESS
          </text>
          <text x="28" y="300" fill={hex} fontSize="17" letterSpacing="5">
            EST. 2014
          </text>
          <text x="28" y="360" fill={hex} fontSize="11" letterSpacing="2">
            FOUR PASSES · 600GSM · 3MM
          </text>
        </>
      );
    default:
      return null;
  }
}

export default function PassBuild({ passes, className }: { passes: readonly Pass[]; className?: string }) {
  return (
    <div className={cn('grid gap-[clamp(1.5rem,4vw,3.5rem)] lg:grid-cols-[minmax(0,3fr)_minmax(0,4fr)]', className)}>
      <div className="lg:sticky lg:top-24 lg:self-start">
        <svg
          viewBox="0 0 300 400"
          role="img"
          aria-label={`A four-colour letterpress poster, printed one ink at a time: ${passes.map((p) => p.ink.toLowerCase()).join(', then ')}.`}
          className="w-full max-w-[19rem] rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)]"
        >
          {passes.map((pass, i) => (
            <g
              key={pass.id}
              className="pass"
              // Each pass opens a little later than the one before it, and the
              // custom property is how a single keyframe serves four layers.
              style={{ ['--pass' as string]: String(i) }}
            >
              {marks(pass.shape, pass.hex)}
            </g>
          ))}
        </svg>
      </div>

      <ol className="grid gap-0">
        {passes.map((pass, i) => (
          <li
            key={pass.id}
            className="grid items-baseline gap-x-5 gap-y-2 border-t border-[var(--rule)] py-6 sm:grid-cols-[2.5rem_minmax(0,1fr)]"
          >
            <span
              aria-hidden="true"
              className="mt-1 block h-7 w-7 rounded-full border border-[var(--rule)]"
              style={{ backgroundColor: pass.hex }}
            />
            <span className="block">
              <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="text-[length:var(--text-lg)]">
                  {i + 1}. {pass.ink}
                </span>
                <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.12em] text-[var(--muted)] uppercase">
                  {pass.day}
                </span>
              </span>
              <span className="mt-1 block font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)]">
                {pass.pantone}
              </span>
              <span className="mt-2 block max-w-[52ch] text-[length:var(--text-sm)] text-[var(--muted)]">
                {pass.note}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
