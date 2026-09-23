import Image from 'next/image';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Reveal from '@/components/primitives/Reveal';
import ConceptCta from '@/components/ui/ConceptCta';
import ClipSequence from '@/components/verticals/ClipSequence';
import { StatGrid, RowTable, AdoptAndClose } from '@/components/verticals/parts';
import { buildMetadata } from '@/lib/seo/metadata';
import { table } from '@/content/verticals/table';

export const metadata = buildMetadata({
  title: table.meta.title,
  description: table.meta.description,
  path: '/table',
});

/**
 * Copper & Rye — restaurant.
 * Signature: **playing video**, handed from clip to clip by the scroll
 * (components/verticals/ClipSequence.tsx). Not a scrubbed frame set: this page
 * is the one that shows moving footage at its own frame rate.
 *
 * Shape: a dark, cinematic, edge-to-edge page. The type sits over black, the
 * photography is an asymmetric editorial spread rather than a grid of equals,
 * and the menu is a single centred column. Nothing here is laid out like the
 * other four verticals.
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
            {hero.headline}
          </h1>
          <p className="mt-7 max-w-[46ch] text-[length:var(--text-lg)] text-[var(--muted)]">
            {hero.sub}
          </p>
          <ConceptCta label={hero.cta} />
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

        <Reveal
          as="ul"
          itemAs="li"
          stagger={0.07}
          className="mt-12 grid gap-x-[clamp(1rem,3vw,2.5rem)] gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
        >
          {restFrames.map((frame) => (
            <figure key={frame.id}>
              <Image
                src={frame.src}
                alt={frame.alt}
                width={1600}
                height={900}
                sizes="(min-width: 1024px) 30vw, 50vw"
                className="w-full rounded-[var(--radius-card)]"
              />
              <figcaption className="mt-4">
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--accent)] uppercase">
                  {frame.label}
                </p>
                <h3 className="mt-2 text-[length:var(--text-lg)]">{frame.heading}</h3>
                <p className="mt-2 text-[length:var(--text-sm)] text-[var(--muted)]">{frame.body}</p>
              </figcaption>
            </figure>
          ))}
        </Reveal>
      </Section>

      <StatGrid stats={stats} />
      <RowTable rows={rows} />
      <AdoptAndClose vertical={table} />
    </>
  );
}
