import { tidepool, tidepoolPage } from '@/content/experiences/tidepool';
import { buildMetadata } from '@/lib/seo/metadata';
import { creativeWorkJsonLd } from '@/lib/seo/jsonld';
import JsonLd from '@/components/chrome/JsonLd';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Plate from '@/components/ui/Plate';
import ConceptCta from '@/components/ui/ConceptCta';
import Reveal from '@/components/primitives/Reveal';
import RoastCurve from '@/app/(experiences)/tidepool/RoastCurve';
import HeroLandscape from '@/app/(experiences)/tidepool/scenes/HeroLandscape';
import JourneyTrack from '@/app/(experiences)/tidepool/scenes/JourneyTrack';
import RangeFilter from '@/app/(experiences)/tidepool/scenes/RangeFilter';

export const metadata = buildMetadata({
  title: tidepool.meta.title,
  description: tidepool.meta.description,
  path: '/tidepool',
});

/**
 * Tidepool — horizontal scroll and parallax.
 *
 * Techniques on this page (two maximum, CLAUDE.md §2.7):
 *   1. The pinned horizontal journey — one transform on one element.
 *   2. Layered parallax in the hero.
 * The roast-curve draw-in, the filter and the tilt are house primitives.
 *
 * The journey section opts out of `content-visibility: auto`: it pins, and a
 * skipped section's placeholder height would misplace every trigger below it.
 */
export default function TidepoolPage() {
  const { journey, curve, range, subscription, close } = tidepoolPage;

  return (
    <>
      <JsonLd data={creativeWorkJsonLd(tidepool)} />

      {/* 1. Hero. The h1 is the LCP element; the landscape below it is three
          parallax layers at -0.18 / -0.08 / +0.06. */}
      <Section defer={false} className="pt-[clamp(7rem,18vh,12rem)]">
        <Eyebrow>{tidepool.hero.eyebrow}</Eyebrow>
        <h1 className="mt-8 text-[length:var(--text-3xl)]">{tidepool.hero.headline}</h1>
        <p className="prose-measure mt-8 text-[length:var(--text-lg)] text-[var(--muted)]">
          {tidepool.hero.sub}
        </p>
        <HeroLandscape />
      </Section>

      {/* 2. The journey. Server-rendered as a vertical stack; JourneyTrack turns
          it into a pinned horizontal track only where that is allowed. */}
      <section aria-labelledby="journey-heading" className="py-[var(--spacing-section)]">
        <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
          <Eyebrow>{tidepool.technique}</Eyebrow>
          <h2 id="journey-heading" className="mt-6 text-[length:var(--text-2xl)]">
            {journey.heading}
          </h2>
        </div>

        <div className="mt-16">
          <JourneyTrack labels={journey.panels.map((p) => p.label)}>
            <ol className="journey-list mx-auto flex max-w-[var(--container-content)] flex-col gap-[clamp(3rem,8vw,6rem)] px-[var(--spacing-gutter)]">
              {journey.panels.map((panel) => (
                <li
                  key={panel.id}
                  id={`panel-${panel.id}`}
                  data-panel
                  className="grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-2 lg:items-center"
                >
                  <div>
                    <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)]">
                      {panel.index} — {panel.label}
                    </p>
                    <h3 className="mt-4 text-[length:var(--text-xl)]">{panel.heading}</h3>
                    <p className="prose-measure mt-5 text-[var(--muted)]">{panel.body}</p>
                  </div>
                  <Plate plate={panel.plate} className="max-w-md lg:max-w-none" />
                </li>
              ))}
            </ol>
          </JourneyTrack>
        </div>
      </section>

      {/* 3. Roast curve — the line draws itself as it enters; each mark appears
          as the line reaches it. The SVG is the finished chart in the HTML. */}
      <Section labelledBy="curve-heading">
        <Eyebrow>Roast</Eyebrow>
        <h2 id="curve-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {curve.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{curve.body}</p>

        <Reveal variant="draw" className="mt-12 overflow-x-auto">
          <RoastCurve points={curve.points} />
        </Reveal>

        <table className="mt-10 w-full border-collapse text-left">
          <caption className="sr-only">Roast log for Huila washed, batch 219</caption>
          <thead>
            <tr className="border-b border-[var(--fg)]">
              <th scope="col" className="py-3 pr-6 text-[length:var(--text-xs)] font-normal tracking-[0.14em] uppercase">
                Time
              </th>
              <th scope="col" className="py-3 pr-6 text-[length:var(--text-xs)] font-normal tracking-[0.14em] uppercase">
                Bean temp
              </th>
              <th scope="col" className="py-3 text-[length:var(--text-xs)] font-normal tracking-[0.14em] uppercase">
                Event
              </th>
            </tr>
          </thead>
          <tbody>
            {curve.points.map((point) => (
              <tr key={point.time} className="border-b border-[var(--rule)]">
                <th scope="row" className="py-3 pr-6 font-normal tabular-nums">
                  {point.time}
                </th>
                <td className="py-3 pr-6 tabular-nums">{point.temp}</td>
                <td className="py-3 text-[var(--muted)]">{point.label}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      {/* 4. The range — filtering re-flows the grid with a native FLIP. */}
      <Section labelledBy="range-heading">
        <Eyebrow>Coffee</Eyebrow>
        <h2 id="range-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {range.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{range.body}</p>
        <RangeFilter filters={range.filters} products={range.products} />
      </Section>

      {/* 5. Subscription */}
      <Section labelledBy="subscription-heading">
        <Eyebrow>Subscription</Eyebrow>
        <h2 id="subscription-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {subscription.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{subscription.body}</p>

        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.07}
          className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] lg:grid-cols-3"
        >
          {subscription.tiers.map((tier) => (
            <div
              key={tier.name}
              className={`flex h-full flex-col rounded-[var(--radius-card)] border bg-[var(--bg-raised)] p-[clamp(1.5rem,3vw,2.5rem)] ${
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

      {/* 6. Close */}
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
