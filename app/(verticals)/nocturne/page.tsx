import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Marked from '@/components/ui/Marked';
import ScrubText from '@/components/primitives/ScrubText';
import Reveal from '@/components/primitives/Reveal';
import Marquee from '@/components/primitives/Marquee';
import PosterWall from '@/components/verticals/PosterWall';
import ConceptCta from '@/components/ui/ConceptCta';
import { buildMetadata } from '@/lib/seo/metadata';
import { nocturne } from '@/content/verticals/nocturne';

export const metadata = buildMetadata({
  title: nocturne.meta.title,
  description: nocturne.meta.description,
  path: '/nocturne',
  image: '/og/nocturne',
});

/** The running order for tonight. Tied to one night, so it lives with the page
 *  rather than in the vertical's data, where every other field is reusable. */
const RUNNING_ORDER: readonly (readonly [string, string, string])[] = [
  ['19:00', 'Doors', 'Box office in the arch, cash and card.'],
  ['19:40', 'Nine Bells', 'Thirty minutes. Two guitars, no drummer.'],
  ['20:30', 'Salt Marsh', 'Seventy-five minutes, no encore built in.'],
  ['22:00', 'Records', 'Whatever the bands leave behind the bar.'],
  ['23:00', 'Curfew', 'Lights up. The viaduct is five minutes from the station.'],
];

/**
 * Nocturne — live music venue.
 * Two techniques (CLAUDE.md §2.7): the **poster wall**
 * (components/verticals/PosterWall.tsx), scroll-driven, and the **lineup
 * list**, pointer-driven and written in CSS alone.
 *
 * **Shape: a flyposted wall, then a running order, then a listing.** It shares
 * no section with any other page here, and it is the only one with no
 * photograph anywhere in it — the hero is type on flat colour, the gallery is
 * nine posters that are themselves type, and the running order is a time spine
 * rather than a grid of cards. A venue dressed in stock crowd shots looks like
 * a chain, which is the one thing a four-hundred-capacity room cannot afford
 * to look like. docs/DECISIONS.md, 2026-09-26.
 */
export default function NocturnePage() {
  const { hero, posters, statement, stats, rows, close } = nocturne;

  return (
    <>
      {/* 1. Hero. No image: the type carries it, which is what the posters on
          the actual wall of a venue do. */}
      <section className="relative isolate overflow-hidden">
        <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(7rem,18vh,11rem)] pb-[clamp(2.5rem,7vh,4.5rem)]">
          <Eyebrow>{hero.eyebrow}</Eyebrow>
          <h1 className="mt-6 max-w-[16ch] text-[length:var(--text-3xl)] leading-[1.02] tracking-[-0.03em] [overflow-wrap:anywhere] lg:text-[length:var(--text-4xl)]">
            <Marked>{hero.headline}</Marked>
          </h1>
          <p className="mt-8 max-w-[54ch] text-[length:var(--text-lg)] text-[var(--muted)]">
            {hero.sub}
          </p>
          <ConceptCta label={hero.cta} />
        </div>

        {/* The on-sale ticker, straight under the hero — the strip of dates a
            venue puts in its own window. */}
        <Marquee
          speed={52}
          label="Dates currently on sale"
          className="border-y border-[var(--rule)] py-3"
        >
          <span className="flex items-center gap-8 pr-8 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.18em] uppercase">
            {posters.map((poster) => (
              <span key={poster.id} className="flex items-center gap-3 whitespace-nowrap">
                <span className="text-[var(--accent)]">{poster.date}</span>
                <span>{poster.act}</span>
                <span className="text-[var(--muted)]">{poster.status}</span>
                <span aria-hidden="true" className="text-[var(--rule)]">
                  /
                </span>
              </span>
            ))}
          </span>
        </Marquee>
      </section>

      {/* 2. The statement. One paragraph, set large, resolving word by word as
          the reader scrolls through it — the page slowing down to say the one
          thing a listings site never says out loud. */}
      <section
        aria-label="Why the room matters"
        className="mx-auto w-full max-w-[64rem] px-[var(--spacing-gutter)] py-[clamp(5rem,16vh,10rem)]"
      >
        <ScrubText className="text-[length:var(--text-xl)] leading-[1.28] tracking-[-0.015em] text-balance">
          {statement}
        </ScrubText>
      </section>

      {/* 2. The signature. */}
      <Section labelledBy="wall-heading">
        <Eyebrow>{nocturne.industry}</Eyebrow>
        <h2 id="wall-heading" className="mt-6 max-w-[22ch] text-[length:var(--text-2xl)]">
          The wall by the door, for the next three weeks
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">
          Every poster here is set in the page rather than exported as artwork, so a new date is one
          line of data and the act&rsquo;s name is something a search engine can read. Each one
          drifts at its own rate as you pass it &mdash; opposite directions, never the same speed
          twice &mdash; which is what separates a grid into layers.
        </p>

        <div className="mt-14">
          <PosterWall posters={posters} />
        </div>
      </Section>

      {/* 3. Tonight's running order. A time spine — the one section on this
          page tied to a single night, and a shape that appears nowhere else. */}
      <Section labelledBy="order-heading" className="border-t border-[var(--rule)]">
        <Eyebrow>Tonight</Eyebrow>
        <h2 id="order-heading" className="mt-6 text-[length:var(--text-2xl)]">
          Doors seven, curfew eleven, and we mean it
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">
          There are flats above the arch. The curfew is a condition of the licence rather than a
          preference, so the running order is published and it is kept.
        </p>

        <Reveal as="ol" itemAs="li" stagger={0.07} className="mt-14 grid gap-0">
          {RUNNING_ORDER.map(([time, what, detail]) => (
            <div
              key={time}
              className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-baseline gap-x-[clamp(1rem,3vw,2.5rem)] border-t border-[var(--rule)] py-6 sm:grid-cols-[6rem_12rem_minmax(0,1fr)]"
            >
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] text-[var(--accent)] tabular-nums">
                {time}
              </p>
              <p className="text-[length:var(--text-lg)]">{what}</p>
              <p className="col-span-2 mt-2 text-[length:var(--text-sm)] text-[var(--muted)] sm:col-span-1 sm:mt-0">
                {detail}
              </p>
            </div>
          ))}
        </Reveal>
      </Section>

      {/* 4. The listing. The second technique: the rows are the layout. */}
      <Section labelledBy="listing-heading" className="border-t border-[var(--rule)]">
        <h2 id="listing-heading" className="text-[length:var(--text-2xl)]">
          {rows.heading}
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">{rows.body}</p>

        <ul className="lineup mt-14 grid gap-0">
          {rows.items.map((row) => (
            <li
              key={row.id}
              className="lineup__row grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-[clamp(1rem,3vw,2.5rem)] gap-y-1 border-t border-[var(--rule)] py-[clamp(1rem,2.5vw,1.75rem)]"
            >
              <p className="text-[length:var(--text-xl)] leading-[1.02] tracking-[-0.02em] [overflow-wrap:anywhere]">
                {row.name}
              </p>
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] tabular-nums">
                {row.price}
              </p>
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.12em] text-[var(--muted)] uppercase">
                {row.meta}
              </p>
              <p className="text-right text-[length:var(--text-2xs)] text-[var(--muted)]">
                {row.detail}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 5. The room, as a strip of figures. */}
      <section
        aria-labelledby="room-heading"
        className="border-y border-[var(--rule)] bg-[var(--bg-raised)]"
      >
        <h2 id="room-heading" className="sr-only">
          {stats.heading}
        </h2>
        <dl className="mx-auto flex max-w-[var(--container-content)] flex-wrap gap-x-[clamp(1.5rem,5vw,4rem)] gap-y-5 px-[var(--spacing-gutter)] py-7">
          {stats.items.map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-2">
              <dt className="order-2 text-[length:var(--text-2xs)] tracking-[0.1em] text-[var(--muted)] uppercase">
                {stat.label}
              </dt>
              <dd className="text-[length:var(--text-lg)] tabular-nums">
                {stat.value}
                <span className="text-[var(--accent)]">{stat.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 6. Hire. A venue closes on the nights it is empty, not on a pitch. */}
      <Section labelledBy="hire-heading">
        <Eyebrow>Monday and Tuesday</Eyebrow>
        <h2 id="hire-heading" className="mt-6 max-w-[24ch] text-[length:var(--text-2xl)]">
          {close.heading}
        </h2>
        <p className="mt-5 max-w-[54ch] text-[var(--muted)]">{close.body}</p>
        <ConceptCta label={close.cta} />
      </Section>
    </>
  );
}
