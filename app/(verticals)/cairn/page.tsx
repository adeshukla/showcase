import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import ConceptCta from '@/components/ui/ConceptCta';
import SceneMount from '@/components/scenes/SceneMount';
import ErrorBudget, { combined } from '@/app/(verticals)/cairn/ErrorBudget';
import LayerStack from '@/app/(verticals)/cairn/LayerStack';
import { buildMetadata } from '@/lib/seo/metadata';
import { cairn } from '@/content/verticals/cairn';

export const metadata = buildMetadata({
  title: cairn.meta.title,
  description: cairn.meta.description,
  path: '/cairn',
  image: '/og/cairn',
});

/**
 * Cairn — land survey and drone mapping.
 * Signature: **a contour drawing, flown** (./scenes/TerrainScene.tsx). A
 * displaced grid whose fragment shader draws survey lines and contour bands,
 * the noise offset along the flight axis by the scroll.
 *
 * **Shape: a quotation, argued.** A title block for a hero, the ground, the
 * error budget as an equation, the deliverable as an isometric stack, and a
 * price list. No section here has a counterpart on another page: the title
 * block is a drawing's, not a stats strip; the budget is the only equation on
 * the site; the layer stack is the only axonometric.
 * docs/DECISIONS.md, 2026-09-29.
 */
export default function CairnPage() {
  const { hero, statement, terrain, budget, layers, stats, rows, close } = cairn;

  return (
    <>
      {/* 1. Hero — a drawing sheet. The faint square grid is a drafting film
          and the figures sit in a title block, boxed, bottom right, exactly
          where a drawing puts them. */}
      <section className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage: [
              'linear-gradient(0deg, color-mix(in oklch, var(--fg) 4%, transparent) 0 1px, transparent 1px 100%)',
              'linear-gradient(90deg, color-mix(in oklch, var(--fg) 4%, transparent) 0 1px, transparent 1px 100%)',
              'radial-gradient(90% 60% at 82% 4%, color-mix(in oklch, var(--accent) 8%, transparent) 0%, transparent 66%)',
            ].join(', '),
            backgroundSize: '28px 28px, 28px 28px, 100% 100%',
          }}
        />

        <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(5.5rem,16vh,9rem)] pb-[clamp(3rem,8vh,5rem)]">
          <Eyebrow>{hero.eyebrow}</Eyebrow>
          <h1 className="mt-6 max-w-[17ch] text-[length:var(--text-3xl)] leading-[0.98]">
            {hero.headline}
          </h1>
          <p className="mt-8 max-w-[52ch] text-[length:var(--text-lg)] text-[var(--muted)]">
            {hero.sub}
          </p>
          <ConceptCta label={hero.cta} />

          {/* 2. The title block. A 2×2 of boxed cells with hairline rules
              between them — a drawing's, not a statistics strip. */}
          <div className="mt-[clamp(3rem,9vh,5rem)] max-w-[34rem] border border-[var(--rule)]">
            <h2 className="sr-only">{stats.heading}</h2>
            <dl className="grid grid-cols-2">
              {stats.items.map((stat, i) => (
                <div
                  key={stat.label}
                  className={`px-4 py-4 ${i % 2 === 0 ? 'border-r border-[var(--rule)]' : ''} ${
                    i < 2 ? 'border-b border-[var(--rule)]' : ''
                  }`}
                >
                  <dt className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
                    {stat.label}
                  </dt>
                  <dd className="mt-2 font-[family-name:var(--font-mono)] text-[length:var(--text-lg)] leading-none tabular-nums">
                    {stat.value}
                    <span className="text-[length:var(--text-sm)] text-[var(--accent)]">
                      {stat.unit}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 3. The slow line, set across the full measure with a rule under it —
          a drawing's note, not a pull quote. */}
      <section
        aria-label="What a survey is"
        className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[clamp(3rem,9vh,5.5rem)]"
      >
        <p className="max-w-[58ch] border-b border-[var(--rule)] pb-6 text-[length:var(--text-xl)] leading-[1.3]">
          {statement}
        </p>
      </section>

      {/* 4. The signature. */}
      {terrain ? (
        <section aria-labelledby="terrain-heading" className="relative">
          <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-10">
            <Eyebrow>{cairn.industry}</Eyebrow>
            <h2 id="terrain-heading" className="mt-6 max-w-[18ch] text-[length:var(--text-2xl)]">
              {terrain.heading}
            </h2>
            <p className="mt-5 max-w-[62ch] text-[var(--muted)]">{terrain.body}</p>
          </div>

          <SceneMount name="cairn/terrain" heavy reserve="370svh">
            <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[clamp(2rem,6vh,4rem)]">
              <ol className="grid gap-0">
                {terrain.captions.map((caption, i) => (
                  <li
                    key={caption.id}
                    className="grid gap-x-5 border-t border-[var(--rule)] py-5 sm:grid-cols-[4rem_minmax(0,1fr)]"
                  >
                    <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.12em] text-[var(--accent)] uppercase tabular-nums">
                      Stage {i + 1}
                    </span>
                    <p className="max-w-[62ch] text-[length:var(--text-base)]">{caption.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </SceneMount>
        </section>
      ) : null}

      {/* 5. The equation. */}
      {budget ? (
        <Section labelledBy="budget-heading" className="border-t border-[var(--rule)]">
          <h2 id="budget-heading" className="max-w-[18ch] text-[length:var(--text-2xl)]">
            {budget.heading}
          </h2>
          <p className="mt-5 max-w-[62ch] text-[var(--muted)]">{budget.body}</p>
          <ErrorBudget terms={budget.terms} />
          <p className="mt-8 max-w-[58ch] text-[length:var(--text-sm)] text-[var(--muted)]">
            The figure in the title block above is this sum — {combined(budget.terms)} mm — and
            not a number typed in beside it, which is the same reason we would rather show you
            the arithmetic than the adjective.
          </p>
        </Section>
      ) : null}

      {/* 6. The stack. */}
      {layers ? (
        <Section labelledBy="layers-heading" className="border-t border-[var(--rule)]">
          <h2 id="layers-heading" className="max-w-[16ch] text-[length:var(--text-2xl)]">
            {layers.heading}
          </h2>
          <p className="mt-5 max-w-[62ch] text-[var(--muted)]">{layers.body}</p>
          <LayerStack items={layers.items} />
        </Section>
      ) : null}

      {/* 7. Price list, as a specification sheet: a fixed label column and
          the figures aligned in the margin, which is how a survey quote is
          set out. */}
      <Section labelledBy="price-heading" className="border-t border-[var(--rule)]">
        <h2 id="price-heading" className="text-[length:var(--text-2xl)]">
          {rows.heading}
        </h2>
        <p className="mt-5 max-w-[62ch] text-[var(--muted)]">{rows.body}</p>

        <dl className="mt-12 grid gap-0">
          {rows.items.map((item) => (
            <div
              key={item.id}
              className="grid items-baseline gap-x-6 gap-y-1 border-t border-[var(--rule)] py-5 last:border-b sm:grid-cols-[minmax(0,1fr)_8rem_9rem_6rem]"
            >
              <dt className="text-[length:var(--text-base)]">{item.name}</dt>
              <dd className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.1em] text-[var(--muted)] uppercase">
                {item.meta}
              </dd>
              <dd className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.1em] text-[var(--muted)] uppercase">
                {item.detail}
              </dd>
              <dd className="font-[family-name:var(--font-mono)] text-[length:var(--text-base)] tabular-nums sm:text-right">
                {item.price}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* 8. Close. */}
      <Section labelledBy="close-heading" className="border-t border-[var(--rule)]">
        <Eyebrow>Before you compare quotes</Eyebrow>
        <h2 id="close-heading" className="mt-6 max-w-[26ch] text-[length:var(--text-2xl)]">
          {close.heading}
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">{close.body}</p>
        <ConceptCta label={close.cta} />
      </Section>
    </>
  );
}
