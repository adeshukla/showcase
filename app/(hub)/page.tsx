import { Fragment } from 'react';
import Link from 'next/link';
import { experiences } from '@/content';
import { verticals } from '@/content/verticals';
import { site } from '@/content/site';
import { buildMetadata } from '@/lib/seo/metadata';
import { websiteJsonLd } from '@/lib/seo/jsonld';
import JsonLd from '@/components/chrome/JsonLd';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import ShaderFieldMount from '@/components/scenes/ShaderFieldMount';
import Reveal from '@/components/primitives/Reveal';
import Magnetic from '@/components/primitives/Magnetic';
import TiltCard from '@/components/primitives/TiltCard';
import ScrubText from '@/components/primitives/ScrubText';
import { stripMarks } from '@/lib/utils/marks';

export const metadata = buildMetadata({
  title: site.name,
  description: site.description,
  path: '/',
});

/** Re-measured against the deployment; worst of the twelve routes. Updated per
 *  release (docs/DECISIONS.md). */
const measured = [
  { label: 'Largest Contentful Paint', value: '2.47 s', note: 'budget 2.5 s' },
  { label: 'Total Blocking Time', value: '106 ms', note: 'budget 200 ms' },
  { label: 'Cumulative Layout Shift', value: '0.000', note: 'budget 0.1' },
  { label: 'Route JavaScript', value: '189 KB', note: 'budget 220 KB' },
];

export default function HubPage() {
  return (
    <>
      <JsonLd data={websiteJsonLd()} />

      {/* 1. Statement, over a live shader field.
          The h1 is still the LCP element — server-rendered text, and the canvas
          behind it is painted after hydration over a CSS gradient that is
          already the right colour, so nothing above the fold waits on WebGL.
          components/scenes/ShaderField.tsx. */}
      <section className="relative isolate overflow-hidden">
        {/* The gradient is the real background. The canvas draws over it and
            simply is not there on a low-tier device or without WebGL2. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              'radial-gradient(120% 90% at 18% 8%, color-mix(in oklch, var(--accent) 16%, var(--bg)) 0%, var(--bg) 58%)',
          }}
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <ShaderFieldMount />
        </div>

        {/* The field is busiest on the right, and the copy is on the left.
            Ground the text column so it never sits on the marble: contrast is
            not negotiable against decoration. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              'linear-gradient(100deg, var(--bg) 0%, color-mix(in oklch, var(--bg) 88%, transparent) 38%, color-mix(in oklch, var(--bg) 30%, transparent) 62%, transparent 82%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-32"
          style={{ background: 'linear-gradient(0deg, var(--bg), transparent)' }}
        />

        <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(5rem,15vh,10rem)] pb-[clamp(4rem,10vh,7rem)]">
        <Eyebrow>{site.shortName}</Eyebrow>
        {/* text-2xl below sm: Unbounded is wide enough that "performance" at the
            3xl minimum overflows a 360px screen. tests/layout.spec.ts. */}
        <h1 className="mt-6 text-[length:var(--text-2xl)] sm:text-[length:var(--text-3xl)]">
          Twelve landing pages. Twelve techniques. One performance budget.
        </h1>
        <p className="prose-measure mt-8 text-[length:var(--text-lg)] text-[var(--muted)]">
          {site.description}
        </p>
        <p className="prose-measure mt-6 text-[length:var(--text-sm)] text-[var(--muted)]">
          Every brand below is invented. The engineering is not — each page is a real answer to a
          real problem: scrub a frame sequence without stalling the main thread, pin a horizontal
          track that survives a resize, split type without breaking a screen reader. Built by{' '}
          <Magnetic strength={6}>
            <a className="text-[var(--fg)] underline underline-offset-4" href={site.author.url}>
              {site.author.name}
            </a>
          </Magnetic>
          .
        </p>
        </div>
      </section>

      <section
        aria-label="How this site is judged"
        className="mx-auto w-full max-w-[62rem] px-[var(--spacing-gutter)] py-[clamp(4.5rem,15vh,9rem)]"
      >
        <ScrubText className="mx-auto max-w-[min(38rem,100%)] text-center text-[length:var(--text-xl)] leading-[1.3]">
          {site.statement}
        </ScrubText>
      </section>

      {/* 2. The five cards. Each carries its own brand theme, so the hub reads as
          a swatch set of the five worlds inside. Phase 8 adds the hover preview
          video and the shared-element transition. */}
      <Section labelledBy="experiences-heading">
        <h2 id="experiences-heading" className="sr-only">
          Experiences
        </h2>

        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.06}
          className="grid gap-[clamp(1rem,2vw,2rem)] sm:grid-cols-2"
        >
          {experiences.map((experience) => {
            const card = (
              <>
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
                  {experience.technique}
                </p>
                <h3 className="mt-5 text-[length:var(--text-xl)]">{experience.brand}</h3>
                <p className="mt-3 text-[length:var(--text-sm)] text-[var(--muted)]">
                  {experience.tagline}
                </p>
                <p className="mt-8 text-[length:var(--text-xs)] text-[var(--muted)]">
                  {experience.hero.eyebrow}
                </p>
              </>
            );

            return (
              <div key={experience.slug} className={`theme-${experience.theme} h-full`}>
                {experience.status === 'live' ? (
                  <TiltCard className="h-full overflow-hidden rounded-[var(--radius-card)]">
                    <Link
                      href={`/${experience.slug}`}
                      className="block h-full rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg)] p-[clamp(1.5rem,3vw,2.75rem)] text-[var(--fg)] transition-colors hover:border-[var(--accent)]"
                    >
                      {card}
                    </Link>
                  </TiltCard>
                ) : (
                  /* Deliberately no opacity: dimming the whole card composites the
                     muted text down to 3.2:1. The dashed border and the label
                     carry the state instead. */
                  <div className="h-full rounded-[var(--radius-card)] border border-dashed border-[var(--rule)] bg-[var(--bg)] p-[clamp(1.5rem,3vw,2.75rem)] text-[var(--fg)]">
                    {card}
                    <p className="mt-6 text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
                      In progress
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </Reveal>
      </Section>

      {/* 3. Industry templates. A different product from the five experiences
          above: those each demonstrate one discipline, these are meant to be
          adopted. Each is its own composition — see content/verticals.ts. */}
      <Section labelledBy="verticals-heading">
        <Eyebrow>Industry templates</Eyebrow>
        <h2 id="verticals-heading" className="mt-6 text-[length:var(--text-2xl)]">
          The same engineering, dressed as your trade
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">
          Working business pages, each with its own technique, its own shape and its own length —
          from a four-block catalogue to a full property document to one built entirely out of
          type. Real photography graded to one treatment per trade, and the content a customer of
          that business actually came for as text, not as a picture of text. Every brand is
          invented; the engineering is the deliverable.
        </p>

        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.06}
          className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] sm:grid-cols-2"
        >
          {verticals.map((vertical) => (
            <div key={vertical.slug} className={`theme-${vertical.theme} h-full`}>
              <TiltCard className="h-full overflow-hidden rounded-[var(--radius-card)]">
                <Link
                  href={`/${vertical.slug}`}
                  className="block h-full rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg)] p-[clamp(1.5rem,3vw,2.75rem)] text-[var(--fg)] transition-colors hover:border-[var(--accent)]"
                >
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
                  {vertical.industry}
                </p>
                <h3 className="mt-5 text-[length:var(--text-xl)]">{vertical.brand}</h3>
                <p className="mt-3 text-[length:var(--text-sm)] text-[var(--muted)]">
                  {stripMarks(vertical.hero.headline)}
                </p>
                <p className="mt-8 text-[length:var(--text-xs)] text-[var(--muted)]">
                  {vertical.rows.heading}
                  {vertical.gallery ? ` · ${vertical.gallery.frames.length} frames` : null}
                </p>
                </Link>
              </TiltCard>
            </div>
          ))}
        </Reveal>
      </Section>

      {/* 4. Colophon strip. The numbers are real and they are the argument. */}
      <Section labelledBy="measured-heading">
        <Eyebrow>Measured, not claimed</Eyebrow>
        <h2 id="measured-heading" className="mt-6 text-[length:var(--text-2xl)]">
          The budget is enforced in CI
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">
          Lighthouse runs on every pull request against a throttled mid-range Android profile. A
          breached budget fails the build. These are the worst numbers across all twelve routes.
        </p>

        {/* The rules draw across as the row enters, left to right, one after
            another. These four numbers are the page's argument, so they arrive
            like a result being written down rather than fading in. */}
        <Reveal
          as="dl"
          itemAs="div"
          stagger={0.08}
          itemClassName="rule-draw-top flex flex-col-reverse pt-5"
          className="mt-12 grid grid-cols-2 gap-x-[clamp(1rem,3vw,3rem)] gap-y-[clamp(2rem,4vw,3rem)] lg:grid-cols-4"
        >
          {measured.map((metric) => (
            <Fragment key={metric.label}>
              <dt className="mt-2 text-[length:var(--text-xs)] text-[var(--muted)]">
                {metric.label}
                {/* A dl may wrap groups in a div, but only dt and dd may live
                    inside it — a p here is invalid and axe flags it. */}
                <span className="mt-1 block text-[length:var(--text-2xs)]">{metric.note}</span>
              </dt>
              <dd className="text-[length:var(--text-xl)] tabular-nums">{metric.value}</dd>
            </Fragment>
          ))}
        </Reveal>

        <p className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-[length:var(--text-sm)]">
          <Link className="underline underline-offset-4" href="/about">
            How it is built
          </Link>
          <Link className="underline underline-offset-4" href="/colophon">
            Credits and licences
          </Link>
        </p>
      </Section>
    </>
  );
}
