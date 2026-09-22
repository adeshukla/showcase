import { halcyon, halcyonPage } from '@/content/experiences/halcyon';
import { buildMetadata } from '@/lib/seo/metadata';
import { creativeWorkJsonLd } from '@/lib/seo/jsonld';
import JsonLd from '@/components/chrome/JsonLd';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import ConceptCta from '@/components/ui/ConceptCta';
import PipelineDiagram from '@/app/(experiences)/halcyon/PipelineDiagram';

export const metadata = buildMetadata({
  title: halcyon.meta.title,
  description: halcyon.meta.description,
  path: '/halcyon',
});

export default function HalcyonPage() {
  return (
    <>
      <JsonLd data={creativeWorkJsonLd(halcyon)} />

      {/* 1. Hero. The h1 is the LCP element. */}
      <Section defer={false} className="pt-[clamp(7rem,18vh,12rem)]">
        <Eyebrow>{halcyon.hero.eyebrow}</Eyebrow>
        <h1 className="mt-8 text-[length:var(--text-3xl)]">{halcyon.hero.headline}</h1>
        <p className="prose-measure mt-8 text-[length:var(--text-lg)] text-[var(--muted)]">
          {halcyon.hero.sub}
        </p>
        <p className="mt-10 inline-block rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] px-5 py-3 font-[family-name:var(--font-mono)] text-[length:var(--text-sm)]">
          <span aria-hidden="true" className="mr-3 text-[var(--accent)]">
            $
          </span>
          {halcyonPage.helloWorld}
        </p>
      </Section>

      {/*
        2. The pipeline.

        Phase 6 pins this for 280svh and draws the diagram in execution order.
        The SVG below is already the finished diagram — the animation removes
        stroke to reveal it, never creates it — so reduced motion, no JS and
        narrow viewports all get the complete picture for free.
      */}
      <Section labelledBy="pipeline-heading">
        <Eyebrow>{halcyon.technique}</Eyebrow>
        <h2 id="pipeline-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {halcyonPage.pipeline.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{halcyonPage.pipeline.body}</p>

        <div className="mt-12 overflow-x-auto">
          <PipelineDiagram />
        </div>

        <ol className="mt-12 grid gap-[clamp(1.5rem,3vw,2.5rem)] sm:grid-cols-2 lg:grid-cols-4">
          {halcyonPage.pipeline.stages.map((stage, index) => (
            <li key={stage.id} className="border-t border-[var(--rule)] pt-5">
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)]">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-3 text-[length:var(--text-lg)]">{stage.label}</h3>
              <p className="mt-3 text-[length:var(--text-sm)] text-[var(--muted)]">{stage.detail}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* 3. Feature triptych. Phase 6 puts a dotLottie above each heading,
          autoplay={false}, played on whileInView once. */}
      <Section labelledBy="features-heading">
        <Eyebrow>Features</Eyebrow>
        <h2 id="features-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {halcyonPage.features.heading}
        </h2>

        <ul className="mt-12 grid gap-[clamp(1.5rem,3vw,3rem)] lg:grid-cols-3">
          {halcyonPage.features.items.map((feature) => (
            <li
              key={feature.id}
              className="rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-[clamp(1.5rem,3vw,2.5rem)]"
            >
              <h3 className="text-[length:var(--text-lg)]">{feature.title}</h3>
              <p className="mt-4 text-[length:var(--text-sm)] text-[var(--muted)]">{feature.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 4. Before / after. Phase 6 makes the divider draggable via a styled
          range input; here both halves are simply shown. */}
      <Section labelledBy="comparison-heading">
        <Eyebrow>Comparison</Eyebrow>
        <h2 id="comparison-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {halcyonPage.comparison.heading}
        </h2>

        <div className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] lg:grid-cols-2">
          <figure className="rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-[clamp(1.25rem,3vw,2rem)]">
            <figcaption className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
              {halcyonPage.comparison.beforeLabel}
            </figcaption>
            <pre className="mt-5 overflow-x-auto font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] leading-relaxed text-[var(--muted)]">
              {halcyonPage.comparison.before.join('\n')}
            </pre>
          </figure>

          <figure className="rounded-[var(--radius-card)] border border-[var(--accent)] bg-[var(--bg-raised)] p-[clamp(1.25rem,3vw,2rem)]">
            <figcaption className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--accent)] uppercase">
              {halcyonPage.comparison.afterLabel}
            </figcaption>
            <ul className="mt-5 flex flex-col gap-3 text-[length:var(--text-sm)]">
              {halcyonPage.comparison.after.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </figure>
        </div>
      </Section>

      {/* 5. Integrations. Every mark here is invented. */}
      <Section labelledBy="integrations-heading">
        <Eyebrow>Integrations</Eyebrow>
        <h2 id="integrations-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {halcyonPage.integrations.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{halcyonPage.integrations.body}</p>

        <ul className="mt-12 grid grid-cols-2 gap-px border border-[var(--rule)] bg-[var(--rule)] sm:grid-cols-3 lg:grid-cols-6">
          {halcyonPage.integrations.items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col items-center gap-2 bg-[var(--bg)] px-4 py-8 text-center"
            >
              <span
                aria-hidden="true"
                className="block size-6 rounded-sm border border-[var(--accent)]"
              />
              <span className="text-[length:var(--text-sm)]">{item.name}</span>
              <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)]">
                {item.note}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {/* 6. The boring details */}
      <Section labelledBy="specs-heading">
        <Eyebrow>Details</Eyebrow>
        <h2 id="specs-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {halcyonPage.specs.heading}
        </h2>

        <dl className="mt-10 grid gap-x-[clamp(1rem,3vw,3rem)] sm:grid-cols-[12rem_1fr]">
          {halcyonPage.specs.rows.map((row) => (
            <div key={row.label} className="contents">
              <dt className="border-t border-[var(--rule)] py-4 text-[length:var(--text-xs)] tracking-[0.12em] text-[var(--muted)] uppercase">
                {row.label}
              </dt>
              <dd className="border-t border-[var(--rule)] py-4 text-[length:var(--text-sm)] max-sm:border-t-0 max-sm:pt-0">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* 7. Pricing */}
      <Section labelledBy="pricing-heading">
        <Eyebrow>Pricing</Eyebrow>
        <h2 id="pricing-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {halcyonPage.pricing.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{halcyonPage.pricing.body}</p>

        <ul className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] lg:grid-cols-3">
          {halcyonPage.pricing.tiers.map((tier) => (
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

      {/* 8. Close */}
      <Section labelledBy="close-heading">
        <h2 id="close-heading" className="text-[length:var(--text-2xl)]">
          {halcyonPage.close.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{halcyonPage.close.body}</p>
        <ConceptCta label={halcyonPage.close.cta} />
      </Section>
    </>
  );
}
