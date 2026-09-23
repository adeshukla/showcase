import Image from 'next/image';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Reveal from '@/components/primitives/Reveal';
import Marquee from '@/components/primitives/Marquee';
import ConceptCta from '@/components/ui/ConceptCta';
import VideoType from '@/components/verticals/VideoType';
import { StatGrid, RowTable, AdoptAndClose } from '@/components/verticals/parts';
import { buildMetadata } from '@/lib/seo/metadata';
import { cadence } from '@/content/verticals/cadence';

export const metadata = buildMetadata({
  title: cadence.meta.title,
  description: cadence.meta.description,
  path: '/cadence',
});

/**
 * Cadence Club — gym and coaching.
 * Signature: **footage seen through the letters of the heading**, by blend-mode
 * knockout (components/verticals/VideoType.tsx). Used nowhere else on the site.
 *
 * Shape: a hard, near-monochrome page built on horizontal rules and a running
 * ticker rather than cards. The timetable comes early, because it is the thing
 * people actually visit a gym site for — putting it under four sections of
 * atmosphere is the mistake this template exists to avoid.
 */
export default function CadencePage() {
  const { hero, gallery, stats, rows } = cadence;

  return (
    <>
      {/* 1. Hero — type first, on the page's own ground. The photography comes
          after the timetable, not before it. */}
      <section className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(6rem,17vh,10rem)] pb-[clamp(2rem,6vh,4rem)]">
        <Eyebrow className="text-[var(--accent)]">{hero.eyebrow}</Eyebrow>
        <h1 className="mt-6 max-w-[13ch] text-[length:var(--text-3xl)] leading-[0.98] [overflow-wrap:anywhere] lg:text-[length:var(--text-4xl)]">
          {hero.headline}
        </h1>
        <p className="mt-7 max-w-[46ch] text-[length:var(--text-lg)] text-[var(--muted)]">
          {hero.sub}
        </p>
        <ConceptCta label={hero.cta} />
      </section>

      {/* A running band of the session names, at a walk. Nothing else on the
          site uses the marquee as page furniture. */}
      <div className="border-y border-[var(--rule)] py-4">
        <Marquee
          speed={28}
          label="This week’s sessions, running left"
          className="text-[length:var(--text-sm)] text-[var(--muted)]"
        >
          {rows.items.map((row) => (
            <span key={row.id} className="px-8 font-[family-name:var(--font-mono)]">
              {row.meta} · {row.detail} · {row.name}
            </span>
          ))}
        </Marquee>
      </div>

      {/* 2. The signature. */}
      <VideoType
        id="effort-heading"
        webm="/video/cadence/chalk.webm"
        mp4="/video/cadence/chalk.mp4"
        poster="/video/cadence/chalk-poster.webp"
        footnote="Chalk, a bar, and somebody counting your reps out loud. The footage only exists inside the letters — everything around it is the page. No animation library is involved: it is one clip, one blend mode, and text that is still text."
      >
        Nobody here is watching you.
      </VideoType>

      {/* 3. The timetable, early and in full. */}
      <RowTable rows={rows} />

      {/* 4. The floor — a plain two-column editorial list. No pinning, no
          cross-fade: this page has spent its one big technique already. */}
      <Section labelledBy="floor-heading" className="border-t border-[var(--rule)]">
        <Eyebrow>{cadence.industry}</Eyebrow>
        <h2 id="floor-heading" className="mt-6 max-w-[20ch] text-[length:var(--text-2xl)]">
          {gallery.heading}
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">{gallery.body}</p>

        <Reveal as="ul" itemAs="li" stagger={0.08} className="mt-16 grid gap-16">
          {gallery.frames.map((frame, index) => (
            <article
              key={frame.id}
              className={`grid items-center gap-x-[clamp(1.5rem,4vw,4rem)] gap-y-6 lg:grid-cols-2 ${
                index % 2 === 1 ? 'lg:[&>figure]:order-2' : ''
              }`}
            >
              <figure>
                <Image
                  src={frame.src}
                  alt={frame.alt}
                  width={1600}
                  height={900}
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="w-full rounded-[var(--radius-card)]"
                />
              </figure>
              <div>
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
                  {frame.label}
                </p>
                <h3 className="mt-3 text-[length:var(--text-xl)]">{frame.heading}</h3>
                <p className="mt-3 max-w-[46ch] text-[var(--muted)]">{frame.body}</p>
              </div>
            </article>
          ))}
        </Reveal>
      </Section>

      <StatGrid stats={stats} columns={3} />
      <AdoptAndClose vertical={cadence} />
    </>
  );
}
