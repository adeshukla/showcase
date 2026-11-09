import Image from 'next/image';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import ScrubText from '@/components/primitives/ScrubText';
import Reveal from '@/components/primitives/Reveal';
import Parallax from '@/components/primitives/Parallax';
import TrailScene from '@/app/(verticals)/meridian/TrailScene';
import ConceptCta from '@/components/ui/ConceptCta';
import { buildMetadata } from '@/lib/seo/metadata';
import { meridian } from '@/content/verticals/meridian';
import { stripMarks } from '@/lib/utils/marks';

export const metadata = buildMetadata({
  title: meridian.meta.title,
  description: meridian.meta.description,
  path: '/meridian',
  image: '/og/meridian',
});

/**
 * Meridian Routes — travel and tours.
 * One technique (CLAUDE.md §2.7 sets a maximum, not a target): the **route
 * map** (./RouteMap.tsx), which the scroll draws and the pointer scrubs.
 *
 * **Shape: a printed itinerary.** Type first on bare paper, then the figures,
 * then a wide photographic band, then the map. Every other page here opens
 * with a photograph — this one deliberately does not, because the product is a
 * line on a map rather than a view, and leading with a mountain would say the
 * same thing as every operator it is meant to beat. docs/DECISIONS.md,
 * 2026-09-26.
 */
export default function MeridianPage() {
  const { hero, legs, statement, gallery, stats, rows, close } = meridian;

  return (
    <>
      {/* 1. Hero — type on paper. No image behind it. */}
      <section className="mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(7rem,18vh,11rem)]">
        <Eyebrow>{hero.eyebrow}</Eyebrow>
        <h1 className="mt-6 max-w-[17ch] text-[length:var(--text-3xl)] leading-[1.04] tracking-[-0.025em] [overflow-wrap:anywhere] lg:text-[length:var(--text-4xl)]">
          {stripMarks(hero.headline)}
        </h1>
        <p className="mt-8 max-w-[56ch] text-[length:var(--text-lg)] text-[var(--muted)]">
          {hero.sub}
        </p>
        <ConceptCta label={hero.cta} />
      </section>

      {/* 2. The figures, as a rule-separated strip. On a printed itinerary this
          is the box at the top of page one. */}
      <section aria-labelledby="figures-heading" className="mt-[clamp(3rem,8vh,5rem)]">
        <h2 id="figures-heading" className="sr-only">
          {stats.heading}
        </h2>
        <dl className="mx-auto grid max-w-[var(--container-content)] grid-cols-2 gap-px border-y border-[var(--rule)] bg-[var(--rule)] sm:grid-cols-4">
          {stats.items.map((stat) => (
            <div key={stat.label} className="bg-[var(--bg)] px-[var(--spacing-gutter)] py-6">
              <dd className="text-[length:var(--text-xl)] leading-none tabular-nums">
                {stat.value}
                <span className="text-[length:var(--text-sm)] text-[var(--accent)]">{stat.unit}</span>
              </dd>
              <dt className="mt-3 text-[length:var(--text-2xs)] tracking-[0.1em] text-[var(--muted)] uppercase">
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>
      </section>

      {/* 3. The photographic band. It arrives *after* the figures, which is the
          inversion this page is built on. */}
      <div className="relative isolate h-[clamp(16rem,46vh,30rem)] overflow-hidden">
        <Parallax speed={0.14} className="absolute inset-0" layerClassName="absolute inset-0 scale-110">
          <Image
            src={hero.plate.src}
            alt={hero.plate.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </Parallax>
      </div>

      {/* The statement, between the photographic band and the map. */}
      <section
        aria-label="Why the map comes first"
        className="mx-auto w-full max-w-[64rem] px-[var(--spacing-gutter)] py-[clamp(5rem,16vh,10rem)]"
      >
        <ScrubText className="text-[length:var(--text-xl)] leading-[1.3] tracking-[-0.015em] text-balance">
          {statement}
        </ScrubText>
      </section>

      {/* 4. The signature. */}
      <Section labelledBy="route-heading">
        <Eyebrow>{meridian.industry}</Eyebrow>
        <h2 id="route-heading" className="mt-6 max-w-[22ch] text-[length:var(--text-2xl)]">
          Walk it before you book it
        </h2>
        <p className="mt-5 max-w-[60ch] text-[var(--muted)]">
          Scroll, and you walk it. The page advances at a constant speed in kilometres rather than
          in sections, so the long flat second day really does take longer to get through than the
          short steep third one; the altitude beside you climbs and falls as the ground does, the
          photograph changes when you arrive somewhere new, and the profile fills in behind you.
          By the bottom you will know which day is the hard one without having read that it is.
        </p>

        <TrailScene legs={legs} />

        {/* The same six days as a schedule. The scene is the experience; this
            is the content — every day, distance, ascent and description as
            ordinary text, in the server HTML, readable without scrolling
            through anything and reachable by a screen reader whichever form
            the scene above took. */}
        <ol className="mt-[clamp(3rem,10vh,6rem)] grid gap-0">
          {legs.map((leg, index) => (
            <li
              key={leg.id}
              className="grid items-baseline gap-x-[clamp(1rem,3vw,2.5rem)] gap-y-2 border-t border-[var(--rule)] py-6 sm:grid-cols-[3rem_14rem_minmax(0,1fr)_6rem]"
            >
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)] tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </p>
              <p className="text-[length:var(--text-lg)]">{leg.place}</p>
              <p className="max-w-[54ch] text-[length:var(--text-sm)] text-[var(--muted)]">
                {leg.detail}
              </p>
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] tabular-nums sm:text-right">
                {leg.km} km · {leg.ascent}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      {/* 5. The refuges. Staggered rather than gridded: three nights, unequal,
          the way they are on the hill. */}
      <Section labelledBy="huts-heading" className="border-t border-[var(--rule)]">
        <h2 id="huts-heading" className="text-[length:var(--text-2xl)]">
          {gallery.heading}
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">{gallery.body}</p>

        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.08}
          className="mt-16 grid gap-[clamp(3rem,8vh,6rem)]"
          itemClassName={['lg:pr-[22%]', 'lg:pl-[18%]', 'lg:pr-[10%] lg:pl-[8%]']}
        >
          {gallery.frames.map((frame) => (
            <article key={frame.id} className="grid gap-6 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <figure className="overflow-hidden rounded-[var(--radius-card)]">
                <Image
                  src={frame.src}
                  alt={frame.alt}
                  width={1600}
                  height={900}
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="w-full"
                />
              </figure>
              <div>
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
                  {frame.label}
                </p>
                <h3 className="mt-3 text-[length:var(--text-lg)]">{frame.heading}</h3>
                <p className="mt-3 text-[length:var(--text-sm)] text-[var(--muted)]">{frame.body}</p>
              </div>
            </article>
          ))}
        </Reveal>
      </Section>

      {/* 6. Departures. A booking table, and it is a real table because that is
          what a reader is doing here: comparing rows. */}
      <Section labelledBy="dates-heading" className="border-t border-[var(--rule)]">
        <h2 id="dates-heading" className="text-[length:var(--text-2xl)]">
          {rows.heading}
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">{rows.body}</p>

        <table className="mt-12 w-full border-collapse text-left">
          <caption className="sr-only">Departure dates, availability and price</caption>
          <thead>
            <tr className="border-b border-[var(--rule)]">
              {rows.columns.map((column, index) => (
                <th
                  key={column}
                  scope="col"
                  className={`py-3 text-[length:var(--text-2xs)] font-normal tracking-[0.12em] text-[var(--muted)] uppercase ${
                    index === rows.columns.length - 1 ? 'text-right' : ''
                  }`}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.items.map((row) => (
              <tr key={row.id} className="border-b border-[var(--rule)]">
                <th scope="row" className="py-4 pr-3 text-[length:var(--text-sm)] font-normal">
                  {row.name}
                </th>
                <td className="py-4 pr-3 text-[length:var(--text-2xs)] tracking-[0.1em] text-[var(--muted)] uppercase">
                  {row.meta}
                </td>
                <td className="py-4 pr-3 text-[length:var(--text-sm)] text-[var(--muted)]">
                  {row.detail}
                </td>
                <td className="py-4 text-right font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] tabular-nums">
                  {row.price}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      {/* 7. Close. On the hardest day, not on a pitch. */}
      <Section labelledBy="close-heading" className="border-t border-[var(--rule)]">
        <Eyebrow>Day four</Eyebrow>
        <h2 id="close-heading" className="mt-6 max-w-[24ch] text-[length:var(--text-2xl)]">
          {close.heading}
        </h2>
        <p className="mt-5 max-w-[54ch] text-[var(--muted)]">{close.body}</p>
        <ConceptCta label={close.cta} />
      </Section>
    </>
  );
}
