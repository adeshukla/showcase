import Image from 'next/image';
import Link from 'next/link';
import { experiences } from '@/content';
import { hub } from '@/content/hub';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Reveal from '@/components/primitives/Reveal';
import SplitLines from '@/components/primitives/SplitLines';
import ScrubText from '@/components/primitives/ScrubText';

/**
 * The five brand experiences, one row each, after the film.
 * Owner: Reveal (rows), SplitLines (heading), ScrubText (statement) — all
 *   server-rendered at their final state, all inert under reduced motion.
 *
 * The film shows the five as exhibits; this says what each one is for and
 * what it measured. The accent rule is drawn in the brand's own colour by
 * putting that brand's theme class on the rule alone, so no colour is copied
 * out of app/globals.css.
 */
export default function HubDisciplines() {
  const { disciplines, measured } = hub;
  return (
    <Section className="hub-disciplines">
      <Eyebrow>{disciplines.eyebrow}</Eyebrow>
      <SplitLines
        as="h2"
        className="mt-6 max-w-[20ch] text-[length:var(--text-2xl)] leading-[1.02]"
        stagger={0.08}
      >
        {disciplines.heading}
      </SplitLines>

      <ScrubText className="mt-10 max-w-[38ch] text-[length:var(--text-xl)] leading-[1.25]">
        {disciplines.statement}
      </ScrubText>

      <Reveal as="ol" variant="rise" stagger={0.07} itemAs="li" className="mt-16 grid gap-0">
        {experiences.map((experience, i) => {
          const m = measured[experience.slug];
          return (
            <Link
              key={experience.slug}
              prefetch={false}
              href={`/${experience.slug}`}
              className="disc-row grid items-center gap-x-[clamp(1rem,3vw,3rem)] gap-y-4 border-t border-[var(--rule)] py-[clamp(1.5rem,3.5vw,2.75rem)] md:grid-cols-[3rem_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,14rem)]"
            >
              <i aria-hidden="true" className={`disc-row__rule theme-${experience.slug}`} />
              <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] tabular-nums">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="block">
                <span className="disc-row__name block text-[length:var(--text-2xl)] leading-[1]">
                  {experience.brand}
                </span>
                <span className="mt-3 block text-[length:var(--text-sm)] text-[var(--muted)]">
                  {experience.tagline}
                </span>
              </span>
              <span className="block">
                <span className="block text-[length:var(--text-base)]">{experience.technique}</span>
                {m ? (
                  <span className="mt-2 block font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.08em] text-[var(--muted)] uppercase tabular-nums">
                    LCP {m.lcp} ms · TBT {m.tbt} ms · Perf {m.perf}
                  </span>
                ) : null}
              </span>
              <span className="disc-row__shot block overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)]">
                <Image
                  src={`/img/hub/${experience.slug}.webp`}
                  alt={`A section of the ${experience.brand} page: ${experience.technique.toLowerCase()}.`}
                  width={900}
                  height={506}
                  sizes="(min-width: 768px) 14rem, 100vw"
                  className="w-full"
                />
              </span>
            </Link>
          );
        })}
      </Reveal>
      <p className="mt-6 text-[length:var(--text-2xs)] text-[var(--muted)]">{disciplines.measuredNote}</p>
    </Section>
  );
}
