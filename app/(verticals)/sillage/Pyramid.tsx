/**
 * Pyramid — the formula by weight, drawn as the shape the trade already uses.
 *
 * A Server Component. No JavaScript.
 *
 * The fragrance pyramid is a hundred-year-old convention and every perfume
 * house on earth prints one, which is exactly why it is the right section
 * here: a template's job is to give a business back its own documents, better
 * drawn. What almost nobody does is draw it **to scale** — the printed version
 * is always three equal bands, which quietly implies the top note is a third
 * of the formula when it is a sixth. These bands are the real percentages, so
 * the picture makes the page's argument for it: the part you notice first is
 * the smallest part of what you bought.
 *
 * The widths are percentages of the largest tier, not of the total, so the
 * base fills its column and the others are read against it.
 */

export interface Tier {
  id: string;
  tier: string;
  /** Percent of the concentrate, by weight. */
  share: number;
  holds: string;
  materials: readonly string[];
  note: string;
}

export default function Pyramid({ tiers }: { tiers: readonly Tier[] }) {
  const widest = Math.max(...tiers.map((t) => t.share));

  return (
    <div className="mt-12 grid gap-[clamp(1.5rem,4vw,3.5rem)] lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)]">
      {/* The drawing. Three bands, centred, at their true relative widths. */}
      <div aria-hidden="true" className="grid content-start gap-1.5 lg:sticky lg:top-24 lg:self-start">
        {tiers.map((tier) => (
          <div key={tier.id} className="flex justify-center">
            <div
              data-share={tier.share}
              className="flex items-center justify-between gap-3 rounded-[2px] border border-[var(--rule)] bg-[var(--bg-raised)] px-3 py-[clamp(1.1rem,3.4vh,2.1rem)]"
              style={{ width: `${(tier.share / widest) * 100}%` }}
            >
              <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] uppercase">
                {tier.tier}
              </span>
              <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)] tabular-nums">
                {tier.share}%
              </span>
            </div>
          </div>
        ))}
        <p className="mt-3 text-center font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.1em] text-[var(--muted)] uppercase">
          Width is share of the concentrate
        </p>
      </div>

      <ol className="grid gap-0">
        {tiers.map((tier) => (
          <li key={tier.id} className="border-t border-[var(--rule)] py-6 first:border-t-0 first:pt-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
              <h3 className="text-[length:var(--text-xl)]">{tier.tier}</h3>
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.12em] text-[var(--muted)] uppercase tabular-nums">
                {tier.share}% by weight · holds {tier.holds}
              </p>
            </div>

            {/* The materials, set as a run-on line rather than a bulleted
                list: this is how a perfumer writes a formula out and it keeps
                four short names from occupying four lines. */}
            <p className="mt-3 text-[length:var(--text-base)]">
              {tier.materials.join(' · ')}
            </p>
            <p className="mt-2 max-w-[56ch] text-[length:var(--text-sm)] text-[var(--muted)]">
              {tier.note}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
