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
import Magnetic from '@/components/primitives/Magnetic';
import HubIndex from '@/app/(hub)/HubIndex';
import LiveBudget from '@/app/(hub)/LiveBudget';
import HubReel from '@/app/(hub)/HubReel';

export const metadata = buildMetadata({
  title: site.name,
  description: site.description,
  path: '/',
});

/** Re-measured against the deployment; worst of the seventeen routes. Updated per
 *  release (docs/DECISIONS.md). */
const measured = [
  { label: 'Largest Contentful Paint', value: '2.47 s', note: 'budget 2.5 s' },
  { label: 'Total Blocking Time', value: '106 ms', note: 'budget 200 ms' },
  { label: 'Cumulative Layout Shift', value: '0.000', note: 'budget 0.1' },
  { label: 'Route JavaScript', value: '189 KB', note: 'budget 220 KB' },
];

/** The order `scripts/hub-reel.mjs` records the showreel in. The hero reads
 *  which page is on screen from the video's clock, so this has to match the
 *  film or the caption names the wrong work. */
const REEL_ORDER = [
  'aether', 'verso', 'tidepool', 'halcyon', 'monolith', 'table', 'keystone',
  'cadence', 'ledgerly', 'offcut', 'nocturne', 'meridian', 'wheelhouse', 'quoin',
  'murmur', 'sillage', 'cairn',
] as const;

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

  return (
    <>
      <JsonLd data={websiteJsonLd()} />

      {/* 1. The work, running. Forty-odd seconds of the seventeen pages' own
          signature scenes, recorded from the site itself, with the caption
          naming whichever one is on screen. scripts/hub-reel.mjs. */}
      <HubReel
        entries={REEL_ORDER.map((slug) => {
          const entry = entries.find((candidate) => candidate.slug === slug);
          return {
            slug,
            name: entry?.name ?? slug,
            technique: entry?.technique ?? '',
          };
        })}
      >
        <Eyebrow>{site.shortName}</Eyebrow>
        <h1
          className="mt-6 max-w-[16ch] leading-[1.02]"
          // The hub has no theme, so it inherits the root scale — 72px in a
          // half-width column wrapped this to seven lines and pushed the film
          // off the fold. The hero sets its own ceiling.
          style={{ fontSize: 'clamp(1.9rem, 1.1rem + 3.3vw, 3.4rem)' }}
        >
          Seventeen landing pages. Seventeen techniques. One performance budget.
        </h1>
        <p className="mt-8 max-w-[44ch] text-[length:var(--text-lg)] text-[var(--muted)]">
          {site.description}
        </p>
        <p className="mt-6 max-w-[44ch] text-[length:var(--text-sm)] text-[var(--muted)]">
          Everything behind this film is on this page. Every brand is invented; the engineering is
          not. Built by{' '}
          <Magnetic strength={6}>
            <a className="text-[var(--fg)] underline underline-offset-4" href={site.author.url}>
              {site.author.name}
            </a>
          </Magnetic>
          .
        </p>
      </HubReel>

      {/* 2. The index. One list of twelve, not a grid of five and a grid of
          seven — two thirds of this page's repetition was those two grids
          being the same card twice. Pointing at a line brings up that page's
          own signature; a phone gets the same pictures inline. */}
      <Section labelledBy="index-heading">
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

      {/* 3. The claim, checked — over the shader field, which moved here from
          the hero. A generative field behind a live measurement is the right
          pairing: both are being computed while you look at them, and the
          hero now has actual footage to carry. */}
      <section aria-labelledby="budget-heading" className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 -z-20 opacity-70">
          <ShaderFieldMount />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              'linear-gradient(88deg, var(--bg) 0%, color-mix(in oklch, var(--bg) 90%, transparent) 40%, color-mix(in oklch, var(--bg) 46%, transparent) 78%, color-mix(in oklch, var(--bg) 20%, transparent) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-28"
          style={{ background: 'linear-gradient(180deg, var(--bg), transparent)' }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-28"
          style={{ background: 'linear-gradient(0deg, var(--bg), transparent)' }}
        />

        <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] py-[var(--spacing-section)]">
          <Eyebrow>Measured, not claimed</Eyebrow>
          <h2 id="budget-heading" className="mt-6 max-w-[18ch] text-[length:var(--text-2xl)]">
            This is your device, right now
          </h2>
          <p className="prose-measure mt-6 text-[var(--muted)]">{site.statement}</p>

          <div className="mt-12">
            <LiveBudget ci={measured} />
          </div>
        </div>
      </section>

      {/* 4. Out. The CI figures used to be repeated here; they are inside
          the live chart above now, next to the reader's own numbers, which is
          the only place a claim and its check belong. */}
      <Section labelledBy="more-heading" className="pt-0">
        <h2 id="more-heading" className="sr-only">
          More about this site
        </h2>
        <p className="flex flex-wrap gap-x-8 gap-y-3 border-t border-[var(--rule)] pt-8 text-[length:var(--text-sm)]">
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
