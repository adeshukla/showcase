import Image from 'next/image';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Reveal from '@/components/primitives/Reveal';
import Parallax from '@/components/primitives/Parallax';
import ConceptCta from '@/components/ui/ConceptCta';
import RoomWipe from '@/components/verticals/RoomWipe';
import { StatGrid, RowTable, AdoptAndClose } from '@/components/verticals/parts';
import { buildMetadata } from '@/lib/seo/metadata';
import { keystone } from '@/content/verticals/keystone';

export const metadata = buildMetadata({
  title: keystone.meta.title,
  description: keystone.meta.description,
  path: '/keystone',
});

/**
 * Keystone Row — estate agency.
 * Signature: **drag to compare** (components/verticals/RoomWipe.tsx), the one
 * interaction on this site the reader drives directly rather than by scrolling.
 *
 * Shape: a property particulars document. A full-bleed parallax hero, the
 * comparison, then the rooms as a numbered index with hairline rules — the
 * visual language of a printed brochure, not of a product page.
 */
export default function KeystonePage() {
  const { hero, gallery, stats, rows } = keystone;
  const frames = gallery.frames;

  return (
    <>
      {/* 1. Hero — the room behind, moving slower than the page. The one place
          this template uses parallax, and it is doing a job: an interior shot
          that drifts reads as a space you are walking into. */}
      <section className="relative isolate flex min-h-[62svh] items-end overflow-hidden sm:min-h-[78svh] lg:min-h-[86svh]">
        <Parallax
          speed={0.16}
          className="absolute inset-0 -z-10"
          layerClassName="absolute inset-0 scale-105"
        >
          <Image
            src={hero.plate.src}
            alt={hero.plate.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </Parallax>
        {/* Strong where the type sits, out of the way above it. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              'linear-gradient(0deg, var(--bg) 22%, color-mix(in oklch, var(--bg) 94%, transparent) 42%, color-mix(in oklch, var(--bg) 54%, transparent) 64%, transparent 88%)',
          }}
        />

        {/* `pt` clears the fixed back-link. */}
        <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[6.5rem] pb-[clamp(3rem,9vh,6rem)]">
          <Eyebrow className="text-[var(--fg)]">{hero.eyebrow}</Eyebrow>
          <h1 className="mt-5 max-w-[15ch] text-[length:var(--text-3xl)] [overflow-wrap:anywhere] lg:text-[length:var(--text-4xl)]">
            {hero.headline}
          </h1>
          <p className="mt-6 max-w-[52ch] text-[length:var(--text-lg)] text-[var(--muted)]">
            {hero.sub}
          </p>
          <ConceptCta label={hero.cta} />
        </div>
      </section>

      {/* 2. The signature. */}
      <Section labelledBy="wipe-heading" className="pb-8">
        <Eyebrow>{keystone.industry}</Eyebrow>
        <h2 id="wipe-heading" className="mt-6 max-w-[20ch] text-[length:var(--text-2xl)]">
          Two years of work, in one photograph
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">
          The most persuasive thing an agency owns is the before and after of the same room, and
          two pictures side by side at half size each throws it away. Drag the handle. It is a real
          range input, so the arrow keys work and a screen reader announces the position.
        </p>
      </Section>

      {frames[4] && frames[1] ? (
        <RoomWipe
          before={{ src: frames[4].src, alt: frames[4].alt }}
          after={{ src: frames[1].src, alt: frames[1].alt }}
          beforeLabel="2021 · stripped"
          afterLabel="Today"
          label="Compare the principal bedroom before and after the works"
        />
      ) : null}

      {/* 3. The rooms, as a numbered index. Hairline rules and a running number
          down the left: a brochure, not a card grid. */}
      <Section labelledBy="rooms-heading" className="border-t border-[var(--rule)]">
        <h2 id="rooms-heading" className="text-[length:var(--text-2xl)]">
          {gallery.heading}
        </h2>
        <p className="mt-5 max-w-[58ch] text-[var(--muted)]">{gallery.body}</p>

        <Reveal as="ol" itemAs="li" stagger={0.06} className="mt-14 grid gap-0">
          {frames.map((frame, index) => (
            <article
              key={frame.id}
              className="grid items-start gap-x-[clamp(1.5rem,4vw,3.5rem)] gap-y-5 border-t border-[var(--rule)] py-10 lg:grid-cols-[4rem_minmax(0,7fr)_minmax(0,6fr)]"
            >
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)] tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </p>
              <div>
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--muted)] uppercase">
                  {frame.label}
                </p>
                <h3 className="mt-3 text-[length:var(--text-xl)]">{frame.heading}</h3>
                <p className="mt-3 max-w-[46ch] text-[var(--muted)]">{frame.body}</p>
              </div>
              <figure className="overflow-hidden rounded-[var(--radius-card)]">
                <Image
                  src={frame.src}
                  alt={frame.alt}
                  width={1600}
                  height={900}
                  sizes="(min-width: 1024px) 35vw, 100vw"
                  className="w-full"
                />
              </figure>
            </article>
          ))}
        </Reveal>
      </Section>

      <StatGrid stats={stats} columns={3} />
      <RowTable rows={rows} />
      <AdoptAndClose vertical={keystone} />
    </>
  );
}
