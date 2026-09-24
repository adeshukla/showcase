import Eyebrow from '@/components/ui/Eyebrow';
import Reveal from '@/components/primitives/Reveal';
import ConceptCta from '@/components/ui/ConceptCta';
import UiAssembly from '@/components/verticals/UiAssembly';
import CountUp from '@/app/(experiences)/aether/scenes/CountUp';
import { buildMetadata } from '@/lib/seo/metadata';
import { ledgerly } from '@/content/verticals/ledgerly';

export const metadata = buildMetadata({
  title: ledgerly.meta.title,
  description: ledgerly.meta.description,
  path: '/ledgerly',
});

/**
 * Ledgerly — software.
 * Signature: the interface assembles itself on scroll
 * (components/verticals/UiAssembly.tsx).
 *
 * **Shape: a bento grid, not a stack.** Every other page here is full-width
 * sections one after another. This one is a dense asymmetric grid of tiles of
 * different sizes — the layout language of a modern SaaS page, and the reason
 * it reads as a different site rather than as the same site in another colour.
 * It uses none of the shared parts: the numbers, the features and the pricing
 * are all tiles in one grid rather than three stacked sections.
 * docs/DECISIONS.md, 2026-09-25.
 */
export default function LedgerlyPage() {
  const { hero, gallery, stats, rows, close, adopt } = ledgerly;

  return (
    <>
      {/* 1. Hero. */}
      <section className="mx-auto max-w-[76rem] px-[var(--spacing-gutter)] pt-[clamp(5rem,15vh,9rem)] pb-[clamp(2rem,5vh,3rem)]">
        <Eyebrow className="text-[var(--accent)]">{hero.eyebrow}</Eyebrow>
        <h1 className="mt-6 max-w-[17ch] text-[length:var(--text-3xl)] [overflow-wrap:anywhere]">
          {hero.headline}
        </h1>
        <p className="mt-6 max-w-[52ch] text-[length:var(--text-lg)] text-[var(--muted)]">
          {hero.sub}
        </p>
        <ConceptCta label={hero.cta} />
      </section>

      {/* 2. The signature. */}
      <UiAssembly />

      {/* 3. The bento. One grid; the tiles do the work that four sections used
          to do. Sizes are deliberately uneven — a grid of equal boxes is just a
          stack with extra steps. */}
      <section
        aria-labelledby="bento-heading"
        className="mx-auto max-w-[76rem] px-[var(--spacing-gutter)] py-[clamp(3rem,8vh,5rem)]"
      >
        <h2 id="bento-heading" className="sr-only">
          What Ledgerly does and what it costs
        </h2>

        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.04}
          className="grid auto-rows-[minmax(9rem,auto)] grid-cols-2 gap-3 lg:grid-cols-4"
        >
          {/* The four outcome numbers, as small square tiles. */}
          {stats.items.slice(0, 4).map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-5"
            >
              {/* `--text-xl`, not `2xl`, and no wrapping. At 2xl a quarter-width
                  tile is ~290px and "£37,305" is wider than that, so the number
                  wrapped to a second line the moment the count passed four
                  digits — and the whole grid row grew by 92px mid-scroll, under
                  ScrollTrigger's cached offsets. */}
              <p className="text-[length:var(--text-xl)] whitespace-nowrap tabular-nums">
                <CountUp value={stat.value} />
                <span className="text-[var(--accent)]">{stat.unit}</span>
              </p>
              <p className="mt-4 text-[length:var(--text-xs)] text-[var(--muted)]">{stat.label}</p>
            </div>
          ))}

          {/* The five capabilities: one wide tile, then four ordinary ones. */}
          {gallery.frames.map((frame, index) => (
            <div
              key={frame.id}
              className={`flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-5 ${
                index === 0 ? 'col-span-2 row-span-2 lg:col-span-2' : ''
              }`}
            >
              <div>
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
                  {frame.label}
                </p>
                <h3
                  className={`mt-3 ${index === 0 ? 'text-[length:var(--text-xl)]' : 'text-[length:var(--text-base)]'}`}
                >
                  {frame.heading}
                </h3>
              </div>
              <p
                className={`mt-4 text-[var(--muted)] ${
                  index === 0 ? 'text-[length:var(--text-sm)]' : 'text-[length:var(--text-xs)]'
                }`}
              >
                {index === 0 ? frame.body : frame.body.split('. ')[0] + '.'}
              </p>
            </div>
          ))}

          {/* Pricing, as one wide tile with the plans as rows inside it. */}
          <div className="col-span-2 rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-5 lg:col-span-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
              <h3 className="text-[length:var(--text-xl)]">{rows.heading}</h3>
              <p className="max-w-[46ch] text-[length:var(--text-xs)] text-[var(--muted)]">
                Priced on invoices sent, not seats — charging per user punishes you for giving your
                bookkeeper access.
              </p>
            </div>
            <ul className="mt-6 grid gap-0 sm:grid-cols-2 lg:grid-cols-4">
              {rows.items.map((row) => (
                <li
                  key={row.id}
                  className="border-t border-[var(--rule)] py-4 sm:border-t-0 sm:border-l sm:px-5 sm:first:pl-0 sm:first:border-l-0"
                >
                  <p className="flex items-baseline gap-2">
                    <span className="text-[length:var(--text-xl)] tabular-nums">{row.price}</span>
                    <span className="text-[length:var(--text-xs)] text-[var(--muted)]">
                      {row.name}
                    </span>
                  </p>
                  <p className="mt-2 text-[length:var(--text-2xs)] text-[var(--muted)]">
                    {row.meta} · {row.detail}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* What you would change, as two tiles rather than a numbered list. */}
          {adopt.slice(0, 2).map((item) => (
            <div
              key={item}
              className="col-span-2 rounded-[var(--radius-card)] border border-dashed border-[var(--rule)] p-5"
            >
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--muted)] uppercase">
                Adopting this
              </p>
              <p className="mt-3 text-[length:var(--text-sm)] text-[var(--muted)]">{item}</p>
            </div>
          ))}
        </Reveal>
      </section>

      {/* 4. Close. */}
      <section className="mx-auto max-w-[76rem] border-t border-[var(--rule)] px-[var(--spacing-gutter)] py-[clamp(3rem,8vh,5rem)]">
        <h2 className="text-[length:var(--text-2xl)]">{close.heading}</h2>
        <p className="mt-5 max-w-[52ch] text-[var(--muted)]">{close.body}</p>
        <ConceptCta label={close.cta} />
      </section>
    </>
  );
}
