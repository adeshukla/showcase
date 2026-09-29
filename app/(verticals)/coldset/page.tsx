import Section from '@/components/ui/Section';
import SceneMount from '@/components/scenes/SceneMount';
import FrameDrawing from '@/app/(verticals)/coldset/FrameDrawing';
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
  const { hero, statement, fit, geometry, mitre, tubes, paint, stats, rows, close } = coldset;
  const heroFrame = buildFrame(HERO_GEOMETRY);

  return (
    <>
      {/* 1. Hero — a drawing sheet, not a headline block. */}
      <section className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20"
          style={{
            backgroundImage:
              'linear-gradient(0deg, color-mix(in oklch, var(--fg) 3.5%, transparent) 0 1px, transparent 1px 100%), linear-gradient(90deg, color-mix(in oklch, var(--fg) 3.5%, transparent) 0 1px, transparent 1px 100%)',
            backgroundSize: '34px 34px',
          }}
        />

        {/* The object, full size, drawing itself in. It is the page's
            subject and it is also the first thing the reader sees move. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[6vh] -z-10 flex justify-center px-[var(--spacing-gutter)] opacity-[0.22] lg:top-auto lg:right-[-4%] lg:bottom-[14vh] lg:left-auto lg:w-[62%] lg:justify-end lg:opacity-100"
        >
          <FrameDrawing
            geometry={HERO_GEOMETRY}
            main="var(--fg)"
            accent="var(--accent)"
            drawIn
            className="w-full max-w-[52rem]"
            title=""
          />
        </div>

        <p className="absolute top-[clamp(5.5rem,13vh,8rem)] right-[var(--spacing-gutter)] font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.2em] text-[var(--muted)] uppercase">
          {hero.eyebrow}
        </p>

        <div className="relative mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[clamp(2rem,6vh,3.5rem)]">
          <h1 className="max-w-[16ch] text-[length:var(--text-3xl)] leading-[0.92]">
            {hero.headline}
          </h1>
          <p className="mt-7 max-w-[44ch] text-[length:var(--text-lg)] text-[var(--muted)]">
            {hero.sub}
          </p>

          {/* A ruled text link. There is nothing behind it, and a pill that
              does nothing is a lie told in the shape of a button. */}
          <p className="mt-9 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <span className="border-b-2 border-[var(--accent)] pb-1 text-[length:var(--text-lg)] text-[var(--accent)]">
              {hero.cta}
            </span>
            <span className="text-[length:var(--text-xs)] text-[var(--muted)]">
              {site.conceptNotice} Nothing is for sale.
            </span>
          </p>
        </div>

        {/* 2. The shop's four figures, set along the bottom edge as a ruler.
            Not a statistics strip: a scale, with ticks, the way a figure is
            written on a drawing. */}
        <div className="relative border-t border-[var(--rule)]">
          <h2 className="sr-only">{stats.heading}</h2>
          <dl className="mx-auto grid max-w-[var(--container-content)] grid-cols-2 px-[var(--spacing-gutter)] sm:grid-cols-4">
            {stats.items.map((stat) => (
              <div
                key={stat.label}
                className="relative border-l border-[var(--rule)] py-5 pl-4 first:border-l-0 first:pl-0"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 h-3 w-px bg-[var(--accent)] first:hidden"
                />
                <dd className="font-[family-name:var(--font-mono)] text-[length:var(--text-xl)] leading-none tabular-nums">
                  {stat.value}
                  <span className="text-[length:var(--text-sm)] text-[var(--accent)]">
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

      {/* 3. The one slow paragraph. Given a whole section of its own, and
          nothing else in it. */}
      <Section labelledBy="why-heading" className="border-t border-[var(--rule)]">
        <h2 id="why-heading" className="sr-only">
          Why the fit matters
        </h2>
        <p className="max-w-[30ch] text-[length:var(--text-2xl)] leading-[1.1] text-balance">
          {statement}
        </p>
      </Section>

      {/* 4. Bench one: the body. */}
      {fit ? (
        <Section labelledBy="fit-heading" className="border-t border-[var(--rule)]">
          <h2 id="fit-heading" className="max-w-[18ch] text-[length:var(--text-2xl)]">
            {fit.heading}
          </h2>
          <p className="mt-6 max-w-[62ch] text-[var(--muted)]">{fit.body}</p>
          <FitBench height={fit.height} inseam={fit.inseam} note={fit.note} />
        </Section>
      ) : null}

      {/* 5. Bench two: the angles. */}
      {geometry ? (
        <Section labelledBy="geo-heading" className="border-t border-[var(--rule)]">
          <h2 id="geo-heading" className="max-w-[18ch] text-[length:var(--text-2xl)]">
            {geometry.heading}
          </h2>
          <p className="mt-6 max-w-[62ch] text-[var(--muted)]">{geometry.body}</p>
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
          <h2 id="tubes-heading" className="max-w-[16ch] text-[length:var(--text-2xl)]">
            {tubes.heading}
          </h2>
          <p className="mt-6 max-w-[62ch] text-[var(--muted)]">{tubes.body}</p>
          <TubeBench items={tubes.items} />
        </Section>
      ) : null}

      {/* 8. Bench four: the paint. */}
      {paint ? (
        <Section labelledBy="paint-heading" className="border-t border-[var(--rule)]">
          <h2 id="paint-heading" className="max-w-[20ch] text-[length:var(--text-2xl)]">
            {paint.heading}
          </h2>
          <p className="mt-6 max-w-[62ch] text-[var(--muted)]">{paint.body}</p>
          <PaintBench finishes={paint.finishes} />
        </Section>
      ) : null}

      {/* 9. The price of the wait. */}
      <Section labelledBy="price-heading" className="border-t border-[var(--rule)]">
        <h2 id="price-heading" className="max-w-[20ch] text-[length:var(--text-2xl)]">
          {rows.heading}
        </h2>
        <p className="mt-6 max-w-[62ch] text-[var(--muted)]">{rows.body}</p>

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
