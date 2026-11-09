import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import ConceptCta from '@/components/ui/ConceptCta';
import SceneMount from '@/components/scenes/SceneMount';
import Envelope from '@/app/(verticals)/murmur/Envelope';
import CueStack from '@/app/(verticals)/murmur/CueStack';
import Minima from '@/app/(verticals)/murmur/Minima';
import PriceAxis from '@/app/(verticals)/murmur/PriceAxis';
import { buildMetadata } from '@/lib/seo/metadata';
import { murmur } from '@/content/verticals/murmur';

export const metadata = buildMetadata({
  title: murmur.meta.title,
  description: murmur.meta.description,
  path: '/murmur',
  image: '/og/murmur',
});

/**
 * Murmur — drone light shows.
 * Signature: **the product, rendered** (./scenes/SwarmScene.tsx). Forty
 * thousand additively-blended points morphing between three formations in the
 * vertex shader, driven by the scroll.
 *
 * **Shape: a night, from the site survey to the last aircraft landing.** A sky
 * for a hero, the fleet, the drawing a council asks for, the cue stack spaced
 * by its own clock, the four numbers that stop the show, and what it costs.
 * No section here has a counterpart on another page: the plan view is a
 * technical drawing rather than a chart, the cue stack is spaced by timecode
 * with a broken axis rather than by equal rows, the gauges are vertical with
 * one of the four reading the other way, and the prices are points on a single
 * axis rather than a table. docs/DECISIONS.md, 2026-09-29.
 */
export default function MurmurPage() {
  const { hero, statement, swarm, envelope, cues, minima, stats, rows, close } = murmur;

  return (
    <>
      {/* 1. Hero — a sky. The star field is three layered radial gradients and
          costs nothing; the point is that the page is already night before the
          fleet arrives, so the scene lands in a place rather than on a page. */}
      <section className="theme-murmur-sky relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            backgroundColor: 'var(--bg)',
            backgroundImage: [
              'radial-gradient(1px 1px at 17% 22%, rgb(255 255 255 / 0.55) 50%, transparent 50%)',
              'radial-gradient(1px 1px at 73% 14%, rgb(255 255 255 / 0.4) 50%, transparent 50%)',
              'radial-gradient(1.5px 1.5px at 41% 71%, rgb(255 255 255 / 0.3) 50%, transparent 50%)',
              'radial-gradient(1px 1px at 88% 61%, rgb(255 255 255 / 0.45) 50%, transparent 50%)',
              'radial-gradient(1px 1px at 29% 47%, rgb(255 255 255 / 0.3) 50%, transparent 50%)',
              // The glow the fleet throws on the horizon, before you see it.
              'radial-gradient(120% 80% at 50% 118%, rgb(111 220 255 / 0.16) 0%, transparent 62%)',
              'radial-gradient(70% 50% at 18% 6%, rgb(255 178 87 / 0.07) 0%, transparent 70%)',
            ].join(', '),
            backgroundSize: '520px 380px, 380px 300px, 640px 460px, 300px 420px, 480px 340px, 100% 100%, 100% 100%',
          }}
        />

        <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(6rem,17vh,10rem)] pb-[clamp(3rem,9vh,5.5rem)]">
          <Eyebrow>{hero.eyebrow}</Eyebrow>
          <h1 className="mt-6 max-w-[15ch] text-[length:var(--text-3xl)] leading-[0.95]">
            {hero.headline}
          </h1>
          <p className="mt-8 max-w-[50ch] text-[length:var(--text-lg)] text-[var(--muted)]">
            {hero.sub}
          </p>
          <ConceptCta label={hero.cta} />

          {/* 2. The fleet board. Four figures set in the sky itself rather than
              in a strip of their own — the only numbers on this site that are
              part of a hero. */}
          <h2 className="sr-only">{stats.heading}</h2>
          <dl className="mt-[clamp(3rem,9vh,5rem)] grid grid-cols-2 gap-x-6 gap-y-7 border-t border-[var(--rule)] pt-7 sm:grid-cols-4">
            {stats.items.map((stat) => (
              <div key={stat.label}>
                <dd className="text-[length:var(--text-2xl)] leading-none tabular-nums">
                  {stat.value}
                  <span className="text-[length:var(--text-base)] text-[var(--accent)]">
                    {stat.unit}
                  </span>
                </dd>
                <dt className="mt-2 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 3. The one slow line. Set in the sky, unruled, unboxed and not
          scrubbed — /quoin's statement is a scrubbed paragraph between two
          rules and this deliberately is not that. */}
      <section
        aria-label="Why it costs what it costs"
        className="theme-murmur-sky relative isolate overflow-hidden bg-[var(--bg)]"
      >
        <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[clamp(4rem,12vh,7rem)]">
          <p className="max-w-[34ch] text-[length:var(--text-2xl)] leading-[1.12] text-balance">
            {statement}
          </p>
        </div>
      </section>

      {/* 4. The signature. */}
      {swarm ? (
        <section aria-labelledby="swarm-heading" className="relative">
          <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(3rem,9vh,5.5rem)] pb-10">
            <Eyebrow>{murmur.industry}</Eyebrow>
            <h2 id="swarm-heading" className="mt-6 max-w-[18ch] text-[length:var(--text-2xl)]">
              {swarm.heading}
            </h2>
            <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{swarm.body}</p>
          </div>

          <SceneMount name="murmur/swarm" heavy reserve="380svh">
            {/* The server-rendered fallback: the three cues as real text, and
                a described still. A reader who asked for stillness, or whose
                device cannot carry the scene, gets the show in words. */}
            <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[clamp(2rem,6vh,4rem)]">
              <ol className="grid gap-0">
                {swarm.captions.map((caption, i) => (
                  <li
                    key={caption.id}
                    className="grid gap-x-5 border-t border-[var(--rule)] py-5 sm:grid-cols-[3rem_minmax(0,1fr)]"
                  >
                    <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)] tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="max-w-[62ch] text-[length:var(--text-base)]">{caption.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </SceneMount>
        </section>
      ) : null}

      {/* 5. The site drawing. */}
      {envelope ? (
        <Section labelledBy="envelope-heading" className="border-t border-[var(--rule)]">
          <h2 id="envelope-heading" className="max-w-[16ch] text-[length:var(--text-2xl)]">
            {envelope.heading}
          </h2>
          <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{envelope.body}</p>
          <Envelope rings={envelope.rings} />
        </Section>
      ) : null}

      {/* 6. The cue stack, spaced by its own clock. */}
      {cues ? (
        <Section labelledBy="cues-heading" className="border-t border-[var(--rule)]">
          <h2 id="cues-heading" className="text-[length:var(--text-2xl)]">
            {cues.heading}
          </h2>
          <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{cues.body}</p>
          <CueStack items={cues.items} />
        </Section>
      ) : null}

      {/* 7. The four numbers that stop it. */}
      {minima ? (
        <Section labelledBy="minima-heading" className="border-t border-[var(--rule)]">
          <h2 id="minima-heading" className="max-w-[16ch] text-[length:var(--text-2xl)]">
            {minima.heading}
          </h2>
          <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{minima.body}</p>
          <Minima items={minima.items} />
        </Section>
      ) : null}

      {/* 8. What it costs, on one axis. */}
      <Section labelledBy="cost-heading" className="border-t border-[var(--rule)]">
        <h2 id="cost-heading" className="max-w-[22ch] text-[length:var(--text-2xl)]">
          {rows.heading}
        </h2>
        <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{rows.body}</p>
        <PriceAxis items={rows.items} />
      </Section>

      {/* 9. Close. */}
      <Section labelledBy="close-heading" className="border-t border-[var(--rule)]">
        <Eyebrow>Before a date is held</Eyebrow>
        <h2 id="close-heading" className="mt-6 max-w-[24ch] text-[length:var(--text-2xl)]">
          {close.heading}
        </h2>
        <p className="mt-5 max-w-[56ch] text-[var(--muted)]">{close.body}</p>
        <ConceptCta label={close.cta} />
      </Section>
    </>
  );
}
