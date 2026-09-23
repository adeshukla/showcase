import Image from 'next/image';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Reveal from '@/components/primitives/Reveal';
import ConceptCta from '@/components/ui/ConceptCta';
import StackCards from '@/components/verticals/StackCards';
import { StatGrid, AdoptAndClose } from '@/components/verticals/parts';
import { buildMetadata } from '@/lib/seo/metadata';
import { offcut } from '@/content/verticals/offcut';

export const metadata = buildMetadata({
  title: offcut.meta.title,
  description: offcut.meta.description,
  path: '/offcut',
});

/**
 * Offcut — retail and e-commerce.
 * Signature: **a stacking deck** (components/verticals/StackCards.tsx). Pure
 * `position: sticky` — no scroll listener, no library, nothing to download.
 * The cheapest scene on the site.
 *
 * Shape: a quiet catalogue. A split hero with the product beside the type, the
 * range as a deck, and the workshop facts as a plain definition list instead of
 * a table — a six-piece range does not need one.
 */
export default function OffcutPage() {
  const { hero, gallery, stats, rows } = offcut;

  return (
    <>
      {/* 1. Hero — the product beside the type, not behind it. A studio still on
          a pale ground has nowhere to put white text. */}
      <section className="mx-auto grid max-w-[76rem] items-end gap-[clamp(2rem,5vw,4rem)] px-[var(--spacing-gutter)] pt-[clamp(6rem,16vh,9rem)] pb-[clamp(2rem,6vh,4rem)] lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div>
          <Eyebrow className="text-[var(--accent)]">{hero.eyebrow}</Eyebrow>
          <h1 className="mt-6 max-w-[15ch] text-[length:var(--text-3xl)] [overflow-wrap:anywhere]">
            {hero.headline}
          </h1>
          <p className="mt-7 max-w-[46ch] text-[length:var(--text-lg)] text-[var(--muted)]">
            {hero.sub}
          </p>
          <ConceptCta label={hero.cta} />
        </div>

        <figure className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)]">
          <Image
            src="/img/offcut/hero-pass-tall.webp"
            alt={hero.plate.alt}
            width={1000}
            height={1250}
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="w-full"
          />
        </figure>
      </section>

      {/* 2. The signature. */}
      <Section labelledBy="range-heading" className="pb-4">
        <Eyebrow>{offcut.industry}</Eyebrow>
        <h2 id="range-heading" className="mt-6 max-w-[18ch] text-[length:var(--text-2xl)]">
          Six pieces, dealt like a deck
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">
          Each piece sticks as the next slides over it, so by the end you are looking at the spine
          of the whole range with the last one face-up. It is `position: sticky` and nothing else —
          no scroll listener, no library, not one byte of JavaScript.
        </p>
      </Section>
      <StackCards frames={gallery.frames} rows={rows.items} />

      {/* 3. The workshop, as a definition list. A six-row table would be
          ceremony; this reads like the back of a swing tag. */}
      <Section labelledBy="workshop-heading" className="border-t border-[var(--rule)]">
        <h2 id="workshop-heading" className="text-[length:var(--text-2xl)]">
          {rows.heading}
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">{rows.body}</p>

        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.05}
          className="mt-12 grid gap-x-[clamp(2rem,5vw,4rem)] gap-y-8 sm:grid-cols-2"
        >
          {rows.items.map((row) => (
            <div key={row.id} className="flex items-baseline justify-between gap-6 border-t border-[var(--rule)] pt-5">
              <div>
                <p className="text-[length:var(--text-base)]">{row.name}</p>
                <p className="mt-1 text-[length:var(--text-sm)] text-[var(--muted)]">
                  {row.meta} · {row.detail}
                </p>
              </div>
              <p className="tabular-nums">{row.price}</p>
            </div>
          ))}
        </Reveal>
      </Section>

      <StatGrid stats={stats} columns={3} />
      <AdoptAndClose vertical={offcut} />
    </>
  );
}
