import Section from '@/components/ui/Section';
import SceneMount from '@/components/scenes/SceneMount';
import Reveal from '@/components/primitives/Reveal';
import HeroBuild from '@/app/(verticals)/coldset/HeroBuild';
import FitBench from '@/app/(verticals)/coldset/FitBench';
import GeometryBench from '@/app/(verticals)/coldset/GeometryBench';
import TubeBench from '@/app/(verticals)/coldset/TubeBench';
import PaintBench from '@/app/(verticals)/coldset/PaintBench';
import { buildFrame, type Geometry } from '@/app/(verticals)/coldset/frame';
import { buildMetadata } from '@/lib/seo/metadata';
import { site } from '@/content/site';
import { coldset } from '@/content/verticals/coldset';

export const metadata = buildMetadata({
  title: coldset.meta.title,
  description: coldset.meta.description,
  path: '/coldset',
  image: '/og/coldset',
});

/** The frame in the hero. A real, buildable 56 cm road geometry. */
const HERO_GEOMETRY: Geometry = {
  head: 73,
  seat: 73.5,
  reach: 388,
  stack: 570,
  chainstay: 410,
  drop: 72,
  headTube: 152,
  offset: 47,
  seatTube: 545,
  saddle: 742,
  wheel: 350,
};

/**
 * Coldset — a steel frame builder.
 * Signature: **a mitre, computed and brazed** (./scenes/MitreScene.tsx).
 *
 * **Shape: one drawing, four control panels.** Every other page on this site
 * shows the reader something. This one hands them the thing and lets them
 * change it: the fit bench resizes the frame from a body, the geometry bench
 * reshapes it and plots what that does to the handling, the tube bench cuts
 * through its wall, and the paint bench finishes it. The same drawing
 * appears in all four and the reader is taught to read it a different way
 * each time.
 *
 * **The hero is deliberately not this site's hero.** /murmur, /cairn and the
 * rest open eyebrow → headline → sub → pill, which is one shape used too
 * many times. This one opens as a drawing sheet: the object at full size
 * drawing itself in, the headline set low and large against it, a ruled text
 * link instead of a button, and the shop's four figures along the bottom
 * edge as a ruler rather than a statistics strip.
 * docs/DECISIONS.md, 2026-09-30.
 */
export default function ColdsetPage() {
  const { statement, fit, geometry, mitre, tubes, paint, stats, rows, close } = coldset;
  const heroFrame = buildFrame(HERO_GEOMETRY);

  return (
    <>
      {/* 1. Hero — a frame assembling under the scroll. */}
      <HeroBuild geometry={HERO_GEOMETRY} stats={stats.items} />

      {/* 3. The one slow paragraph. Given a whole section of its own, and
          nothing else in it. */}
      <Section labelledBy="why-heading" className="border-t border-[var(--rule)]">
        <h2 id="why-heading" className="sr-only">
          Why the fit matters
        </h2>
        <Reveal variant="rise">
          <p className="max-w-[30ch] text-[length:var(--text-2xl)] leading-[1.1] text-balance">
            {statement}
          </p>
        </Reveal>
      </Section>

      {/* 4. Bench one: the body. */}
      {fit ? (
        <Section labelledBy="fit-heading" className="border-t border-[var(--rule)]">
          <Reveal variant="rise" stagger={70}>
            <h2 id="fit-heading" className="max-w-[18ch] text-[length:var(--text-2xl)]">
              {fit.heading}
            </h2>
            <p className="mt-6 max-w-[62ch] text-[var(--muted)]">{fit.body}</p>
          </Reveal>
          <FitBench height={fit.height} inseam={fit.inseam} note={fit.note} />
        </Section>
      ) : null}

      {/* 5. Bench two: the angles. */}
      {geometry ? (
        <Section labelledBy="geo-heading" className="border-t border-[var(--rule)]">
          <Reveal variant="rise" stagger={70}>
            <h2 id="geo-heading" className="max-w-[18ch] text-[length:var(--text-2xl)]">
              {geometry.heading}
            </h2>
            <p className="mt-6 max-w-[62ch] text-[var(--muted)]">{geometry.body}</p>
          </Reveal>
          <GeometryBench
            presets={geometry.presets}
            head={geometry.head}
            reach={geometry.reach}
            chainstay={geometry.chainstay}
          />
        </Section>
      ) : null}

      {/* 6. The signature. */}
      {mitre ? (
        <section aria-labelledby="mitre-heading" className="border-t border-[var(--rule)]">
          <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[var(--spacing-section)] pb-[clamp(3rem,8vh,5rem)]">
            <h2 id="mitre-heading" className="max-w-[16ch] text-[length:var(--text-2xl)]">
              {mitre.heading}
            </h2>
            <p className="mt-6 max-w-[62ch] text-[var(--muted)]">{mitre.body}</p>
          </div>

          <SceneMount name="coldset/mitre" heavy reserve="380svh">
            <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[var(--spacing-section)]">
              <ol className="grid gap-0">
                {mitre.captions.map((caption, i) => (
                  <li
                    key={caption.id}
                    className="grid gap-x-5 border-t border-[var(--rule)] py-6 sm:grid-cols-[4.5rem_minmax(0,1fr)]"
                  >
                    <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.12em] text-[var(--accent)] uppercase tabular-nums">
                      Step {i + 1}
                    </span>
                    <p className="max-w-[62ch] text-[length:var(--text-base)]">{caption.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </SceneMount>
        </section>
      ) : null}

      {/* 7. Bench three: the wall. */}
      {tubes ? (
        <Section labelledBy="tubes-heading" className="border-t border-[var(--rule)]">
          <Reveal variant="rise" stagger={70}>
            <h2 id="tubes-heading" className="max-w-[16ch] text-[length:var(--text-2xl)]">
              {tubes.heading}
            </h2>
            <p className="mt-6 max-w-[62ch] text-[var(--muted)]">{tubes.body}</p>
          </Reveal>
          <TubeBench items={tubes.items} />
        </Section>
      ) : null}

      {/* 8. Bench four: the paint. */}
      {paint ? (
        <Section labelledBy="paint-heading" className="border-t border-[var(--rule)]">
          <Reveal variant="rise" stagger={70}>
            <h2 id="paint-heading" className="max-w-[20ch] text-[length:var(--text-2xl)]">
              {paint.heading}
            </h2>
            <p className="mt-6 max-w-[62ch] text-[var(--muted)]">{paint.body}</p>
          </Reveal>
          <PaintBench finishes={paint.finishes} />
        </Section>
      ) : null}

      {/* 9. The price of the wait. */}
      <Section labelledBy="price-heading" className="border-t border-[var(--rule)]">
        <Reveal variant="rise" stagger={70}>
            <h2 id="price-heading" className="max-w-[20ch] text-[length:var(--text-2xl)]">
            {rows.heading}
          </h2>
          <p className="mt-6 max-w-[62ch] text-[var(--muted)]">{rows.body}</p>
          </Reveal>

        <dl className="mt-14 grid gap-0">
          {rows.items.map((item) => (
            <div
              key={item.id}
              className="grid items-baseline gap-x-6 gap-y-1 border-t border-[var(--rule)] py-6 last:border-b sm:grid-cols-[minmax(0,1fr)_7rem_8rem_7rem]"
            >
              <dt className="text-[length:var(--text-base)]">{item.name}</dt>
              <dd className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.1em] text-[var(--muted)] uppercase">
                {item.meta}
              </dd>
              <dd className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.1em] text-[var(--muted)] uppercase">
                {item.detail}
              </dd>
              <dd className="font-[family-name:var(--font-mono)] text-[length:var(--text-lg)] tabular-nums sm:text-right">
                {item.price}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* 10. Close. */}
      <Section labelledBy="close-heading" className="border-t border-[var(--rule)]">
        <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.18em] text-[var(--muted)] uppercase">
          Before the first email
        </p>
        <h2 id="close-heading" className="mt-6 max-w-[24ch] text-[length:var(--text-2xl)]">
          {close.heading}
        </h2>
        <p className="mt-6 max-w-[58ch] text-[var(--muted)]">{close.body}</p>
        <p className="mt-10 flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <span className="border-b-2 border-[var(--accent)] pb-1 text-[length:var(--text-lg)] text-[var(--accent)]">
            {close.cta}
          </span>
          <span className="text-[length:var(--text-xs)] text-[var(--muted)]">
            {site.conceptNotice} Nothing is for sale.
          </span>
        </p>

        <p className="mt-14 max-w-[62ch] font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)]">
          The frame in the hero: {HERO_GEOMETRY.reach} reach, {HERO_GEOMETRY.stack} stack,{' '}
          {HERO_GEOMETRY.head}° head, {HERO_GEOMETRY.chainstay} chainstay,{' '}
          {Math.round(heroFrame.trail)} mm trail, {Math.round(heroFrame.wheelbase)} mm wheelbase.
        </p>
      </Section>
    </>
  );
}
