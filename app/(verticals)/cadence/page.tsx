import Image from 'next/image';
import Eyebrow from '@/components/ui/Eyebrow';
import Reveal from '@/components/primitives/Reveal';
import Marquee from '@/components/primitives/Marquee';
import ConceptCta from '@/components/ui/ConceptCta';
import VideoType from '@/components/verticals/VideoType';
import { buildMetadata } from '@/lib/seo/metadata';
import { cadence } from '@/content/verticals/cadence';
import Statement from '@/components/ui/Statement';
import Marked from '@/components/ui/Marked';

export const metadata = buildMetadata({
  title: cadence.meta.title,
  description: cadence.meta.description,
  path: '/cadence',
});

/**
 * Cadence Club — gym and coaching.
 * Signature: footage seen through the letters of a heading, by blend-mode
 * knockout (components/verticals/VideoType.tsx).
 *
 * **Shape: the shortest page on the site, on purpose.** It uses none of the
 * shared parts — no stat grid, no adopt list, no long gallery. A gym whose
 * whole pitch is "no machines, no contract, eight people" cannot then make you
 * scroll through nine sections to find the timetable. The facts run inline as a
 * single line of text rather than as six tiles, the floor is four photographs
 * in a strip rather than five stacked articles, and the page ends immediately
 * after the timetable. docs/DECISIONS.md, 2026-09-25.
 */
export default function CadencePage() {
  const { hero, gallery, stats, rows, close } = cadence;

  return (
    <>
      {/* 1. Hero. */}
      <section className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(5rem,15vh,9rem)] pb-[clamp(2rem,5vh,3.5rem)]">
        <Eyebrow className="text-[var(--accent)]">{hero.eyebrow}</Eyebrow>
        <h1 className="mt-6 max-w-[13ch] text-[length:var(--text-3xl)] leading-[0.98] [overflow-wrap:anywhere] lg:text-[length:var(--text-4xl)]">
          <Marked>{hero.headline}</Marked>
        </h1>
        <p className="mt-7 max-w-[46ch] text-[length:var(--text-lg)] text-[var(--muted)]">
          {hero.sub}
        </p>

        {/* The facts, as a sentence. Every other page on this site puts these in
            a grid of tiles; a gym that boasts about having nothing spare should
            not need six boxes to say six numbers. */}
        <p className="mt-9 max-w-[64ch] font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] leading-relaxed text-[var(--muted)]">
          {stats.items.map((stat, index) => (
            <span key={stat.label}>
              {index > 0 ? <span className="text-[var(--rule)]"> / </span> : null}
              <span className="text-[var(--fg)]">
                {stat.value}
                {stat.unit}
              </span>{' '}
              {stat.label.toLowerCase()}
            </span>
          ))}
        </p>

        <ConceptCta label={hero.cta} />
      </section>

      <Statement label="Why there are no action shots">{cadence.statement ?? ''}</Statement>

      {/* 2. The ticker. */}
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

      {/* 3. The signature. */}
      <VideoType
        id="effort-heading"
        webm="/video/cadence/chalk.webm"
        mp4="/video/cadence/chalk.mp4"
        poster="/video/cadence/chalk-poster.webp"
        footnote="Chalk, a bar, and somebody counting your reps out loud. The footage only exists inside the letters — everything around it is the page."
      >
        Nobody here is watching you.
      </VideoType>

      {/* 4. The floor, as a four-up contact strip rather than five stacked
          articles. You are looking for "is this room like me", which is a
          glance, not a read. */}
      <section aria-labelledby="floor-heading" className="py-[clamp(3rem,8vh,5rem)]">
        <div className="mx-auto flex max-w-[var(--container-content)] flex-wrap items-baseline justify-between gap-x-8 gap-y-2 px-[var(--spacing-gutter)]">
          <h2 id="floor-heading" className="text-[length:var(--text-xl)]">
            {gallery.heading}
          </h2>
          <p className="max-w-[40ch] text-[length:var(--text-sm)] text-[var(--muted)]">
            Empty on purpose — an action shot of somebody stronger than you argues the wrong way.
          </p>
        </div>

        {/* Edge to edge, and tall. Four pictures in a centred container with a
            page gutter either side is a contact sheet; the same four run to
            both edges of the screen is a room. The two pages that worked are
            the two whose photography is full bleed. */}
        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.05}
          className="mt-8 grid grid-cols-2 gap-1 lg:grid-cols-4"
        >
          {gallery.frames.slice(0, 4).map((frame) => (
            <figure key={frame.id} className="relative aspect-[3/4] overflow-hidden lg:aspect-[4/5]">
              <Image
                src={frame.src}
                alt={frame.alt}
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-white uppercase">
                {frame.label}
              </figcaption>
            </figure>
          ))}
        </Reveal>
      </section>

      {/* 5. The timetable, and then the page stops. */}
      <section
        aria-labelledby="timetable-heading"
        className="mx-auto max-w-[var(--container-content)] border-t border-[var(--rule)] px-[var(--spacing-gutter)] py-[clamp(3rem,8vh,5rem)]"
      >
        <h2 id="timetable-heading" className="text-[length:var(--text-2xl)]">
          {rows.heading}
        </h2>

        <p className="mt-4 max-w-[58ch] text-[var(--muted)]">{rows.body}</p>

        {/* Each session carries a bar for how full it is. It fills as the row
            arrives — a native scroll-driven animation, so it costs no
            JavaScript and cannot contend with the knockout scene above for the
            main thread — and it goes solid under the pointer. The figure is
            written beside it either way: the bar is a second reading of a
            number that is already there, never the only one. */}
        <ul className="mt-10 grid gap-0">
          {rows.items.map((row) => {
            const full = row.price === 'Full';
            const cap = row.capacity;
            return (
              <li
                key={row.id}
                className="capacity-row grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-2 border-t border-[var(--rule)] py-4 sm:grid-cols-[1fr_8rem_6rem]"
              >
                <span className="text-[length:var(--text-base)]">{row.name}</span>
                <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] text-[var(--muted)] tabular-nums">
                  {row.meta} {row.detail}
                </span>
                <span
                  className={`justify-self-end font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] ${
                    full ? 'text-[var(--muted)] line-through' : 'text-[var(--accent)]'
                  }`}
                >
                  {row.price}
                </span>

                {cap ? (
                  <span className="col-span-2 flex items-center gap-3 sm:col-span-3">
                    <span
                      aria-hidden="true"
                      className="capacity h-px flex-1 bg-[var(--rule)]"
                      style={{ ['--fill' as string]: (cap.taken / cap.total).toFixed(3) }}
                    >
                      <span className="capacity__fill block h-px bg-[var(--muted)]" />
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] tabular-nums">
                      {cap.taken}/{cap.total}
                    </span>
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>

        <div className="mt-14 border-t border-[var(--rule)] pt-8">
          <h2 className="text-[length:var(--text-xl)]">{close.heading}</h2>
          <p className="mt-4 max-w-[48ch] text-[var(--muted)]">{close.body}</p>
          <ConceptCta label={close.cta} />
        </div>
      </section>
    </>
  );
}
