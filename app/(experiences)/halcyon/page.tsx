import { halcyon, halcyonPage } from '@/content/experiences/halcyon';
import { buildMetadata } from '@/lib/seo/metadata';
import { creativeWorkJsonLd } from '@/lib/seo/jsonld';
import JsonLd from '@/components/chrome/JsonLd';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import ConceptCta from '@/components/ui/ConceptCta';
import Reveal from '@/components/primitives/Reveal';
import PipelineDiagram from '@/app/(experiences)/halcyon/PipelineDiagram';
import FeatureIcon from '@/app/(experiences)/halcyon/FeatureIcon';
import PipelineScene from '@/app/(experiences)/halcyon/scenes/PipelineScene';
import BeforeAfter from '@/app/(experiences)/halcyon/scenes/BeforeAfter';
import Readout from '@/app/(experiences)/halcyon/Readout';
import WaitChart from '@/app/(experiences)/halcyon/WaitChart';
import { stripMarks } from '@/lib/utils/marks';

export const metadata = buildMetadata({
  title: halcyon.meta.title,
  description: halcyon.meta.description,
  path: '/halcyon',
});

/**
 * Halcyon — SVG storytelling.
 *
 * Techniques on this page (two maximum, CLAUDE.md §2.7):
 *   1. The pinned pipeline that draws itself in execution order (DrawSVG-style
 *      stroke offsets, MotionPath dot, MorphSVG state node).
 *   2. Drawn SVG micro-animations — the hero trace and the feature icons,
 *      standing in for the brief's dotLottie pieces.
 *
 * The pipeline section opts out of `content-visibility: auto` because it pins.
 */
export default function HalcyonPage() {
  const { pipeline, features, comparison, integrations, specs, pricing, close } = halcyonPage;

  return (
    <>
      <JsonLd data={creativeWorkJsonLd(halcyon)} />

      {/* 1. Hero. The h1 is the LCP element. The circuit trace beside it draws
          itself once on load — CSS only, decorative. */}
      <Section className="relative pt-[clamp(7rem,18vh,12rem)]">
        <svg
          aria-hidden="true"
          viewBox="0 0 400 300"
          className="hero-trace pointer-events-none absolute top-[clamp(7rem,18vh,12rem)] right-[var(--spacing-gutter)] hidden w-[32%] max-w-md lg:block"
        >
          {[
            'M10 60 H150 L190 100 H390',
            'M10 150 H80 L120 190 H260 L300 150 H390',
            'M10 240 H200 L240 200 H390',
          ].map((d, index) => (
            <path
              key={d}
              d={d}
              pathLength={1}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity={0.55}
              style={{ ['--trace-delay' as string]: `${0.15 + index * 0.15}s` }}
            />
          ))}
          {[
            [150, 60],
            [260, 190],
            [200, 240],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill="var(--accent)" opacity={0.7} />
          ))}
        </svg>

        <div className="relative lg:max-w-[62%]">
          <Eyebrow>{halcyon.hero.eyebrow}</Eyebrow>
          <h1 className="mt-8 text-[length:var(--text-3xl)]">{stripMarks(halcyon.hero.headline)}</h1>
          <p className="prose-measure mt-8 text-[length:var(--text-lg)] text-[var(--muted)]">
            {halcyon.hero.sub}
          </p>
          <p className="mt-10 inline-block rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] px-5 py-3 font-[family-name:var(--font-mono)] text-[length:var(--text-sm)]">
            <span aria-hidden="true" className="mr-3 text-[var(--accent)]">
              $
            </span>
            {halcyonPage.helloWorld}
          </p>
        </div>
      </Section>

      {halcyon.readout ? (
        <section aria-label="Why the diagram comes first" className="py-[clamp(4rem,12vh,7rem)]">
          <Readout command={halcyon.readout.command} lines={halcyon.readout.lines} />
        </section>
      ) : null}

      {/* 2. The pipeline — pinned for 280svh on desktop; the diagram draws itself
          in execution order. Everywhere else it is the finished diagram. */}
      <Section labelledBy="pipeline-heading">
        <Eyebrow>{halcyon.technique}</Eyebrow>
        <h2 id="pipeline-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {pipeline.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{pipeline.body}</p>

        {/* Full bleed, and out past the container. The diagram is the one thing
            this page exists to show and it was rendering at half the width of
            a stage a viewport tall, which is what made the section read as
            three screens of empty black with a small drawing in it. */}
        <div className="mt-12 -mx-[var(--spacing-gutter)] lg:-mx-[max(0px,calc((100vw-var(--container-content))/-2))]">
          <PipelineScene>
            <PipelineDiagram />
          </PipelineScene>
        </div>

        <Reveal
          as="ol"
          itemAs="li"
          stagger={0.06}
          className="mt-12 grid gap-[clamp(1.5rem,3vw,2.5rem)] sm:grid-cols-2 lg:grid-cols-4"
        >
          {pipeline.stages.map((stage, index) => (
            <div key={stage.id} className="border-t border-[var(--rule)] pt-5">
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)]">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-3 text-[length:var(--text-lg)]">{stage.label}</h3>
              <p className="mt-3 text-[length:var(--text-sm)] text-[var(--muted)]">{stage.detail}</p>
            </div>
          ))}
        </Reveal>
      </Section>

      {halcyon.waits ? (
        <WaitChart
          headingId="waits-heading"
          heading={halcyon.waits.heading}
          body={halcyon.waits.body}
          total={halcyon.waits.total}
          bars={halcyon.waits.bars}
        />
      ) : null}

      {/* 3. Feature triptych — each icon draws itself once as its card enters. */}
      <Section labelledBy="features-heading">
        <Eyebrow>Features</Eyebrow>
        <h2 id="features-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {features.heading}
        </h2>

        <ul className="mt-12 grid gap-[clamp(1.5rem,3vw,3rem)] lg:grid-cols-3">
          {features.items.map((feature) => (
            <li
              key={feature.id}
              className="rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-[clamp(1.5rem,3vw,2.5rem)]"
            >
              <Reveal variant="draw">
                <FeatureIcon name={feature.id} />
              </Reveal>
              <h3 className="mt-6 text-[length:var(--text-lg)]">{feature.title}</h3>
              <p className="mt-4 text-[length:var(--text-sm)] text-[var(--muted)]">{feature.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 4. Before / after — a draggable, keyboard-operable divider on tablet and
          up; the two panels stacked below that. */}
      <Section labelledBy="comparison-heading">
        <Eyebrow>Comparison</Eyebrow>
        <h2 id="comparison-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {comparison.heading}
        </h2>
        <BeforeAfter
          beforeLabel={comparison.beforeLabel}
          afterLabel={comparison.afterLabel}
          before={comparison.before}
          after={comparison.after}
        />
      </Section>

      {/* 5. Integrations — native CSS scroll-driven entrance. Every mark here is
          invented. */}
      <Section labelledBy="integrations-heading">
        <Eyebrow>Integrations</Eyebrow>
        <h2 id="integrations-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {integrations.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{integrations.body}</p>

        <ul className="mt-12 grid grid-cols-2 border-t border-l border-[var(--rule)] sm:grid-cols-3 lg:grid-cols-6">
          {integrations.items.map((item) => (
            <li
              key={item.id}
              className="scroll-in lift flex flex-col items-center gap-2 border-r border-b border-[var(--rule)] px-4 py-8 text-center"
            >
              <span aria-hidden="true" className="block size-6 rounded-sm border border-[var(--accent)]" />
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
          {specs.heading}
        </h2>

        <dl className="mt-10 grid gap-x-[clamp(1rem,3vw,3rem)] sm:grid-cols-[12rem_1fr]">
          {specs.rows.map((row) => (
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
          {pricing.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{pricing.body}</p>

        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.07}
          className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] lg:grid-cols-3"
        >
          {pricing.tiers.map((tier) => (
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

      {/* 8. Close */}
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
