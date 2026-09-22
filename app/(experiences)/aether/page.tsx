import { aether, aetherPage } from '@/content/experiences/aether';
import { buildMetadata } from '@/lib/seo/metadata';
import { creativeWorkJsonLd } from '@/lib/seo/jsonld';
import JsonLd from '@/components/chrome/JsonLd';
import { sceneById } from '@/content';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Plate from '@/components/ui/Plate';
import ConceptCta from '@/components/ui/ConceptCta';

export const metadata = buildMetadata({
  title: aether.meta.title,
  description: aether.meta.description,
  path: '/aether',
});

const scene = sceneById(aether, 'sequence');

export default function AetherPage() {
  return (
    <>
      <JsonLd data={creativeWorkJsonLd(aether)} />

      {/* 1. Hero. The h1 is the LCP element — server-rendered text, never the
          canvas and never a dynamically imported component. */}
      <Section defer={false} className="pt-[clamp(7rem,18vh,12rem)]">
        <Eyebrow>{aether.hero.eyebrow}</Eyebrow>
        <h1 className="mt-8 text-[length:var(--text-3xl)]">{aether.hero.headline}</h1>
        <p className="prose-measure mt-8 text-[length:var(--text-lg)] text-[var(--muted)]">
          {aether.hero.sub}
        </p>
        <p className="mt-8 font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] tracking-[0.08em] text-[var(--accent)]">
          {aetherPage.specLine}
        </p>
      </Section>

      {/*
        2. The scrub.

        Phase 5 wraps this section in <SceneMount name="aether/sequence"
        minHeight="300svh" heavy> and the canvas draws over it. Everything below
        is the server-rendered fallback that stays in the HTML permanently: the
        poster, the heading, and all three captions as real text. Under reduced
        motion, below 1024px, on low tier and with no JS, this *is* the scene.
      */}
      <Section labelledBy="sequence-heading">
        <Eyebrow>{aether.technique}</Eyebrow>
        <h2 id="sequence-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {scene.headline}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{scene.body}</p>

        <Plate plate={aetherPage.sequence.plate} className="mt-12" priority />

        <ol className="mt-12 grid gap-[clamp(1.5rem,3vw,3rem)] lg:grid-cols-3">
          {aetherPage.sequence.captions.map((caption, index) => (
            <li key={caption.id} className="border-t border-[var(--rule)] pt-5">
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)]">
                {String(index + 1).padStart(2, '0')}
              </p>
              <p className="mt-4 text-[length:var(--text-sm)]">{caption.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* 3. Spec grid */}
      <Section labelledBy="stats-heading">
        <Eyebrow>Measured</Eyebrow>
        <h2 id="stats-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {aetherPage.stats.heading}
        </h2>

        <dl className="mt-12 grid grid-cols-2 gap-x-[clamp(1rem,3vw,3rem)] gap-y-[clamp(2rem,4vw,3.5rem)] lg:grid-cols-3">
          {aetherPage.stats.items.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse border-t border-[var(--rule)] pt-5">
              <dt className="mt-2 text-[length:var(--text-xs)] text-[var(--muted)]">{stat.label}</dt>
              <dd className="text-[length:var(--text-2xl)] tabular-nums">
                {stat.value}
                <span className="text-[length:var(--text-lg)] text-[var(--muted)]">{stat.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* 4. Materials — split detail. Phase 5 adds Parallax speed={-0.12} to the
          plate inside a clipped frame. Nothing else moves here. */}
      <Section labelledBy="materials-heading">
        <div className="grid gap-[clamp(2rem,5vw,4rem)] lg:grid-cols-2 lg:items-center">
          <div>
            <Eyebrow>Materials</Eyebrow>
            <h2 id="materials-heading" className="mt-6 text-[length:var(--text-2xl)]">
              {aetherPage.materials.heading}
            </h2>
            {aetherPage.materials.body.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="prose-measure mt-6 text-[var(--muted)]">
                {paragraph}
              </p>
            ))}
          </div>
          <Plate plate={aetherPage.materials.plate} />
        </div>
      </Section>

      {/* 5. Colourways. Phase 5 makes this an interactive radio group that
          cross-fades the poster and shifts the accent custom property. */}
      <Section labelledBy="colourways-heading">
        <Eyebrow>Colourways</Eyebrow>
        <h2 id="colourways-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {aetherPage.colourways.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{aetherPage.colourways.body}</p>

        <ul className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] sm:grid-cols-3">
          {aetherPage.colourways.options.map((option) => (
            <li
              key={option.id}
              className="rounded-[var(--radius-card)] border border-[var(--rule)] p-[clamp(1.25rem,3vw,2rem)]"
            >
              <h3 className="text-[length:var(--text-lg)]">{option.name}</h3>
              <p className="mt-3 text-[length:var(--text-sm)] text-[var(--muted)]">{option.hint}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 6. Specification */}
      <Section labelledBy="spec-heading">
        <Eyebrow>Specification</Eyebrow>
        <h2 id="spec-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {aetherPage.spec.heading}
        </h2>

        <dl className="mt-10 grid gap-x-[clamp(1rem,3vw,3rem)] sm:grid-cols-[12rem_1fr]">
          {aetherPage.spec.rows.map((row) => (
            <div key={row.label} className="contents">
              <dt className="border-t border-[var(--rule)] py-4 text-[length:var(--text-xs)] tracking-[0.12em] text-[var(--muted)] uppercase">
                {row.label}
              </dt>
              <dd className="border-t border-[var(--rule)] py-4 text-[length:var(--text-sm)] max-sm:border-t-0 max-sm:pt-0">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* 7. Close */}
      <Section labelledBy="close-heading">
        <h2 id="close-heading" className="text-[length:var(--text-2xl)]">
          {aetherPage.close.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{aetherPage.close.body}</p>
        <p className="mt-8 text-[length:var(--text-xl)] tabular-nums">{aetherPage.close.price}</p>
        <p className="text-[length:var(--text-xs)] text-[var(--muted)]">{aetherPage.close.date}</p>
        <ConceptCta label={aetherPage.close.cta} />
      </Section>
    </>
  );
}
