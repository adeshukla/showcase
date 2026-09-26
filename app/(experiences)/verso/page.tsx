import { verso, versoPage } from '@/content/experiences/verso';
import { buildMetadata } from '@/lib/seo/metadata';
import { creativeWorkJsonLd } from '@/lib/seo/jsonld';
import JsonLd from '@/components/chrome/JsonLd';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import ConceptCta from '@/components/ui/ConceptCta';
import SplitLines from '@/components/primitives/SplitLines';
import Reveal from '@/components/primitives/Reveal';
import Marquee from '@/components/primitives/Marquee';
import SpecimenScene from '@/app/(experiences)/verso/scenes/SpecimenScene';
import SizeRamp from '@/app/(experiences)/verso/SizeRamp';

export const metadata = buildMetadata({
  title: verso.meta.title,
  description: verso.meta.description,
  path: '/verso',
});

/** `U+0041` for "A". Shown on hover in the glyph grid. */
const codePoint = (glyph: string) =>
  `U+${(glyph.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')}`;

/**
 * Verso — kinetic typography.
 *
 * Techniques on this page (two maximum, CLAUDE.md §2.7):
 *   1. Kinetic type — SplitText masthead, pinned weight axis, line choreography.
 *   2. Native CSS scroll-driven reveal — the glyph grid, zero JavaScript.
 * Reveal and Marquee are house primitives, not techniques.
 *
 * Every string on this page is in the server HTML. Scenes only move it.
 *
 * Sections 2 and 3 opt out of `content-visibility: auto`: they hold scroll-
 * triggered work, and a skipped section's placeholder height would put every
 * trigger below it in the wrong place until it happened to render.
 */
export default function VersoPage() {
  const { specimen, linebreak, glyphs, spreads, marquee, catalogue, licensing, close } = versoPage;

  return (
    <>
      <JsonLd data={creativeWorkJsonLd(verso)} />

      {/* 1. Masthead. The h1 is the LCP element. It paints unsplit and visible
          from the server; the characters are split only after the webfont has
          loaded, then rise out of their line mask. Transform only — the LCP
          element is never animated from opacity 0. */}
      <Section className="pt-[clamp(7rem,18vh,12rem)]">
        <Eyebrow>{verso.hero.eyebrow}</Eyebrow>
        <SplitLines
          as="h1"
          by="chars"
          stagger={0.03}
          // On a slow connection GSAP can land after the reader has been looking
          // at "Verso" for a while. Past 1.5 s it stays still rather than
          // vanishing to make an entrance.
          maxDelay={1500}
          className="mt-8 text-[length:var(--text-4xl)]"
        >
          {verso.hero.headline}
        </SplitLines>
        {/* Deliberately NOT split. This paragraph is the largest text block
            above the fold, so it is the page's LCP element: hiding its lines
            in masks until the reveal finished moved LCP from ~2.4 s to 3.1 s+.
            The masthead keeps its character reveal; this stays still.
            docs/DECISIONS.md, 2026-09-22. */}
        <p className="prose-measure mt-8 text-[length:var(--text-lg)]">{verso.hero.sub}</p>
        <p className="mt-6 text-[length:var(--text-sm)] text-[var(--muted)]">{verso.tagline}</p>
      </Section>

      {verso.ramp ? (
        <Section labelledBy="ramp-heading">
          <h2 id="ramp-heading" className="text-[length:var(--text-2xl)]">
            {verso.ramp.heading}
          </h2>
          <p className="prose-measure mt-5 text-[var(--muted)]">{verso.ramp.body}</p>
          <SizeRamp rows={verso.ramp.rows} className="mt-12" />
        </Section>
      ) : null}

      {/* 2. The specimen — pinned for 180svh; the scroll drives the weight axis. */}
      <Section labelledBy="specimen-heading">
        <Eyebrow>Specimen</Eyebrow>
        <h2 id="specimen-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {specimen.heading}
        </h2>

        <SpecimenScene
          word={specimen.word}
          min={specimen.axis.min}
          max={specimen.axis.max}
          rest={specimen.axis.rest}
        />

        <p className="prose-measure text-[var(--muted)]">{specimen.body}</p>

        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.05}
          className="mt-10 grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3 lg:grid-cols-6"
        >
          {specimen.weights.map((weight) => (
            <span key={weight.value} className="block border-t border-[var(--rule)] pt-3">
              <span className="block text-[length:var(--text-lg)]">{weight.label}</span>
              <span className="text-[length:var(--text-xs)] text-[var(--muted)] tabular-nums">
                wght {weight.value}
              </span>
            </span>
          ))}
        </Reveal>
      </Section>

      {/* 3. Line-break choreography. Split by lines after fonts load, re-split
          on width change, each line rising from its own mask 80ms apart. */}
      <Section labelledBy="reading-heading">
        <Eyebrow>Text</Eyebrow>
        <h2 id="reading-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {linebreak.heading}
        </h2>
        <SplitLines stagger={0.08} className="prose-measure mt-10 text-[length:var(--text-lg)]">
          {linebreak.paragraph}
        </SplitLines>
      </Section>

      {/* 4. Glyph grid — native CSS scroll-driven reveal behind @supports.
          Firefox stable, and reduced motion, get the finished grid. */}
      <Section labelledBy="glyphs-heading">
        <Eyebrow>Character set</Eyebrow>
        <h2 id="glyphs-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {glyphs.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{glyphs.body}</p>

        <ul
          aria-label="Character set sample"
          // Borders on the cells, not a gap over a coloured background: with the
          // background trick, the empty cells of the last row showed as a grey
          // block.
          className="mt-12 grid grid-cols-[repeat(auto-fill,minmax(3.75rem,1fr))] border-t border-l border-[var(--rule)]"
        >
          {[...glyphs.sample].map((glyph, index) => (
            <li
              key={`${glyph}-${index}`}
              className="glyph-cell relative flex aspect-square items-center justify-center border-r border-b border-[var(--rule)]"
            >
              <span className="glyph-char block text-[length:var(--text-xl)] leading-none">
                {glyph}
              </span>
              <span
                aria-hidden="true"
                className="glyph-code absolute bottom-1 font-[family-name:var(--font-mono)] text-[0.6rem] text-[var(--muted)]"
              >
                {codePoint(glyph)}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {/* 5. Editorial spreads — HTML and CSS only, revealed behind a mask. */}
      <Section labelledBy="spreads-heading">
        <Eyebrow>In use</Eyebrow>
        <h2 id="spreads-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {spreads.heading}
        </h2>

        <Reveal
          variant="mask"
          stagger={0.08}
          className="mt-12 grid gap-[clamp(1.5rem,3vw,3rem)] lg:grid-cols-3"
        >
          {spreads.items.map((spread) => (
            <article key={spread.id} className="flex h-full flex-col border-t-2 border-[var(--fg)] pt-5">
              <p className="text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
                {spread.kicker}
              </p>
              <h3 className="mt-4 text-[length:var(--text-xl)]">{spread.headline}</h3>
              <p className="mt-4 text-[length:var(--text-sm)] text-[var(--muted)]">
                {spread.standfirst}
              </p>
              <p className="mt-auto pt-8 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)]">
                {spread.size}
              </p>
            </article>
          ))}
        </Reveal>
      </Section>

      {/* 6. Sample settings, as a marquee. Pauses offscreen, on hover and on
          focus; under reduced motion it wraps so every sample is readable. */}
      <section aria-labelledby="samples-heading" className="py-[var(--spacing-section)]">
        <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
          <Eyebrow>Settings</Eyebrow>
          <h2 id="samples-heading" className="mt-6 text-[length:var(--text-2xl)]">
            {marquee.heading}
          </h2>
        </div>
        <Marquee
          label="Sample settings"
          speed={50}
          className="mt-10 overflow-hidden border-y border-[var(--rule)] py-6"
        >
          {marquee.samples.map((sample) => (
            <span
              key={sample}
              className="px-[clamp(1.5rem,4vw,3.5rem)] font-[family-name:var(--font-display)] text-[length:var(--text-xl)] whitespace-nowrap"
            >
              {sample}
              <span aria-hidden="true" className="ml-[clamp(1.5rem,4vw,3.5rem)] text-[var(--accent)]">
                ✦
              </span>
            </span>
          ))}
        </Marquee>
      </section>

      {/* 7. Catalogue */}
      <Section labelledBy="catalogue-heading">
        <Eyebrow>Catalogue</Eyebrow>
        <h2 id="catalogue-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {catalogue.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{catalogue.body}</p>

        <Reveal variant="fade" className="mt-10">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Verso families and the styles each ships with</caption>
            <thead>
              <tr className="border-b border-[var(--fg)]">
                <th
                  scope="col"
                  className="py-3 pr-6 text-[length:var(--text-xs)] font-normal tracking-[0.14em] uppercase"
                >
                  Family
                </th>
                <th
                  scope="col"
                  className="py-3 text-[length:var(--text-xs)] font-normal tracking-[0.14em] uppercase"
                >
                  Styles
                </th>
              </tr>
            </thead>
            <tbody>
              {catalogue.rows.map((row) => (
                <tr key={row.label} className="border-b border-[var(--rule)]">
                  <th scope="row" className="py-4 pr-6 text-[length:var(--text-lg)] font-normal">
                    {row.label}
                  </th>
                  <td className="py-4 text-[length:var(--text-sm)] text-[var(--muted)]">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </Section>

      {/* 8. Licensing */}
      <Section labelledBy="licensing-heading">
        <Eyebrow>Licensing</Eyebrow>
        <h2 id="licensing-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {licensing.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{licensing.body}</p>

        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.06}
          className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] lg:grid-cols-3"
        >
          {licensing.tiers.map((tier) => (
            <div
              key={tier.name}
              className={`flex h-full flex-col rounded-[var(--radius-card)] border p-[clamp(1.5rem,3vw,2.5rem)] ${
                tier.highlighted ? 'border-[var(--accent)]' : 'border-[var(--rule)]'
              }`}
            >
              <h3 className="text-[length:var(--text-lg)]">{tier.name}</h3>
              <p className="mt-4 text-[length:var(--text-xl)] tabular-nums">{tier.price}</p>
              <p className="text-[length:var(--text-xs)] text-[var(--muted)]">{tier.note}</p>
              <ul className="mt-6 flex flex-col gap-2 text-[length:var(--text-sm)] text-[var(--muted)]">
                {tier.features.map((feature) => (
                  <li key={feature} className="border-t border-[var(--rule)] pt-2">
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Reveal>
      </Section>

      {/* 9. Close */}
      <Section labelledBy="close-heading">
        <h2 id="close-heading" className="text-[length:var(--text-2xl)]">
          {close.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{close.body}</p>
        <ConceptCta label={close.cta} />
      </Section>
    </>
  );
}
