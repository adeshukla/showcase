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
import JourneyTrack from '@/app/(experiences)/tidepool/scenes/JourneyTrack';
import SceneMount from '@/components/scenes/SceneMount';
import Parallax from '@/components/primitives/Parallax';
import Image from 'next/image';
import AmbientVideo from '@/app/(experiences)/tidepool/scenes/AmbientVideo';
import RangeFilter from '@/app/(experiences)/tidepool/scenes/RangeFilter';
import FlavourWheel from '@/app/(experiences)/tidepool/FlavourWheel';
import Statement from '@/components/ui/Statement';
import Marked from '@/components/ui/Marked';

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
  const { journey, curve, range, cupping, subscription, close } = tidepoolPage;

  return (
    <>
      <JsonLd data={creativeWorkJsonLd(tidepool)} />

      {/* 1. Hero — full-bleed photography, the headline over a scrim. The image
          is the LCP element and is marked priority; the parallax is on the
          picture only, and stops entirely under reduced motion. */}
      <section className="relative isolate flex min-h-[62svh] items-end overflow-hidden sm:min-h-[78svh] lg:min-h-[86svh]">
        <Parallax speed={0.06} clamp className="absolute inset-0 -z-10" layerClassName="absolute inset-0">
          <Image
            src={tidepoolPage.hero.plate.src}
            alt={tidepoolPage.hero.plate.alt}
            fill
            priority
            sizes="100vw"
            className="scale-105 object-cover object-center"
          />
        </Parallax>
        {/* Text never sits on raw photography (docs/03-design-system.md §8). */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              'linear-gradient(0deg, var(--bg) 20%, color-mix(in oklch, var(--bg) 93%, transparent) 40%, color-mix(in oklch, var(--bg) 52%, transparent) 62%, transparent 86%)',
          }}
        />

        {/* `pt` clears the fixed back-link, which the eyebrow was sitting under
            on a short phone hero. */}
        <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[6.5rem] pb-[clamp(3rem,8vh,6rem)]">
          {/* Over photography the muted tone drops below 4.5:1, so the eyebrow
              takes the foreground colour here. */}
          <Eyebrow className="text-[var(--fg)]">{tidepool.hero.eyebrow}</Eyebrow>
          <h1 className="mt-6 text-[length:var(--text-3xl)]"><Marked>{tidepool.hero.headline}</Marked></h1>
          <p className="prose-measure mt-6 text-[length:var(--text-lg)]">{tidepool.hero.sub}</p>
        </div>
      </section>

      <Statement label="Behind the tasting note">{tidepool.statement ?? ''}</Statement>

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

      {/* 3. The roast, scrubbed. Real footage of the drum, decoded to frames and
          drawn to a canvas the scroll drives — on phones too, against the 800px
          frame set. On low tier and under reduced motion this is the poster and
          the captions instead. */}
      <Section labelledBy="roast-heading" className="pb-12">
        <Eyebrow>Video, frame by frame</Eyebrow>
        <h2 id="roast-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {tidepoolPage.roastSequence.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{tidepoolPage.roastSequence.body}</p>
      </Section>

      <SceneMount name="tidepool/roast" heavy>
        <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[var(--spacing-section)]">
          <Plate plate={tidepoolPage.roastSequence.poster} />
          <ol className="mt-10 grid gap-[clamp(1.5rem,3vw,3rem)] lg:grid-cols-3">
            {tidepoolPage.roastSequence.captions.map((caption, index) => (
              <li key={caption.id} className="border-t border-[var(--rule)] pt-5">
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)]">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <p className="mt-4 text-[length:var(--text-sm)]">{caption.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </SceneMount>

      {/* 4. Roast curve — the line draws itself as it enters; each mark appears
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

      {/* The score sheet behind the tasting notes. One radar shape is pulled
          into the next as you move down the table — an SVG `points` attribute
          is not an animatable CSS property, so the vertices are interpolated by
          hand, which is what makes it read as one shape changing rather than as
          six charts being swapped. ./FlavourWheel.tsx */}
      <Section labelledBy="cupping-heading">
        <Eyebrow>Cupping</Eyebrow>
        <h2 id="cupping-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {cupping.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{cupping.body}</p>
        <FlavourWheel axes={cupping.axes} products={range.products} scores={cupping.scores} />
      </Section>

      {/* A real <video>, placed with the coffee it belongs to rather than
          straight after the scrubbed sequence: different footage, muted,
          inline, preload=none behind a poster, paused offscreen, and never
          fetched at all under reduced motion. */}
      <Section labelledBy="ambient-heading">
        <div className="grid items-center gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-[1fr_1.2fr]">
          <div>
            <Eyebrow>The roastery</Eyebrow>
            <h2 id="ambient-heading" className="mt-6 text-[length:var(--text-2xl)]">
              {tidepoolPage.ambient.heading}
            </h2>
            <p className="prose-measure mt-6 text-[var(--muted)]">{tidepoolPage.ambient.body}</p>
          </div>
          <AmbientVideo
            webm={tidepoolPage.ambient.webm}
            mp4={tidepoolPage.ambient.mp4}
            poster={tidepoolPage.ambient.poster}
            label={tidepoolPage.ambient.label}
          />
        </div>
      </Section>

      {/* 6. Subscription */}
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

      {/* 7. Close */}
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
