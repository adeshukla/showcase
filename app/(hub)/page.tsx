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
import TechniqueCycle from '@/app/(hub)/TechniqueCycle';
import LiveBudget from '@/app/(hub)/LiveBudget';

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

        <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(4.5rem,11vh,8rem)] pb-[clamp(3.5rem,9vh,6rem)]">
        <Eyebrow>{site.shortName}</Eyebrow>
        {/* text-2xl below sm: Unbounded is wide enough that "performance" at the
            3xl minimum overflows a 360px screen. tests/layout.spec.ts. */}
        <h1 className="mt-6 text-[length:var(--text-2xl)] sm:text-[length:var(--text-3xl)]">
          Twelve landing pages. Twelve techniques. One performance budget.
        </h1>

        {/* The now-showing board. It names each page in turn and every change
            uses a different transition — twelve pieces of motion before the
            reader has scrolled once, which is the argument this page is
            making, made rather than asserted. */}
        <div className="mt-7 border-t border-[var(--rule)] pt-4">
          <TechniqueCycle
            entries={entries.map((entry) => ({
              slug: entry.slug,
              name: entry.name,
              technique: entry.technique,
            }))}
          />
        </div>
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

      {/* 2. The claim, checked. A centred sentence saying "everything here
          holds a performance budget" is a sentence anyone can write; this
          draws the reader's own last four seconds of frame times, with the
          shader above still running, and prints the worst of them. */}
      <Section labelledBy="budget-heading">
        <Eyebrow>Measured, not claimed</Eyebrow>
        <h2 id="budget-heading" className="mt-6 max-w-[20ch] text-[length:var(--text-2xl)]">
          This is your device, right now
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{site.statement}</p>

        <div className="mt-12">
          <LiveBudget ci={measured} />
        </div>
      </Section>

      {/* 2. The index. One list of twelve, not a grid of five and a grid of
          seven — two thirds of this page's repetition was those two grids
          being the same card twice. Pointing at a line brings up that page's
          own signature; a phone gets the same pictures inline. */}
      <Section labelledBy="index-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <h2 id="index-heading" className="text-[length:var(--text-2xl)]">
            Twelve pages, twelve techniques
          </h2>
          <p className="max-w-[46ch] text-[length:var(--text-sm)] text-[var(--muted)]">
            Five fictional brands, each demonstrating one discipline, and seven industry templates
            built to be adopted. Every brand is invented; the engineering is the deliverable.
          </p>
        </div>

        <div className="mt-12">
          <HubIndex entries={entries} />
        </div>
      </Section>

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
