import Image from 'next/image';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Reveal from '@/components/primitives/Reveal';
import ConceptCta from '@/components/ui/ConceptCta';
import StickyGallery from '@/components/verticals/StickyGallery';
import CountUp from '@/app/(experiences)/aether/scenes/CountUp';
import type { Vertical } from '@/content/types';

/**
 * The industry-template renderer.
 *
 * The five brand experiences under `app/(experiences)/` are each a bespoke page
 * because each exists to demonstrate a *different* animation discipline. These
 * five are the opposite: one system, dressed five ways, because the thing being
 * shown is that a business can adopt it. A shared renderer is therefore the
 * honest implementation as well as the small one — if each vertical were hand
 * built, the templates would not actually be templates.
 *
 * Everything on the page is server-rendered text and `next/image`. The one
 * client component is the gallery, and it enhances markup that is already
 * complete (components/verticals/StickyGallery.tsx).
 */
export default function VerticalPage({ vertical }: { vertical: Vertical }) {
  const { hero, gallery, stats, rows, close, adopt, industry, brand } = vertical;
  const tall = vertical.slug === 'offcut';
  // A screenshot-led vertical shows whole frames; a photographic one fills.
  const fit = hero.layout === 'split' ? 'contain' : 'cover';

  return (
    <>
      {/* 1. Hero. Two layouts, because a photograph and a product screenshot
          want opposite things: a photograph is atmosphere and takes type on top
          of it, a screenshot is the subject and has to be looked at. Setting
          this headline over the Ledgerly dashboard was unreadable at every
          scrim strength — the fix is a frame, not a darker overlay. */}
      {hero.layout === 'split' ? (
        <section className="mx-auto grid max-w-[var(--container-wide,88rem)] items-center gap-[clamp(2.5rem,5vw,4.5rem)] px-[var(--spacing-gutter)] pt-[clamp(6rem,16vh,10rem)] pb-[clamp(3rem,8vh,6rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <Eyebrow>{hero.eyebrow}</Eyebrow>
            {/* A step smaller than the full-bleed hero: here the headline shares
                the fold with the screenshot, and at 3xl it pushed the sub-line
                and the call to action below it. */}
            <h1 className="mt-5 max-w-[18ch] text-[length:var(--text-2xl)] [overflow-wrap:anywhere] xl:text-[length:var(--text-3xl)]">
              {hero.headline}
            </h1>
            <p className="mt-6 max-w-[48ch] text-[length:var(--text-lg)] text-[var(--muted)]">
              {hero.sub}
            </p>
            <ConceptCta label={hero.cta} />
          </div>

          <figure className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)] shadow-[0_30px_80px_-40px_rgb(0_0_0/0.45)]">
            <Image
              src={hero.plate.src}
              alt={hero.plate.alt}
              width={hero.plate.width}
              height={hero.plate.height}
              priority
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="w-full"
            />
          </figure>
        </section>
      ) : (
        <section className="relative isolate flex min-h-[88svh] items-end overflow-hidden">
          <Image
            src={hero.plate.src}
            alt={hero.plate.alt}
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/55 to-[var(--bg)]/20" />

          <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[clamp(3rem,9vh,6rem)]">
            <Eyebrow className="text-[var(--fg)]">{hero.eyebrow}</Eyebrow>
            <h1 className="mt-5 max-w-[16ch] text-[length:var(--text-3xl)] [overflow-wrap:anywhere] lg:text-[length:var(--text-4xl)]">
              {hero.headline}
            </h1>
            <p className="mt-6 max-w-[54ch] text-[length:var(--text-lg)] text-[var(--muted)]">
              {hero.sub}
            </p>
            <ConceptCta label={hero.cta} />
          </div>
        </section>
      )}

      {/* 2. The signature: a pinned cross-fade through the business's own
          photography. Unpinned, it is the same pictures as a plain stack. */}
      <Section labelledBy="gallery-heading" className="pb-10">
        <Eyebrow>{industry}</Eyebrow>
        <h2 id="gallery-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {gallery.heading}
        </h2>
        <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{gallery.body}</p>
      </Section>
      <StickyGallery frames={gallery.frames} tall={tall} fit={fit} />

      {/* 3. The numbers a business of this kind actually quotes. */}
      <Section labelledBy="stats-heading">
        <h2 id="stats-heading" className="text-[length:var(--text-2xl)]">
          {stats.heading}
        </h2>
        <Reveal as="ul" itemAs="li" stagger={0.06} className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {stats.items.map((stat) => (
            <div key={stat.label} className="border-t border-[var(--rule)] pt-5">
              <p className="text-[length:var(--text-3xl)] tabular-nums">
                <CountUp value={stat.value} />
                {stat.unit ? <span className="text-[var(--accent)]">{stat.unit}</span> : null}
              </p>
              <p className="mt-2 text-[length:var(--text-sm)] text-[var(--muted)]">{stat.label}</p>
            </div>
          ))}
        </Reveal>
      </Section>

      {/* 4. The list: the menu, the rooms, the timetable, the plans, the range.
          One shape, because a template's job is a slot you can see your own
          content sitting in. */}
      <Section labelledBy="rows-heading">
        <h2 id="rows-heading" className="text-[length:var(--text-2xl)]">
          {rows.heading}
        </h2>
        <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{rows.body}</p>

        <div className="mt-12 overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--rule)]">
                {rows.columns.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="py-3 pr-6 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] font-normal tracking-[0.14em] text-[var(--muted)] uppercase"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.items.map((row) => (
                <tr key={row.id} className="border-b border-[var(--rule)] align-baseline">
                  <th scope="row" className="py-5 pr-6 text-[length:var(--text-base)] font-normal">
                    {row.name}
                  </th>
                  <td className="py-5 pr-6 text-[length:var(--text-sm)] text-[var(--muted)]">{row.meta}</td>
                  <td className="py-5 pr-6 text-[length:var(--text-sm)] text-[var(--muted)]">{row.detail}</td>
                  {row.price ? (
                    <td className="py-5 text-[length:var(--text-sm)] tabular-nums">{row.price}</td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* 5. What a real business would change. The page is a sales tool for the
          template, so it says so plainly rather than pretending to be a shop. */}
      <Section labelledBy="adopt-heading" className="border-t border-[var(--rule)]">
        <Eyebrow>Adopting this</Eyebrow>
        <h2 id="adopt-heading" className="mt-6 text-[length:var(--text-2xl)]">
          What you would change
        </h2>
        <p className="mt-5 max-w-[60ch] text-[var(--muted)]">
          {brand} is invented. The layout, the motion and the performance work are not — they are
          the deliverable. Swapping a business in means replacing these, and nothing else.
        </p>
        <Reveal as="ol" itemAs="li" stagger={0.05} className="mt-10 grid gap-5">
          {adopt.map((item, index) => (
            <div key={item} className="flex gap-5 border-t border-[var(--rule)] pt-5">
              <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <p className="max-w-[60ch]">{item}</p>
            </div>
          ))}
        </Reveal>
      </Section>

      <Section labelledBy="close-heading">
        <h2 id="close-heading" className="text-[length:var(--text-3xl)]">
          {close.heading}
        </h2>
        <p className="mt-6 max-w-[54ch] text-[var(--muted)]">{close.body}</p>
        <ConceptCta label={close.cta} />
      </Section>
    </>
  );
}
