import { verso, versoPage } from '@/content/experiences/verso';
import { buildMetadata } from '@/lib/seo/metadata';
import { creativeWorkJsonLd } from '@/lib/seo/jsonld';
import JsonLd from '@/components/chrome/JsonLd';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import ConceptCta from '@/components/ui/ConceptCta';

export const metadata = buildMetadata({
  title: verso.meta.title,
  description: verso.meta.description,
  path: '/verso',
});

export default function VersoPage() {
  return (
    <>
      <JsonLd data={creativeWorkJsonLd(verso)} />

      {/* 1. Masthead. The h1 is the LCP element: server-rendered text, no media
          above the fold, and in Phase 3 it is revealed by transform only. */}
      <Section defer={false} className="pt-[clamp(7rem,18vh,12rem)]">
        <Eyebrow>{verso.hero.eyebrow}</Eyebrow>
        <h1 className="mt-8 text-[length:var(--text-4xl)]">{verso.hero.headline}</h1>
        <p className="prose-measure mt-8 text-[length:var(--text-lg)]">{verso.hero.sub}</p>
        <p className="mt-6 text-[length:var(--text-sm)] text-[var(--muted)]">{verso.tagline}</p>
      </Section>

      {/* 2. The specimen. Phase 3 pins this for 180svh and drives the weight
          axis from the scroll; here it is the same content, static. */}
      <Section labelledBy="specimen-heading">
        <Eyebrow>Specimen</Eyebrow>
        <h2 id="specimen-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {versoPage.specimen.heading}
        </h2>

        <p
          className="mt-12 text-[length:var(--text-4xl)] leading-[0.9]"
          style={{ fontVariationSettings: "'wght' 500" }}
        >
          {versoPage.specimen.word}
        </p>

        <p className="prose-measure mt-12 text-[var(--muted)]">{versoPage.specimen.body}</p>

        <ul className="mt-10 grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
          {versoPage.specimen.weights.map((weight) => (
            <li key={weight.value} className="border-t border-[var(--rule)] pt-3">
              <span className="block text-[length:var(--text-lg)]">{weight.label}</span>
              <span className="text-[length:var(--text-xs)] text-[var(--muted)] tabular-nums">
                wght {weight.value}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {/* 3. Line-break choreography. Phase 3 splits this by lines after
          document.fonts.ready and wipes each line in behind a clip-path. */}
      <Section labelledBy="reading-heading">
        <Eyebrow>Text</Eyebrow>
        <h2 id="reading-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {versoPage.linebreak.heading}
        </h2>
        <p className="prose-measure mt-10 text-[length:var(--text-lg)]">
          {versoPage.linebreak.paragraph}
        </p>
      </Section>

      {/* 4. Glyph grid. Phase 3 adds a native CSS scroll-driven reveal behind
          @supports; the grid itself is the final state either way. */}
      <Section labelledBy="glyphs-heading">
        <Eyebrow>Character set</Eyebrow>
        <h2 id="glyphs-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {versoPage.glyphs.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{versoPage.glyphs.body}</p>

        <ul
          aria-label="Character set sample"
          className="mt-12 grid grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-px border border-[var(--rule)] bg-[var(--rule)]"
        >
          {[...versoPage.glyphs.sample].map((glyph, index) => (
            <li
              key={`${glyph}-${index}`}
              className="glyph flex aspect-square items-center justify-center bg-[var(--bg)] text-[length:var(--text-lg)]"
            >
              {glyph}
            </li>
          ))}
        </ul>
      </Section>

      {/* 5. Editorial spreads — built entirely in HTML and CSS, no imagery. */}
      <Section labelledBy="spreads-heading">
        <Eyebrow>In use</Eyebrow>
        <h2 id="spreads-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {versoPage.spreads.heading}
        </h2>

        <div className="mt-12 grid gap-[clamp(1.5rem,3vw,3rem)] lg:grid-cols-3">
          {versoPage.spreads.items.map((spread) => (
            <article
              key={spread.id}
              className="flex flex-col border-t-2 border-[var(--fg)] pt-5"
            >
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
        </div>
      </Section>

      {/* 6. Samples. Phase 3 turns this into <Marquee>; the samples are the
          same strings either way. */}
      <Section labelledBy="samples-heading" bleed className="mx-auto max-w-[var(--container-content)]">
        <Eyebrow>Settings</Eyebrow>
        <h2 id="samples-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {versoPage.marquee.heading}
        </h2>
        <ul className="mt-10 flex flex-col">
          {versoPage.marquee.samples.map((sample) => (
            <li
              key={sample}
              className="border-b border-[var(--rule)] py-5 text-[length:var(--text-xl)]"
            >
              {sample}
            </li>
          ))}
        </ul>
      </Section>

      {/* 7. Catalogue */}
      <Section labelledBy="catalogue-heading">
        <Eyebrow>Catalogue</Eyebrow>
        <h2 id="catalogue-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {versoPage.catalogue.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{versoPage.catalogue.body}</p>

        <table className="mt-10 w-full border-collapse text-left">
          <caption className="sr-only">Verso families and the styles each ships with</caption>
          <thead>
            <tr className="border-b border-[var(--fg)]">
              <th scope="col" className="py-3 pr-6 text-[length:var(--text-xs)] font-normal tracking-[0.14em] uppercase">
                Family
              </th>
              <th scope="col" className="py-3 text-[length:var(--text-xs)] font-normal tracking-[0.14em] uppercase">
                Styles
              </th>
            </tr>
          </thead>
          <tbody>
            {versoPage.catalogue.rows.map((row) => (
              <tr key={row.label} className="border-b border-[var(--rule)]">
                <th scope="row" className="py-4 pr-6 text-[length:var(--text-lg)] font-normal">
                  {row.label}
                </th>
                <td className="py-4 text-[length:var(--text-sm)] text-[var(--muted)]">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      {/* 8. Licensing */}
      <Section labelledBy="licensing-heading">
        <Eyebrow>Licensing</Eyebrow>
        <h2 id="licensing-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {versoPage.licensing.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{versoPage.licensing.body}</p>

        <ul className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] lg:grid-cols-3">
          {versoPage.licensing.tiers.map((tier) => (
            <li
              key={tier.name}
              className={`flex flex-col rounded-[var(--radius-card)] border p-[clamp(1.5rem,3vw,2.5rem)] ${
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
            </li>
          ))}
        </ul>
      </Section>

      {/* 9. Close */}
      <Section labelledBy="close-heading">
        <h2 id="close-heading" className="text-[length:var(--text-2xl)]">
          {versoPage.close.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{versoPage.close.body}</p>
        <ConceptCta label={versoPage.close.cta} />
      </Section>
    </>
  );
}
