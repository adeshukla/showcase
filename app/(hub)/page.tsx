import Link from 'next/link';
import { experiences } from '@/content';
import { verticals } from '@/content/verticals';
import { site } from '@/content/site';
import { hub } from '@/content/hub';
import { buildMetadata } from '@/lib/seo/metadata';
import { websiteJsonLd } from '@/lib/seo/jsonld';
import JsonLd from '@/components/chrome/JsonLd';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Magnetic from '@/components/primitives/Magnetic';
import Marquee from '@/components/primitives/Marquee';
import HubFilm from '@/components/scenes/hub/HubFilm';
import HubIndex from '@/app/(hub)/HubIndex';
import HubDisciplines from '@/app/(hub)/HubDisciplines';
import LiveBudget from '@/app/(hub)/LiveBudget';

export const metadata = {
  ...buildMetadata({ title: site.homeTitle, description: site.description, path: '/' }),
  // Absolute: the layout's title template would otherwise append the name again.
  title: { absolute: site.homeTitle },
};

/** Re-measured against the deployment; worst of the seventeen routes. Updated per
 *  release (docs/DECISIONS.md). */
const measured = [
  { label: 'Largest Contentful Paint', value: '2.47 s', note: 'budget 2.5 s' },
  { label: 'Total Blocking Time', value: '106 ms', note: 'budget 200 ms' },
  { label: 'Cumulative Layout Shift', value: '0.000', note: 'budget 0.1' },
  { label: 'Route JavaScript', value: '189 KB', note: 'budget 220 KB' },
];

export default function HubPage() {
  const entries = [
    ...experiences.map((experience) => ({
      slug: experience.slug,
      name: experience.brand,
      kind: 'Brand experience',
      technique: experience.technique,
      preview: `/img/hub/${experience.slug}.webp`,
      alt: `A section of the ${experience.brand} page: ${experience.technique.toLowerCase()}.`,
    })),
    ...verticals.map((vertical) => ({
      slug: vertical.slug,
      name: vertical.brand,
      kind: `${vertical.industry} template`,
      technique: vertical.rows.heading,
      preview: `/img/hub/${vertical.slug}.webp`,
      alt: `A section of the ${vertical.brand} page.`,
    })),
  ];
  const filmPages = entries.map(({ slug, name, kind, technique }) => ({
    slug,
    name,
    kind,
    technique,
    measured: hub.measured[slug],
  }));
  const first = entries[0];

  return (
    <>
      <JsonLd data={websiteJsonLd()} />

      {/* 1–3. The film. One WebGL scene sits behind these three sections and
          reads their scroll: the hero is its opening shot, the beats are its
          titles, the budget is its last frame. Without it — reduced motion, a
          low-tier device, no WebGL — they are three ordinary sections, which
          is also exactly what a crawler reads. */}
      <div id="cinema" className="hub-cinema relative">
        <HubFilm pages={filmPages} labels={{ open: hub.film.open, hint: hub.film.hint }} />

        <section id="hero" aria-labelledby="hero-heading" className="hub-hero relative">
          <div className="hub-hero__in mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
            <Eyebrow>{site.shortName}</Eyebrow>
            <h1
              id="hero-heading"
              className="mt-6 max-w-[15ch] leading-[0.98] tracking-[-0.03em]"
              style={{ fontSize: 'clamp(2.2rem, 0.9rem + 4.4vw, 5.4rem)' }}
            >
              {hub.hero.heading}
            </h1>
            <p className="mt-7 max-w-[46ch] text-[length:var(--text-lg)] text-[var(--muted)]">
              {site.description}
            </p>
            <p className="mt-9 flex flex-wrap items-center gap-3">
              <Magnetic strength={6}>
                <a className="hub-btn hub-btn--solid" href={hub.hero.primary.href}>
                  {hub.hero.primary.label}
                </a>
              </Magnetic>
              <a className="hub-btn" href={hub.hero.secondary.href}>
                {hub.hero.secondary.label}
              </a>
            </p>
            <p className="mt-7 max-w-[46ch] text-[length:var(--text-sm)] text-[var(--muted)]">
              {hub.hero.byline}{' '}
              <Magnetic strength={6}>
                <a className="text-[var(--fg)] underline underline-offset-4" href={site.author.url}>
                  {site.author.name}
                </a>
              </Magnetic>
              .
            </p>
            {/* Written from the reel's own clock while the film is running. */}
            <p aria-hidden="true" className="hub-hero__now mt-8 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.12em] text-[var(--muted)] uppercase">
              {hub.hero.nowPlaying}{' '}
              <span className="reel-caption text-[var(--fg)]">
                01/{entries.length} {first?.name} — {first?.technique}
              </span>
            </p>
          </div>
        </section>

        <section id="film" aria-labelledby="film-heading" className="hub-beats">
          <h2 id="film-heading" className="sr-only">
            {hub.film.heading}
          </h2>
          {hub.film.beats.map((beat) => (
            <div key={beat.heading} data-film-beat className="hub-beat">
              <div className="hub-beat__in mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
                <h3 className="max-w-[16ch] text-[length:var(--text-2xl)] leading-[1.02] tracking-[-0.03em]">
                  {beat.heading}
                </h3>
                <p className="mt-5 max-w-[46ch] text-[var(--muted)]">{beat.body}</p>
              </div>
            </div>
          ))}
          {/* The hall: scroll the film walks through. Empty without the film. */}
          <div aria-hidden="true" className="hub-beat hub-beat--hall" />
        </section>

        <section id="budget" aria-labelledby="budget-heading" className="hub-budget relative">
          <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] py-[var(--spacing-section)]">
            <Eyebrow>Measured, not claimed</Eyebrow>
            <h2 id="budget-heading" className="mt-6 max-w-[18ch] text-[length:var(--text-2xl)]">
              This is your device, right now
            </h2>
            <p className="prose-measure mt-6 text-[var(--muted)]">{site.statement}</p>
            <div className="mt-12 max-w-[56rem]">
              <LiveBudget ci={measured} />
            </div>
          </div>
        </section>
      </div>

      {/* 4. The five disciplines, what each is for, and what it measured. */}
      <HubDisciplines />

      {/* 5. Every technique, in motion. */}
      <Marquee
        label={hub.marquee.label}
        speed={55}
        className="overflow-hidden border-y border-[var(--rule)] py-7"
      >
        {entries.map((entry) => (
          <span
            key={entry.slug}
            className="px-[clamp(1.25rem,3vw,2.75rem)] text-[length:var(--text-lg)] whitespace-nowrap"
          >
            <span className="font-[family-name:var(--font-display)]">{entry.name}</span>{' '}
            <span className="text-[var(--muted)]">{entry.technique}</span>
            <span aria-hidden="true" className="ml-[clamp(1.25rem,3vw,2.75rem)] text-[var(--accent)]">
              ✦
            </span>
          </span>
        ))}
      </Marquee>

      {/* 6. The index. Pointing at a line brings up that page's own signature;
          a phone gets the same pictures inline. */}
      <Section labelledBy="index-heading" id="index">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <h2 id="index-heading" className="text-[length:var(--text-2xl)]">
            Seventeen pages, seventeen techniques
          </h2>
          <p className="max-w-[46ch] text-[length:var(--text-sm)] text-[var(--muted)]">
            Five fictional brands, each demonstrating one discipline, and twelve industry templates
            built to be adopted. Every brand is invented; the engineering is the deliverable.
          </p>
        </div>
        <div className="mt-12">
          <HubIndex entries={entries} />
        </div>
      </Section>

      {/* 7. Out. */}
      <Section labelledBy="cta-heading" className="hub-cta">
        <Eyebrow>{hub.cta.eyebrow}</Eyebrow>
        <h2 id="cta-heading" className="mt-6 max-w-[14ch] text-[length:var(--text-3xl)] leading-[0.98]">
          {hub.cta.heading}
        </h2>
        <p className="prose-measure mt-8 text-[length:var(--text-lg)] text-[var(--muted)]">{hub.cta.body}</p>
        <p className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Magnetic strength={8}>
            <a className="hub-btn hub-btn--solid hub-btn--lg" href={hub.cta.primary.href}>
              {hub.cta.primary.label} <span aria-hidden="true">→</span>
            </a>
          </Magnetic>
          {hub.cta.links.map((link) => (
            <Link
              key={link.href}
              prefetch={false}
              className="text-[length:var(--text-sm)] underline underline-offset-4"
              href={link.href}
            >
              {link.label}
            </Link>
          ))}
        </p>
      </Section>
    </>
  );
}
