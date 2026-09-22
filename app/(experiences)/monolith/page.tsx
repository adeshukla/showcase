import { monolith, monolithPage } from '@/content/experiences/monolith';
import { buildMetadata } from '@/lib/seo/metadata';
import { creativeWorkJsonLd } from '@/lib/seo/jsonld';
import JsonLd from '@/components/chrome/JsonLd';
import { sceneById } from '@/content';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Plate from '@/components/ui/Plate';
import ConceptCta from '@/components/ui/ConceptCta';
import Parallax from '@/components/primitives/Parallax';
import Reveal from '@/components/primitives/Reveal';
import SceneMount from '@/components/scenes/SceneMount';
import ExplodedView from '@/app/(experiences)/monolith/ExplodedView';

export const metadata = buildMetadata({
  title: monolith.meta.title,
  description: monolith.meta.description,
  path: '/monolith',
});

const scene = sceneById(monolith, 'turn');

export default function MonolithPage() {
  return (
    <>
      <JsonLd data={creativeWorkJsonLd(monolith)} />

      {/* 1. Hero — the wall label. The 3D canvas never mounts here, in any
          phase. The hero is text plus a still, and that is the single most
          important decision on this page for LCP. */}
      <Section className="pt-[clamp(7rem,18vh,12rem)]">
        <div className="grid gap-[clamp(2rem,5vw,4rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
          <div>
            <Eyebrow>{monolith.hero.eyebrow}</Eyebrow>
            <h1 className="mt-8 text-[length:var(--text-2xl)]">{monolith.hero.headline}</h1>
            <p className="prose-measure mt-8 text-[length:var(--text-lg)] text-[var(--muted)]">
              {monolith.hero.sub}
            </p>
          </div>
          <Plate plate={monolithPage.hero.plate} priority />
        </div>
      </Section>

      {/*
        2. The turn.

        On any capable device — phone included, at a DPR capped to 1.5 —
        SceneMount swaps the caption list for a real-time 3D clock pinned for
        250svh, turned by the scroll. The captions stay in the HTML as the text
        equivalent; reduced motion, low tier, no WebGL and no JS all land on
        exactly this list.
      */}
      <Section labelledBy="turn-heading" className="pb-12">
        <Eyebrow>{monolith.technique}</Eyebrow>
        <h2 id="turn-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {monolithPage.turn.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{scene.body}</p>
      </Section>

      <SceneMount name="monolith/turn" heavy>
        <ol className="mx-auto grid max-w-[var(--container-content)] gap-[clamp(1.5rem,3vw,3rem)] px-[var(--spacing-gutter)] pb-[var(--spacing-section)] lg:grid-cols-3">
          {monolithPage.turn.captions.map((caption, index) => (
            <li key={caption.id} className="border-t border-[var(--rule)] pt-5">
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)]">
                {String(index + 1).padStart(2, '0')}
              </p>
              <p className="mt-4 text-[length:var(--text-sm)]">{caption.text}</p>
            </li>
          ))}
        </ol>
      </SceneMount>

      {/* 3. Detail crops — pre-rendered stills, never live 3D. Phase 7 adds
          Parallax speed={0.08} to each. */}
      <Section labelledBy="details-heading">
        <Eyebrow>Detail</Eyebrow>
        <h2 id="details-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {monolithPage.details.heading}
        </h2>

        <ul className="mt-12 grid gap-[clamp(1.5rem,3vw,3rem)] lg:grid-cols-3">
          {monolithPage.details.items.map((detail) => (
            <li key={detail.id}>
              <div className="overflow-hidden rounded-[var(--radius-card)]">
                <Parallax speed={0.08}>
                  <Plate plate={detail.plate} />
                </Parallax>
              </div>
              <h3 className="mt-6 text-[length:var(--text-lg)]">{detail.title}</h3>
              <p className="mt-3 text-[length:var(--text-sm)] text-[var(--muted)]">{detail.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 4. Specification */}
      <Section labelledBy="spec-heading">
        <Eyebrow>Specification</Eyebrow>
        <h2 id="spec-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {monolithPage.spec.heading}
        </h2>

        <dl className="mt-10 grid gap-x-[clamp(1rem,3vw,3rem)] sm:grid-cols-[12rem_1fr]">
          {monolithPage.spec.rows.map((row) => (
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

      {/* 5. Exploded view. Phase 7 draws the line art in with DrawSVG; the
          parts list is the text equivalent and is here from the start. */}
      <Section labelledBy="exploded-heading">
        <Eyebrow>Construction</Eyebrow>
        <h2 id="exploded-heading" className="mt-6 text-[length:var(--text-2xl)]">
          {monolithPage.exploded.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{monolithPage.exploded.body}</p>

        <Reveal variant="draw" className="mt-12 overflow-x-auto">
          <ExplodedView parts={monolithPage.exploded.parts} />
        </Reveal>

        <ol className="mt-12 grid gap-[clamp(1rem,2vw,2rem)] sm:grid-cols-2 lg:grid-cols-3">
          {monolithPage.exploded.parts.map((part, index) => (
            <li key={part.id} className="border-t border-[var(--rule)] pt-5">
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)]">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-3 text-[length:var(--text-lg)]">{part.label}</h3>
              <p className="mt-2 text-[length:var(--text-sm)] text-[var(--muted)]">{part.note}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* 6. Close */}
      <Section labelledBy="close-heading">
        <h2 id="close-heading" className="text-[length:var(--text-2xl)]">
          {monolithPage.close.heading}
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">{monolithPage.close.body}</p>
        <p className="mt-8 text-[length:var(--text-xl)] tabular-nums">{monolithPage.close.price}</p>
        <p className="text-[length:var(--text-xs)] text-[var(--muted)]">{monolithPage.close.date}</p>
        <ConceptCta label={monolithPage.close.cta} />
      </Section>
    </>
  );
}
