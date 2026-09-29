import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import ConceptCta from '@/components/ui/ConceptCta';
import SceneMount from '@/components/scenes/SceneMount';
import Pyramid from '@/app/(verticals)/sillage/Pyramid';
import DecayCurve from '@/app/(verticals)/sillage/DecayCurve';
import MaterialIndex from '@/app/(verticals)/sillage/MaterialIndex';
import { buildMetadata } from '@/lib/seo/metadata';
import { sillage } from '@/content/verticals/sillage';

export const metadata = buildMetadata({
  title: sillage.meta.title,
  description: sillage.meta.description,
  path: '/sillage',
});

/**
 * Sillage — an independent perfume house.
 * Signature: **a raymarched distance field** (./scenes/AccordScene.tsx).
 * Three notes as three implicit surfaces, merging under the scroll. No
 * geometry, no lights, no textures — the image is an equation.
 *
 * **Shape: a fragrance, explained four ways to four readers.** A hero that
 * admits the product cannot be shown, the accord merging, the pyramid drawn
 * to its true proportions, nine hours as a chart, and the materials as a
 * printed index. Nothing here has a counterpart elsewhere on the site: the
 * pyramid is the trade's own diagram redrawn to scale, the decay chart is the
 * only multi-series line chart here and its x axis is real time rather than
 * even samples, and the index is the only place a dotted leader is correct.
 * docs/DECISIONS.md, 2026-09-29.
 */
export default function SillagePage() {
  const { hero, statement, field, pyramid, decay, materials, stats, rows, close } = sillage;

  return (
    <>
      {/* 1. Hero. The palest ground on the site, and nothing in it but type —
          which is the honest treatment for a product with no surface. */}
      <section className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage:
              'radial-gradient(82% 58% at 72% -6%, color-mix(in oklch, var(--accent) 11%, transparent) 0%, transparent 64%), radial-gradient(60% 44% at 6% 96%, color-mix(in oklch, var(--fg) 5%, transparent) 0%, transparent 70%)',
          }}
        />

        <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(6rem,17vh,10rem)] pb-[clamp(3.5rem,10vh,6rem)]">
          <Eyebrow>{hero.eyebrow}</Eyebrow>
          <h1 className="mt-7 max-w-[16ch] text-[length:var(--text-3xl)] leading-[1.02]">
            {hero.headline}
          </h1>
          <p className="mt-8 max-w-[52ch] text-[length:var(--text-lg)] text-[var(--muted)]">
            {hero.sub}
          </p>
          <ConceptCta label={hero.cta} />
        </div>
      </section>

      {/* 2. The slow line, hung off a single hairline rule and set in the
          measure of a book page — not between two heavy rules like /quoin's
          and not in a dark band like /murmur's. */}
      <section
        aria-label="What a perfume actually is"
        className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[clamp(3.5rem,10vh,6rem)]"
      >
        <p className="max-w-[46ch] border-l border-[var(--rule)] pl-[clamp(1.25rem,4vw,2.5rem)] text-[length:var(--text-xl)] leading-[1.38]">
          {statement}
        </p>
      </section>

      {/* 3. The signature. */}
      {field ? (
        <section aria-labelledby="accord-heading" className="relative">
          <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-10">
            <Eyebrow>{sillage.industry}</Eyebrow>
            <h2 id="accord-heading" className="mt-6 max-w-[18ch] text-[length:var(--text-2xl)]">
              {field.heading}
            </h2>
            <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{field.body}</p>
          </div>

          <SceneMount name="sillage/accord" heavy reserve="360svh">
            {/* Server-rendered fallback: the three notes as text, which is how
                this product is sold in print anyway. */}
            <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[clamp(2rem,6vh,4rem)]">
              <ol className="grid gap-0">
                {field.notes.map((note) => (
                  <li key={note.id} className="border-t border-[var(--rule)] py-5">
                    <p className="max-w-[64ch] text-[length:var(--text-base)]">{note.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </SceneMount>
        </section>
      ) : null}

      {/* 4. The pyramid, to scale. */}
      {pyramid ? (
        <Section labelledBy="pyramid-heading" className="border-t border-[var(--rule)]">
          <h2 id="pyramid-heading" className="max-w-[18ch] text-[length:var(--text-2xl)]">
            {pyramid.heading}
          </h2>
          <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{pyramid.body}</p>
          <Pyramid tiers={pyramid.tiers} />
        </Section>
      ) : null}

      {/* 5. Nine hours. */}
      {decay ? (
        <Section labelledBy="decay-heading" className="border-t border-[var(--rule)]">
          <h2 id="decay-heading" className="text-[length:var(--text-2xl)]">
            {decay.heading}
          </h2>
          <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{decay.body}</p>
          <DecayCurve hours={decay.hours} series={decay.series} />
        </Section>
      ) : null}

      {/* 6. The index, with the four house figures stacked down its margin —
          the only stats block on the site that reads vertically. */}
      {materials ? (
        <Section labelledBy="materials-heading" className="border-t border-[var(--rule)]">
          <div className="grid gap-[clamp(1.5rem,5vw,4rem)] lg:grid-cols-[minmax(0,1fr)_14rem]">
            <div>
              <h2 id="materials-heading" className="text-[length:var(--text-2xl)]">
                {materials.heading}
              </h2>
              <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{materials.body}</p>
              <MaterialIndex items={materials.items} />
            </div>

            <div className="border-t border-[var(--rule)] pt-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-[clamp(1.5rem,3vw,2.5rem)]">
            <h3 className="sr-only">{stats.heading}</h3>
            <dl className="grid content-start gap-7">
              {stats.items.map((stat) => (
                <div key={stat.label}>
                  <dd className="text-[length:var(--text-xl)] leading-none tabular-nums">
                    {stat.value}
                    <span className="text-[length:var(--text-sm)] text-[var(--accent)]">
                      {stat.unit}
                    </span>
                  </dd>
                  <dt className="mt-2 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.12em] text-[var(--muted)] uppercase">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
            </div>
          </div>
        </Section>
      ) : null}

      {/* 7. The collection. Five rows, each one a line of type and a price —
          a bottle list, not a table. */}
      <Section labelledBy="collection-heading" className="border-t border-[var(--rule)]">
        <h2 id="collection-heading" className="text-[length:var(--text-2xl)]">
          {rows.heading}
        </h2>
        <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{rows.body}</p>

        <ul className="mt-12 grid gap-0">
          {rows.items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-[var(--rule)] py-6 last:border-b"
            >
              <span className="text-[length:var(--text-lg)]">{item.name}</span>
              <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.12em] text-[var(--muted)] uppercase">
                {item.meta} · {item.detail}
              </span>
              <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-lg)] tabular-nums">
                {item.price}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {/* 8. Close. */}
      <Section labelledBy="close-heading" className="border-t border-[var(--rule)]">
        <Eyebrow>Before the bottle</Eyebrow>
        <h2 id="close-heading" className="mt-6 max-w-[24ch] text-[length:var(--text-2xl)]">
          {close.heading}
        </h2>
        <p className="mt-5 max-w-[56ch] text-[var(--muted)]">{close.body}</p>
        <ConceptCta label={close.cta} />
      </Section>
    </>
  );
}
