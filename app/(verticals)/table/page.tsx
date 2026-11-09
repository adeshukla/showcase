import Image from 'next/image';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Reveal from '@/components/primitives/Reveal';
import ConceptCta from '@/components/ui/ConceptCta';
import ClipSequence from '@/components/verticals/ClipSequence';
import HoverPlay from '@/components/primitives/HoverPlay';
import { buildMetadata } from '@/lib/seo/metadata';
import { table } from '@/content/verticals/table';
import ScrubText from '@/components/primitives/ScrubText';
import Marked from '@/components/ui/Marked';

export const metadata = buildMetadata({
  title: table.meta.title,
  description: table.meta.description,
  path: '/table',
  image: '/og/table',
});

/**
 * Copper & Rye — restaurant.
 * Signature: **playing video**, handed from clip to clip by the scroll
 * (components/verticals/ClipSequence.tsx). Not a scrubbed frame set: this page
 * is the one that shows moving footage at its own frame rate.
 *
 * **Shape: a menu card.** Dark, edge-to-edge, and it closes on the menu itself
 * rather than on a marketing block — a restaurant's last word is what you will
 * eat and when you can come. It uses none of the shared parts: the numbers run
 * as a single line under the film, the plates are an asymmetric spread rather
 * than a grid of equals, and the menu is a centred column set like a card.
 * docs/DECISIONS.md, 2026-09-25.
 */
export default function TablePage() {
  const { hero, gallery, stats, rows } = table;
  const [first, ...restFrames] = gallery.frames;

  return (
    <>
      {/* 1. Hero — the poster is the LCP image and the clip plays behind it as
          soon as it can. No h1 over a busy frame: the type sits on black
          beneath, which is also what makes this page read as a menu card. */}
      <section className="relative isolate overflow-hidden bg-black">
        <div className="relative h-[52svh] w-full sm:h-[62svh]">
          <Image
            src="/video/table/wine-poster.webp"
            alt="Red wine poured over a braised cut of beef."
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black" />
        </div>

        <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-10 pb-[clamp(3rem,8vh,5rem)]">
          <Eyebrow className="text-[var(--accent)]">{hero.eyebrow}</Eyebrow>
          <h1 className="mt-6 max-w-[14ch] text-[length:var(--text-3xl)] [overflow-wrap:anywhere] lg:text-[length:var(--text-4xl)]">
            <Marked>{hero.headline}</Marked>
          </h1>
          <p className="mt-7 max-w-[46ch] text-[length:var(--text-lg)] text-[var(--muted)]">
            {hero.sub}
          </p>
          <ConceptCta label={hero.cta} />
        </div>
      </section>

      <section
        aria-label="Why six courses"
        className="border-y border-[var(--rule)] bg-[var(--bg-raised)] py-[clamp(4rem,13vh,8rem)]"
      >
        <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
          <ScrubText
            as="p"
            spread={0.55}
            className="max-w-[24ch] text-[length:var(--text-2xl)] leading-[1.06]"
          >
            {table.statement ?? ''}
          </ScrubText>
        </div>
      </section>

      {/* 2. The signature. */}
      <Section labelledBy="service-heading" className="pb-8">
        <Eyebrow>Service, on film</Eyebrow>
        <h2 id="service-heading" className="mt-6 max-w-[18ch] text-[length:var(--text-2xl)]">
          Five clips from one Thursday
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">
          Real footage, playing at its own frame rate, handed from one clip to the next as you
          scroll. Only one is ever decoding — the rest are paused and the ones you have not reached
          have not been downloaded.
        </p>
      </Section>
      {table.clips ? <ClipSequence clips={table.clips} /> : null}

      {/* 3. The plates — an editorial spread, one large and five small, so it
          reads as a menu card rather than a product grid. */}
      <Section labelledBy="gallery-heading">
        <Eyebrow>{table.industry}</Eyebrow>
        <h2 id="gallery-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {gallery.heading}
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">{gallery.body}</p>

        {first ? (
          <Reveal className="mt-14">
            <figure>
              <Image
                src={first.src}
                alt={first.alt}
                width={1600}
                height={900}
                sizes="(min-width: 1024px) 70vw, 100vw"
                className="w-full rounded-[var(--radius-card)]"
              />
              <figcaption className="mt-5 flex flex-wrap items-baseline gap-x-6 gap-y-2">
                <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--accent)] uppercase">
                  {first.label}
                </span>
                <span className="text-[length:var(--text-xl)]">{first.heading}</span>
                <span className="max-w-[46ch] text-[length:var(--text-sm)] text-[var(--muted)]">
                  {first.body}
                </span>
              </figcaption>
            </figure>
          </Reveal>
        ) : null}

        {/* Each plate plays its own clip from the kitchen when you point at it.
            The clips are the same five the pinned film uses, so this costs no
            new footage — and nothing is fetched until a pointer actually
            arrives. components/primitives/HoverPlay.tsx */}
        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.07}
          className="mt-12 grid gap-x-[clamp(1rem,3vw,2.5rem)] gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
        >
          {restFrames.map((frame, index) => {
            const clip = table.clips?.[index % (table.clips?.length ?? 1)];
            return (
              <div key={frame.id}>
                {clip ? (
                  <HoverPlay
                    poster={frame.src}
                    alt={frame.alt}
                    webm={clip.webm}
                    mp4={clip.mp4}
                    className="aspect-[16/9] w-full rounded-[var(--radius-card)]"
                  />
                ) : (
                  <Image
                    src={frame.src}
                    alt={frame.alt}
                    width={1600}
                    height={900}
                    sizes="(min-width: 1024px) 30vw, 50vw"
                    className="w-full rounded-[var(--radius-card)]"
                  />
                )}
                <div className="mt-4">
                  <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--accent)] uppercase">
                    {frame.label}
                  </p>
                  <h3 className="mt-2 text-[length:var(--text-lg)]">{frame.heading}</h3>
                  <p className="mt-2 text-[length:var(--text-sm)] text-[var(--muted)]">
                    {frame.body}
                  </p>
                </div>
              </div>
            );
          })}
        </Reveal>
      </Section>

      {/* 4. The numbers, as one line of type. A restaurant that seats
          twenty-two does not need six cards to say so. */}
      <section
        aria-labelledby="numbers-heading"
        className="mx-auto max-w-[var(--container-content)] border-t border-[var(--rule)] px-[var(--spacing-gutter)] py-[clamp(2.5rem,6vh,4rem)]"
      >
        <h2 id="numbers-heading" className="sr-only">
          {stats.heading}
        </h2>
        <p className="flex flex-wrap items-baseline gap-x-7 gap-y-3 font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] text-[var(--muted)]">
          {stats.items.map((stat) => (
            <span key={stat.label}>
              <span className="text-[length:var(--text-lg)] text-[var(--fg)] tabular-nums">
                {stat.value}
                {stat.unit}
              </span>{' '}
              {stat.label.toLowerCase()}
            </span>
          ))}
        </p>
      </section>

      {/* 5. The menu itself, set as a card: centred, narrow, ruled. This is the
          last thing on the page, which is the point. */}
      <section
        aria-labelledby="menu-heading"
        className="border-t border-[var(--rule)] py-[clamp(3rem,9vh,6rem)]"
      >
        <div className="mx-auto max-w-[38rem] px-[var(--spacing-gutter)] text-center">
          <Eyebrow className="text-[var(--accent)]">{rows.heading}</Eyebrow>
          <h2 id="menu-heading" className="mt-5 text-[length:var(--text-2xl)]">
            {table.close.heading}
          </h2>

          <ul className="mt-12 grid gap-7 text-left">
            {rows.items.map((row, index) => (
              <li key={row.id} className="grid grid-cols-[2.5rem_1fr] gap-x-4">
                <span className="pt-1 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)] tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="text-[length:var(--text-lg)]">{row.name}</p>
                  <p className="mt-1 text-[length:var(--text-sm)] text-[var(--muted)]">
                    {row.detail}
                    {row.meta !== '—' ? <span className="text-[var(--rule)]"> · </span> : null}
                    {row.meta !== '—' ? row.meta : null}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-14 border-t border-[var(--rule)] pt-8 text-[var(--muted)]">
            {table.close.body}
          </p>
          <div className="flex justify-center">
            <ConceptCta label={table.close.cta} />
          </div>
        </div>
      </section>
    </>
  );
}
