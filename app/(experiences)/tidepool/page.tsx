import { tidepool, tidepoolPage } from '@/content/experiences/tidepool';
import { buildMetadata } from '@/lib/seo/metadata';
import { creativeWorkJsonLd } from '@/lib/seo/jsonld';
import JsonLd from '@/components/chrome/JsonLd';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Plate from '@/components/ui/Plate';
import ConceptCta from '@/components/ui/ConceptCta';
import RoastCurve from '@/app/(experiences)/tidepool/RoastCurve';

export const metadata = buildMetadata({
  title: tidepool.meta.title,
  description: tidepool.meta.description,
  path: '/tidepool',
});

export default function TidepoolPage() {
  return (
    <>
      <JsonLd data={creativeWorkJsonLd(tidepool)} />

      {/* 1. Hero. Phase 4 gives the three plates parallax at -0.18 / -0.08 /
          +0.06; none exceeds |0.2|. The h1 stays the LCP element. */}
      <Section defer={false} className="pt-[clamp(7rem,18vh,12rem)]">
        <Eyebrow>{tidepool.hero.eyebrow}</Eyebrow>
        <h1 className="mt-8 text-[length:var(--text-3xl)]">{tidepool.hero.headline}</h1>
        <p className="prose-measure mt-8 text-[length:var(--text-lg)] text-[var(--muted)]">
          {tidepool.hero.sub}
        </p>

        <div className="mt-16 grid gap-[clamp(0.5rem,1.5vw,1rem)] sm:grid-cols-3">
          {tidepoolPage.heroPlates.map((plate, index) => (
            <Plate key={plate.src} plate={plate} priority={index === 2} />
          ))}
        </div>
      </Section>

      {/*
        2. The journey.

        Phase 4 pins this section and translates the whole list on a single x
        transform. In Phase 1 — and under reduced motion, below 1024px, on low
        tier and with no JS — it is exactly what you see: a vertical stack of
        the same five panels, in the same order, with the same copy.
      */}
      <Section labelledBy="journey-heading">
        <Eyebrow>{tidepool.technique}</Eyebrow>
        <h2 id="journey-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {tidepoolPage.journey.heading}
        </h2>

        <ol className="mt-16 flex flex-col gap-[clamp(3rem,8vw,6rem)]">
          {tidepoolPage.journey.panels.map((panel) => (
            <li
              key={panel.id}
              id={`panel-${panel.id}`}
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
      </Section>

      {/* 3. Roast curve. The SVG's static markup is the finished curve; Phase 4
          animates it in by removing stroke, never by creating it. */}
      <Section labelledBy="curve-heading">
        <Eyebrow>Roast</Eyebrow>
        <h2 id="curve-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {tidepoolPage.curve.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{tidepoolPage.curve.body}</p>

        <div className="mt-12 overflow-x-auto">
          <RoastCurve points={tidepoolPage.curve.points} />
        </div>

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
            {tidepoolPage.curve.points.map((point) => (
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

      {/* 4. The range. Phase 4 adds Motion layout animation for filtering; the
          filters render as plain text here because a control that does not
          filter is worse than none. */}
      <Section labelledBy="range-heading">
        <Eyebrow>Coffee</Eyebrow>
        <h2 id="range-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {tidepoolPage.range.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{tidepoolPage.range.body}</p>

        <ul className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] sm:grid-cols-2 lg:grid-cols-3">
          {tidepoolPage.range.products.map((product) => (
            <li
              key={product.id}
              className="flex flex-col rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-[clamp(1.25rem,3vw,2rem)]"
            >
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--accent)] uppercase">
                {product.roast}
              </p>
              <h3 className="mt-4 text-[length:var(--text-lg)]">{product.name}</h3>
              <p className="text-[length:var(--text-xs)] text-[var(--muted)]">{product.origin}</p>
              <p className="mt-5 text-[length:var(--text-sm)]">{product.notes}</p>
              <p className="mt-auto pt-6 text-[length:var(--text-lg)] tabular-nums">{product.price}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 5. Subscription */}
      <Section labelledBy="subscription-heading">
        <Eyebrow>Subscription</Eyebrow>
        <h2 id="subscription-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {tidepoolPage.subscription.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{tidepoolPage.subscription.body}</p>

        <ul className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] lg:grid-cols-3">
          {tidepoolPage.subscription.tiers.map((tier) => (
            <li
              key={tier.name}
              className={`flex flex-col rounded-[var(--radius-card)] border bg-[var(--bg-raised)] p-[clamp(1.5rem,3vw,2.5rem)] ${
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

      {/* 6. Close */}
      <Section labelledBy="close-heading">
        <h2 id="close-heading" className="text-[length:var(--text-2xl)]">
          {tidepoolPage.close.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{tidepoolPage.close.body}</p>
        <ConceptCta label={tidepoolPage.close.cta} />
      </Section>
    </>
  );
}
