import { Fragment } from 'react';
import Image from 'next/image';
import Eyebrow from '@/components/ui/Eyebrow';
import ConceptCta from '@/components/ui/ConceptCta';
import Reveal from '@/components/primitives/Reveal';
import StackCards from '@/components/verticals/StackCards';
import { buildMetadata } from '@/lib/seo/metadata';
import { offcut } from '@/content/verticals/offcut';
import Statement from '@/components/ui/Statement';
import Marked from '@/components/ui/Marked';

export const metadata = buildMetadata({
  title: offcut.meta.title,
  description: offcut.meta.description,
  path: '/offcut',
});

/**
 * Offcut — retail and e-commerce.
 * Signature: the range deals itself like a deck
 * (components/verticals/StackCards.tsx) — `position: sticky` and no JavaScript.
 *
 * **Shape: a catalogue back page.** Four blocks and it is over. No stat grid, no
 * adopt list, no feature section — a workshop with six products and two people
 * does not have nine sections of things to say, and pretending otherwise is
 * what makes a small maker's site read as a template. The facts live in the
 * margin beside the hero as a specification strip, and the page ends on the
 * price list. docs/DECISIONS.md, 2026-09-25.
 */
export default function OffcutPage() {
  const { hero, gallery, stats, rows, close } = offcut;

  return (
    <>
      {/* 1. Hero — product beside the type, facts stacked in the margin under
          it. One block carries what three sections used to. */}
      <section className="mx-auto grid max-w-[76rem] gap-[clamp(2rem,5vw,4rem)] px-[var(--spacing-gutter)] pt-[clamp(5rem,14vh,8rem)] pb-[clamp(2rem,6vh,4rem)] lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div>
          <Eyebrow className="text-[var(--accent)]">{hero.eyebrow}</Eyebrow>
          <h1 className="mt-6 max-w-[15ch] text-[length:var(--text-3xl)] [overflow-wrap:anywhere]">
            <Marked>{hero.headline}</Marked>
          </h1>
          <p className="mt-6 max-w-[44ch] text-[length:var(--text-lg)] text-[var(--muted)]">
            {hero.sub}
          </p>

          <Reveal
            as="dl"
            itemAs="div"
            stagger={0.05}
            className="mt-10 grid grid-cols-2 gap-x-8 gap-y-4 border-t border-[var(--rule)] pt-6 sm:grid-cols-3"
          >
            {stats.items.map((stat) => (
              <Fragment key={stat.label}>
                <dt className="text-[length:var(--text-2xs)] text-[var(--muted)]">{stat.label}</dt>
                <dd className="mt-1 text-[length:var(--text-lg)] tabular-nums">
                  {stat.value}
                  <span className="text-[var(--accent)]">{stat.unit}</span>
                </dd>
              </Fragment>
            ))}
          </Reveal>

          <ConceptCta label={hero.cta} />
        </div>

        <figure className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)] lg:self-start">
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

      <Statement label="Why the range is six">{offcut.statement ?? ''}</Statement>

      {/* 2. The deck. */}
      <section aria-labelledby="range-heading">
        <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-6">
          <h2 id="range-heading" className="max-w-[18ch] text-[length:var(--text-2xl)]">
            Six pieces, dealt like a deck
          </h2>
          <p className="mt-4 max-w-[54ch] text-[length:var(--text-sm)] text-[var(--muted)]">
            Each piece sticks while the next slides over it. It is `position: sticky` and nothing
            else — no scroll listener, no library, not one byte of JavaScript.
          </p>
        </div>
        <StackCards frames={gallery.frames} rows={rows.items} />
      </section>

      {/* 3. The price list, and out. A swing tag, not a table. */}
      <section
        aria-labelledby="prices-heading"
        className="mx-auto max-w-[var(--container-content)] border-t border-[var(--rule)] px-[var(--spacing-gutter)] py-[clamp(3rem,8vh,5rem)]"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <h2 id="prices-heading" className="text-[length:var(--text-2xl)]">
            {rows.heading}
          </h2>
          <p className="max-w-[44ch] text-[length:var(--text-sm)] text-[var(--muted)]">
            Lead time is next to the price, because it is the number small makers hide and the one
            every complaint is about.
          </p>
        </div>

        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.05}
          itemClassName="rule-draw-top flex flex-wrap items-baseline gap-x-4 py-4"
          className="mt-10"
        >
          {rows.items.map((row) => (
            <Fragment key={row.id}>
              <span className="text-[length:var(--text-base)]">{row.name}</span>
              <span className="min-w-8 flex-1 translate-y-[-0.25em] border-b border-dotted border-[var(--rule)]" />
              <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] text-[var(--muted)]">
                {row.meta} · {row.detail}
              </span>
              <span className="w-16 text-right tabular-nums">{row.price}</span>
            </Fragment>
          ))}
        </Reveal>

        <div className="mt-14 border-t border-[var(--rule)] pt-8">
          <h2 className="text-[length:var(--text-xl)]">{close.heading}</h2>
          <p className="mt-4 max-w-[48ch] text-[var(--muted)]">{close.body}</p>
          <ConceptCta label={close.cta} />
        </div>
      </section>
    </>
  );
}
