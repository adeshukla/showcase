import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Reveal from '@/components/primitives/Reveal';
import ConceptCta from '@/components/ui/ConceptCta';
import UiAssembly from '@/components/verticals/UiAssembly';
import { StatGrid, RowTable, AdoptAndClose } from '@/components/verticals/parts';
import { buildMetadata } from '@/lib/seo/metadata';
import { ledgerly } from '@/content/verticals/ledgerly';

export const metadata = buildMetadata({
  title: ledgerly.meta.title,
  description: ledgerly.meta.description,
  path: '/ledgerly',
});

/**
 * Ledgerly — software.
 * Signature: **the interface assembles itself** on scroll
 * (components/verticals/UiAssembly.tsx). The only page here with no photograph,
 * no video and no 3D — every pixel is a DOM node.
 *
 * Shape: a light, dense, product-page layout. Two columns where the others are
 * one, a feature list written as problem/answer pairs rather than cards, and
 * pricing as a plain table.
 */
export default function LedgerlyPage() {
  const { hero, gallery, stats, rows } = ledgerly;

  return (
    <>
      {/* 1. Hero — type only. The product appears in the next section, built
          rather than shown, so there is nothing to photograph here. */}
      <section className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(6rem,17vh,10rem)] pb-[clamp(2rem,6vh,4rem)]">
        <Eyebrow className="text-[var(--accent)]">{hero.eyebrow}</Eyebrow>
        <h1 className="mt-6 max-w-[17ch] text-[length:var(--text-3xl)] [overflow-wrap:anywhere]">
          {hero.headline}
        </h1>
        <p className="mt-7 max-w-[52ch] text-[length:var(--text-lg)] text-[var(--muted)]">
          {hero.sub}
        </p>
        <ConceptCta label={hero.cta} />
      </section>

      {/* 2. The signature. */}
      <Section labelledBy="assembly-heading" className="pb-6">
        <h2 id="assembly-heading" className="max-w-[20ch] text-[length:var(--text-2xl)]">
          Watch it build itself
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">
          Most software pages show a screenshot. This is the interface, laid out in the page — the
          nav, the numbers counting up, the chart drawing itself, a cursor crossing to the button.
          It stays sharp at any zoom, restyles with the theme, and its text is text.
        </p>
      </Section>
      <UiAssembly />

      {/* 3. Problem/answer pairs, in two columns. Not cards: a B2B buyer is
          scanning for their own problem, and a grid of icons hides it. */}
      <Section labelledBy="screens-heading" className="border-t border-[var(--rule)]">
        <Eyebrow>{ledgerly.industry}</Eyebrow>
        <h2 id="screens-heading" className="mt-6 max-w-[22ch] text-[length:var(--text-2xl)]">
          {gallery.heading}
        </h2>

        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.05}
          className="mt-14 grid gap-x-[clamp(2rem,5vw,5rem)] gap-y-12 lg:grid-cols-2"
        >
          {gallery.frames.map((frame) => (
            <div key={frame.id} className="border-t border-[var(--rule)] pt-6">
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
                {frame.label}
              </p>
              <h3 className="mt-3 text-[length:var(--text-lg)]">{frame.heading}</h3>
              <p className="mt-3 max-w-[48ch] text-[length:var(--text-sm)] text-[var(--muted)]">
                {frame.body}
              </p>
            </div>
          ))}
        </Reveal>
      </Section>

      <StatGrid stats={stats} columns={3} />
      <RowTable rows={rows} />
      <AdoptAndClose vertical={ledgerly} />
    </>
  );
}
