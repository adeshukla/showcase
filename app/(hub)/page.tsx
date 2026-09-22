import Link from 'next/link';
import { experiences } from '@/content';
import { verticals } from '@/content/verticals';
import { site } from '@/content/site';
import { buildMetadata } from '@/lib/seo/metadata';
import { websiteJsonLd } from '@/lib/seo/jsonld';
import JsonLd from '@/components/chrome/JsonLd';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';

export const metadata = buildMetadata({
  title: site.name,
  description: site.description,
  path: '/',
});

/** Re-measured 2026-09-22 with fonts actually applied; worst of the eight routes. Updated per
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

      {/* 1. Statement. The h1 is the LCP element: server-rendered text, no media
          above the fold. Phase 8 gives it a single SplitLines reveal on mount,
          with no scroll dependency. */}
      <Section className="pt-[clamp(4rem,12vh,9rem)] pb-[clamp(3rem,8vh,6rem)]">
        <Eyebrow>{site.shortName}</Eyebrow>
        {/* text-2xl below sm: Unbounded is wide enough that "performance" at the
            3xl minimum overflows a 360px screen. tests/layout.spec.ts. */}
        <h1 className="mt-6 text-[length:var(--text-2xl)] sm:text-[length:var(--text-3xl)]">
          Five landing pages. Five disciplines. One performance budget.
        </h1>
        <p className="prose-measure mt-8 text-[length:var(--text-lg)] text-[var(--muted)]">
          {site.description}
        </p>
        <p className="prose-measure mt-6 text-[length:var(--text-sm)] text-[var(--muted)]">
          Every brand below is invented. The engineering is not — each page is a real answer to a
          real problem: scrub a frame sequence without stalling the main thread, pin a horizontal
          track that survives a resize, split type without breaking a screen reader. Built by{' '}
          <a className="text-[var(--fg)] underline underline-offset-4" href={site.author.url}>
            {site.author.name}
          </a>
          .
        </p>
      </Section>

      {/* 2. The five cards. Each carries its own brand theme, so the hub reads as
          a swatch set of the five worlds inside. Phase 8 adds the hover preview
          video and the shared-element transition. */}
      <Section labelledBy="experiences-heading">
        <h2 id="experiences-heading" className="sr-only">
          Experiences
        </h2>

        <ul className="grid gap-[clamp(1rem,2vw,2rem)] sm:grid-cols-2">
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
              <li key={experience.slug} className={`theme-${experience.theme}`}>
                {experience.status === 'live' ? (
                  <Link
                    href={`/${experience.slug}`}
                    className="block h-full rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg)] p-[clamp(1.5rem,3vw,2.75rem)] text-[var(--fg)] transition-colors hover:border-[var(--accent)]"
                  >
                    {card}
                  </Link>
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
              </li>
            );
          })}
        </ul>
      </Section>

      {/* 3. Industry templates. A different product from the five experiences
          above: those each demonstrate one discipline, these are meant to be
          adopted. They share a renderer on purpose — see content/verticals.ts. */}
      <Section labelledBy="verticals-heading">
        <Eyebrow>Industry templates</Eyebrow>
        <h2 id="verticals-heading" className="mt-6 text-[length:var(--text-2xl)]">
          The same engineering, dressed as your trade
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">
          Five working business pages, each with a pinned scroll-driven gallery, real photography
          graded to one treatment, and the content a customer of that business actually came for —
          as text, not as a picture of text. Every brand is invented; the layout and the
          performance work are the deliverable.
        </p>

        <ul className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] sm:grid-cols-2">
          {verticals.map((vertical) => (
            <li key={vertical.slug} className={`theme-${vertical.theme}`}>
              <Link
                href={`/${vertical.slug}`}
                className="block h-full rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg)] p-[clamp(1.5rem,3vw,2.75rem)] text-[var(--fg)] transition-colors hover:border-[var(--accent)]"
              >
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
                  {vertical.industry}
                </p>
                <h3 className="mt-5 text-[length:var(--text-xl)]">{vertical.brand}</h3>
                <p className="mt-3 text-[length:var(--text-sm)] text-[var(--muted)]">
                  {vertical.hero.headline}
                </p>
                <p className="mt-8 text-[length:var(--text-xs)] text-[var(--muted)]">
                  {vertical.rows.heading} · {vertical.gallery.frames.length} frames
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* 4. Colophon strip. The numbers are real and they are the argument. */}
      <Section labelledBy="measured-heading">
        <Eyebrow>Measured, not claimed</Eyebrow>
        <h2 id="measured-heading" className="mt-6 text-[length:var(--text-2xl)]">
          The budget is enforced in CI
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">
          Lighthouse runs on every pull request against a throttled mid-range Android profile. A
          breached budget fails the build. These are the worst numbers across all eight routes.
        </p>

        <dl className="mt-12 grid grid-cols-2 gap-x-[clamp(1rem,3vw,3rem)] gap-y-[clamp(2rem,4vw,3rem)] lg:grid-cols-4">
          {measured.map((metric) => (
            <div key={metric.label} className="flex flex-col-reverse border-t border-[var(--rule)] pt-5">
              <dt className="mt-2 text-[length:var(--text-xs)] text-[var(--muted)]">
                {metric.label}
                {/* A dl may wrap groups in a div, but only dt and dd may live
                    inside it — a p here is invalid and axe flags it. */}
                <span className="mt-1 block text-[length:var(--text-2xs)]">{metric.note}</span>
              </dt>
              <dd className="text-[length:var(--text-xl)] tabular-nums">{metric.value}</dd>
            </div>
          ))}
        </dl>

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
