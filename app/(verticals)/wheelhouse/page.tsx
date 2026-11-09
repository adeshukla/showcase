import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import ConceptCta from '@/components/ui/ConceptCta';
import ScrubText from '@/components/primitives/ScrubText';
import ScrubVideo from '@/app/(verticals)/wheelhouse/ScrubVideo';
import Shrinkage from '@/app/(verticals)/wheelhouse/Shrinkage';
import GlazeWall from '@/app/(verticals)/wheelhouse/GlazeWall';
import { buildMetadata } from '@/lib/seo/metadata';
import { wheelhouse } from '@/content/verticals/wheelhouse';

export const metadata = buildMetadata({
  title: wheelhouse.meta.title,
  description: wheelhouse.meta.description,
  path: '/wheelhouse',
  image: '/og/wheelhouse',
});

/**
 * Wheelhouse — studio pottery.
 * Signature: **the scrubbed take** (./ScrubVideo.tsx) — a real `<video>`
 * seeked from the scroll, which is a different mechanism from the canvas
 * frame-sequences on /aether and /tidepool and the first of its kind here.
 *
 * **Shape: a workshop, in the order the work happens.** A loop of clay being
 * centred, then eleven seconds on the wheel that the reader drives, then what
 * the kiln does to it, then the shelf it is glazed from, then the ones that
 * came out wrong. Not one section on this page has a counterpart anywhere
 * else on the site: no stat strip, no card grid, no pinned gallery.
 * docs/DECISIONS.md, 2026-09-29.
 */
export default function WheelhousePage() {
  const { hero, statement, throwing, shrinkage, glazes, stats, rows, close } = wheelhouse;

  return (
    <>
      {/* 1. Hero — a loop of the clay being centred, full bleed, with the type
          over the quiet half of it. The only playing-video hero on the site;
          everything else here is scrubbed, pinned or still. */}
      <section className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 -z-20">
          <video
            className="h-full w-full object-cover"
            poster="/video/wheelhouse/centring-poster.webp"
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            disablePictureInPicture
          >
            <source src="/video/wheelhouse/centring.webm" type="video/webm" />
            <source src="/video/wheelhouse/centring.mp4" type="video/mp4" />
          </video>
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              'linear-gradient(94deg, var(--bg) 0%, color-mix(in oklch, var(--bg) 94%, transparent) 30%, color-mix(in oklch, var(--bg) 52%, transparent) 56%, color-mix(in oklch, var(--bg) 16%, transparent) 84%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-32"
          style={{ background: 'linear-gradient(0deg, var(--bg), transparent)' }}
        />

        <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(6rem,16vh,10rem)] pb-[clamp(3.5rem,10vh,7rem)]">
          <Eyebrow>{hero.eyebrow}</Eyebrow>
          <h1 className="mt-6 max-w-[15ch] text-[length:var(--text-3xl)] leading-[1.04]">
            {hero.headline}
          </h1>
          <p className="mt-7 max-w-[46ch] text-[length:var(--text-lg)] text-[var(--muted)]">
            {hero.sub}
          </p>
          <ConceptCta label={hero.cta} />
        </div>
      </section>

      {/* 2. The one slow paragraph. Hung off a rule on the left rather than
          centred: a workshop note pinned to the wall. */}
      <section
        aria-label="Why a potter throws to a number nobody else can see"
        className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] py-[clamp(3.5rem,11vh,7rem)]"
      >
        <div className="border-l-2 border-[var(--accent)] pl-[clamp(1rem,3vw,2.5rem)]">
          <ScrubText
            as="p"
            spread={0.5}
            className="max-w-[46ch] text-[length:var(--text-xl)] leading-[1.32]"
          >
            {statement ?? ''}
          </ScrubText>
        </div>
      </section>

      {/* 3. The signature. */}
      {throwing ? (
        <Section labelledBy="throw-heading" className="pb-8">
          <Eyebrow>{wheelhouse.industry}</Eyebrow>
          <h2 id="throw-heading" className="mt-6 max-w-[20ch] text-[length:var(--text-2xl)]">
            {throwing.heading}
          </h2>
          <p className="mt-5 max-w-[58ch] text-[var(--muted)]">{throwing.body}</p>

          <ScrubVideo
            src={throwing.src}
            poster={throwing.poster}
            alt={throwing.alt}
            stages={throwing.stages}
          />
        </Section>
      ) : null}

      {/* 4. What the kiln takes off it. */}
      {shrinkage ? (
        <Section labelledBy="shrink-heading" className="border-t border-[var(--rule)]">
          <h2 id="shrink-heading" className="max-w-[18ch] text-[length:var(--text-2xl)]">
            {shrinkage.heading}
          </h2>
          <p className="mt-5 max-w-[58ch] text-[var(--muted)]">{shrinkage.body}</p>

          <Shrinkage stages={shrinkage.stages} />
        </Section>
      ) : null}

      {/* 5. The shelf. */}
      {glazes ? (
        <Section labelledBy="glaze-heading" className="border-t border-[var(--rule)]">
          <h2 id="glaze-heading" className="text-[length:var(--text-2xl)]">
            {glazes.heading}
          </h2>
          <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{glazes.body}</p>

          <GlazeWall items={glazes.items} />
        </Section>
      ) : null}

      {/* 6. The kiln, as four figures on one line under a rule. Not a grid of
          tiles: this is a caption, not a scoreboard. */}
      <section
        aria-labelledby="kiln-heading"
        className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[clamp(2rem,6vh,4rem)]"
      >
        <h2 id="kiln-heading" className="sr-only">
          {stats.heading}
        </h2>
        <dl className="flex flex-wrap gap-x-[clamp(1.5rem,5vw,4rem)] gap-y-4 border-t border-[var(--rule)] pt-6">
          {stats.items.map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-2">
              <dd className="font-[family-name:var(--font-mono)] text-[length:var(--text-lg)] tabular-nums">
                {stat.value}
                <span className="text-[var(--accent)]">{stat.unit}</span>
              </dd>
              <dt className="text-[length:var(--text-2xs)] text-[var(--muted)]">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* 7. The seconds. A fault column, which is the whole point: a price
          list that admits what is wrong with the cheap ones. */}
      <Section labelledBy="seconds-heading" className="border-t border-[var(--rule)]">
        <h2 id="seconds-heading" className="max-w-[20ch] text-[length:var(--text-2xl)]">
          {rows.heading}
        </h2>
        <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{rows.body}</p>

        <ul className="mt-12 grid gap-0">
          {rows.items.map((row) => {
            const unsold = row.price?.endsWith('—');
            return (
              <li
                key={row.id}
                className="grid items-baseline gap-x-6 gap-y-1 border-t border-[var(--rule)] py-5 sm:grid-cols-[13rem_minmax(0,1fr)_7rem]"
              >
                <span className="block">
                  <span className="block text-[length:var(--text-base)]">{row.name}</span>
                  <span className="block font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)]">
                    {row.meta}
                  </span>
                </span>
                <span className="text-[length:var(--text-sm)] text-[var(--muted)]">
                  {row.detail}
                </span>
                <span
                  className={`font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] tabular-nums sm:text-right ${
                    unsold ? 'text-[var(--muted)]' : 'text-[var(--accent)]'
                  }`}
                >
                  {row.price}
                </span>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* 8. How to get one. */}
      <Section labelledBy="close-heading" className="border-t border-[var(--rule)]">
        <Eyebrow>The first of the month</Eyebrow>
        <h2 id="close-heading" className="mt-6 max-w-[22ch] text-[length:var(--text-2xl)]">
          {close.heading}
        </h2>
        <p className="mt-5 max-w-[54ch] text-[var(--muted)]">{close.body}</p>
        <ConceptCta label={close.cta} />
      </Section>
    </>
  );
}
