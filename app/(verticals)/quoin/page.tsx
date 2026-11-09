import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import ConceptCta from '@/components/ui/ConceptCta';
import ScrubText from '@/components/primitives/ScrubText';
import ScrollPress from '@/app/(verticals)/quoin/ScrollPress';
import PassBuild from '@/app/(verticals)/quoin/PassBuild';
import PaperStack from '@/app/(verticals)/quoin/PaperStack';
import { buildMetadata } from '@/lib/seo/metadata';
import { quoin } from '@/content/verticals/quoin';

export const metadata = buildMetadata({
  title: quoin.meta.title,
  description: quoin.meta.description,
  path: '/quoin',
  image: '/og/quoin',
});

/**
 * Quoin — letterpress printing.
 * Signature: **the press runs at the speed you scroll** (./ScrollPress.tsx).
 * Deliberately not the scrub on /wheelhouse: that one seeks a video to an
 * absolute position, this one plays and the scroll sets the *rate*, so the
 * machine can stop mid-cycle. Two pages, two video techniques, nothing shared
 * but the governor.
 *
 * **Shape: a job, from quote to delivery.** A wood-type hero on bare stock,
 * the machine, the four passes that make one poster, the paper it goes on,
 * and why a hundred costs nearly as much as five hundred. No section here has
 * a counterpart on another page. docs/DECISIONS.md, 2026-09-29.
 */
export default function QuoinPage() {
  const { hero, statement, press, passes, papers, stats, rows, close } = quoin;

  return (
    <>
      {/* 1. Hero — wood type on bare stock. No picture: a letterpress shop's
          own poster is type and paper, and this page's largest display size
          is doing the work a photograph does elsewhere. */}
      <section className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            // Laid paper: two hairline rulings and a warm blot, all in CSS.
            backgroundImage:
              'repeating-linear-gradient(90deg, color-mix(in oklch, var(--fg) 3.5%, transparent) 0 1px, transparent 1px 7px), repeating-linear-gradient(0deg, color-mix(in oklch, var(--fg) 2%, transparent) 0 1px, transparent 1px 4px), radial-gradient(90% 70% at 78% 8%, color-mix(in oklch, var(--accent) 9%, transparent) 0%, transparent 62%)',
          }}
        />

        <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(5.5rem,15vh,9rem)] pb-[clamp(3rem,8vh,5rem)]">
          <Eyebrow>{hero.eyebrow}</Eyebrow>
          <h1 className="mt-6 max-w-[13ch] text-[length:var(--text-3xl)] leading-[0.94]">
            {hero.headline}
          </h1>
          <p className="mt-8 max-w-[48ch] text-[length:var(--text-lg)] text-[var(--muted)]">
            {hero.sub}
          </p>
          <ConceptCta label={hero.cta} />
        </div>
      </section>

      {/* 2. The one slow paragraph, set across the measure of a broadsheet and
          separated by rules top and bottom — a printer's own furniture. */}
      <section
        aria-label="What a letterpress actually does"
        className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[clamp(3rem,9vh,6rem)]"
      >
        <div className="border-y-2 border-[var(--fg)] py-[clamp(1.75rem,5vh,3.25rem)]">
          <ScrubText
            as="p"
            spread={0.5}
            className="max-w-[62ch] text-[length:var(--text-xl)] leading-[1.28]"
          >
            {statement ?? ''}
          </ScrubText>
        </div>
      </section>

      {/* 3. The signature. */}
      {press ? (
        <Section labelledBy="press-heading" className="pt-0">
          <Eyebrow>{quoin.industry}</Eyebrow>
          <h2 id="press-heading" className="mt-6 max-w-[16ch] text-[length:var(--text-2xl)]">
            {press.heading}
          </h2>
          <p className="mt-5 max-w-[58ch] text-[var(--muted)]">{press.body}</p>

          <ScrollPress
            src={press.src}
            webm={press.webm}
            poster={press.poster}
            alt={press.alt}
            rate={press.rate}
          />
        </Section>
      ) : null}

      {/* 4. The four passes. */}
      {passes ? (
        <Section labelledBy="passes-heading" className="border-t border-[var(--rule)]">
          <h2 id="passes-heading" className="max-w-[14ch] text-[length:var(--text-2xl)]">
            {passes.heading}
          </h2>
          <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{passes.body}</p>

          <PassBuild passes={passes.items} className="mt-12" />
        </Section>
      ) : null}

      {/* 5. The stock. */}
      {papers ? (
        <Section labelledBy="paper-heading" className="border-t border-[var(--rule)]">
          <h2 id="paper-heading" className="text-[length:var(--text-2xl)]">
            {papers.heading}
          </h2>
          <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{papers.body}</p>

          <PaperStack items={papers.items} />
        </Section>
      ) : null}

      {/* 6. The shop, as a line of figures set like a colophon. */}
      <section
        aria-labelledby="shop-heading"
        className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[clamp(2rem,6vh,4rem)]"
      >
        <h2 id="shop-heading" className="sr-only">
          {stats.heading}
        </h2>
        <dl className="flex flex-wrap items-baseline gap-x-[clamp(1.25rem,4vw,3rem)] gap-y-3 border-t-2 border-[var(--fg)] pt-5 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.1em] uppercase">
          {stats.items.map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-2">
              <dd className="text-[length:var(--text-sm)] tracking-normal tabular-nums">
                {stat.value}
                <span className="text-[var(--accent)]">{stat.unit}</span>
              </dd>
              <dt className="text-[var(--muted)]">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* 7. The rate card. A quantity table that explains its own shape —
          the per-card figure is the column that matters and it is the one
          nobody prints. */}
      <Section labelledBy="rates-heading" className="border-t border-[var(--rule)]">
        <h2 id="rates-heading" className="max-w-[22ch] text-[length:var(--text-2xl)]">
          {rows.heading}
        </h2>
        <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{rows.body}</p>

        <table className="mt-12 w-full border-collapse text-left">
          <caption className="sr-only">
            Price by quantity, for one and two colours, with the cost per card
          </caption>
          <thead>
            <tr className="border-b-2 border-[var(--fg)]">
              {rows.columns.map((column, i) => (
                <th
                  key={column}
                  scope="col"
                  className={`py-3 text-[length:var(--text-2xs)] font-normal tracking-[0.12em] text-[var(--muted)] uppercase ${i > 0 ? 'text-right' : ''}`}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.items.map((row) => (
              <tr key={row.id} className="border-b border-[var(--rule)]">
                <th scope="row" className="py-4 text-[length:var(--text-base)] font-normal">
                  {row.name}
                </th>
                <td className="py-4 text-right font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] tabular-nums">
                  {row.meta}
                </td>
                <td className="py-4 text-right font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] text-[var(--muted)] tabular-nums">
                  {row.detail}
                </td>
                <td className="py-4 text-right font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] text-[var(--accent)] tabular-nums">
                  {row.price}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      {/* 8. Close. */}
      <Section labelledBy="close-heading" className="border-t border-[var(--rule)]">
        <Eyebrow>Before the plates</Eyebrow>
        <h2 id="close-heading" className="mt-6 max-w-[24ch] text-[length:var(--text-2xl)]">
          {close.heading}
        </h2>
        <p className="mt-5 max-w-[54ch] text-[var(--muted)]">{close.body}</p>
        <ConceptCta label={close.cta} />
      </Section>
    </>
  );
}
