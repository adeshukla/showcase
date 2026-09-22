import type { Metadata } from 'next';
import Reveal from '@/components/primitives/Reveal';
import Parallax from '@/components/primitives/Parallax';
import Marquee from '@/components/primitives/Marquee';
import SplitLines from '@/components/primitives/SplitLines';
import StageDemo from '@/app/%5Fdev/primitives/StageDemo';
import MotionStateReadout from '@/app/%5Fdev/primitives/MotionStateReadout';

/**
 * The primitives, side by side, in one place.
 *
 * Not part of the site: excluded from the sitemap, disallowed in robots.txt and
 * noindex here as well. The folder is `%5Fdev` rather than `_dev` because Next
 * treats an underscore-prefixed folder as private and does not route it at all;
 * %5F is the documented escape that gives the URL /_dev/primitives. It exists so each primitive can be seen working *and*
 * degrading without navigating five brand pages.
 *
 * **How to check the reduced-motion path**, which is an acceptance criterion on
 * every primitive: DevTools → Rendering → Emulate CSS media feature
 * `prefers-reduced-motion: reduce`, then reload. The readout at the top of this
 * page reports what the provider currently sees.
 */
export const metadata: Metadata = {
  title: 'Primitives',
  robots: { index: false, follow: false },
};

const marqueeSamples = [
  'transform and opacity only',
  'prefers-reduced-motion is a hard requirement',
  'one rAF loop per page',
  'pin with StickyStage, never by hand',
  'split after document.fonts.ready',
];

function Row({
  title,
  contract,
  children,
}: {
  title: string;
  contract: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-[var(--rule)] py-[clamp(3rem,8vh,6rem)]">
      <h2 className="text-[length:var(--text-xl)]">{title}</h2>
      <p className="prose-measure mt-3 text-[length:var(--text-sm)] text-[var(--muted)]">
        {contract}
      </p>
      <div className="mt-10">{children}</div>
    </section>
  );
}

export default function PrimitivesPage() {
  return (
    <main id="main" className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] py-[clamp(3rem,8vh,6rem)]">
      <h1 className="text-[length:var(--text-2xl)]">Primitives</h1>
      <p className="prose-measure mt-4 text-[var(--muted)]">
        Internal. Every primitive below must be seen in both motion states before it is done.
        DevTools → Rendering → Emulate CSS media feature <code>prefers-reduced-motion</code>.
      </p>

      <MotionStateReadout />

      <Row
        title="Reveal"
        contract="Motion whileInView, once: true, margin -15%. Under reduced motion there is no Motion element at all — children render at final state."
      >
        <div className="flex flex-col gap-12">
          {(['rise', 'fade', 'mask', 'scale'] as const).map((variant) => (
            <div key={variant}>
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)]">
                variant=&quot;{variant}&quot;
              </p>
              <Reveal variant={variant} className="mt-3">
                <p className="rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-6">
                  The quick brown fox jumps over the lazy dog.
                </p>
              </Reveal>
            </div>
          ))}

          <div>
            <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)]">
              stagger=&#123;0.06&#125; itemAs=&quot;li&quot; — each direct child offset by 60ms
            </p>
            {/* itemAs="li" so the <li> is the animated wrapper itself — passing
                <li> children here would put a div between <ul> and <li>. */}
            <Reveal
              as="ul"
              itemAs="li"
              stagger={0.06}
              className="mt-3 grid gap-3 sm:grid-cols-3"
            >
              {['One', 'Two', 'Three', 'Four', 'Five', 'Six'].map((item) => (
                <span
                  key={item}
                  className="block rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-6"
                >
                  {item}
                </span>
              ))}
            </Reveal>
          </div>
        </div>
      </Row>

      <Row
        title="Parallax"
        contract="Motion useScroll + useTransform on y. Speed clamped to ±0.4 at runtime; no layer on this site exceeds ±0.2. Static under reduced motion and on low tier."
      >
        <div className="grid gap-6 sm:grid-cols-3">
          {([-0.18, -0.08, 0.06] as const).map((speed) => (
            <div key={speed} className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)]">
              <Parallax speed={speed}>
                <div className="plate flex aspect-[4/5] items-center justify-center bg-[var(--bg-raised)]">
                  <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-xs)]">
                    speed {speed}
                  </span>
                </div>
              </Parallax>
            </div>
          ))}
        </div>
      </Row>

      <Row
        title="SplitLines"
        contract="GSAP SplitText after document.fonts.ready, re-split on width change only, revert on cleanup. Container carries aria-label; spans are aria-hidden. Never applied under reduced motion."
      >
        <SplitLines as="h3" by="chars" className="text-[length:var(--text-2xl)]">
          Letters with a temper
        </SplitLines>

        <SplitLines className="prose-measure mt-8 text-[length:var(--text-lg)]">
          This paragraph is split by lines, because splitting a paragraph by characters creates
          hundreds of nodes and tells a screen reader nothing. Resize the window: the lines re-split
          and the masks stay where they belong.
        </SplitLines>
      </Row>

      <Row
        title="StickyStage"
        contract="GSAP pin + scrub. Progress arrives by callback, never by re-render. Under reduced motion it does not pin and onProgress fires once with 0."
      >
        <StageDemo />
      </Row>

      <Row
        title="Marquee"
        contract="One translate3d written by the rAF governor. Pauses offscreen, on hover and on focus-within. Static under reduced motion and on low tier."
      >
        <Marquee
          label="Project rules"
          className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)] py-5"
        >
          {marqueeSamples.map((sample) => (
            <span key={sample} className="px-8 text-[length:var(--text-lg)] whitespace-nowrap">
              {sample}
            </span>
          ))}
        </Marquee>
        <p className="mt-4 text-[length:var(--text-xs)] text-[var(--muted)]">
          Hover it, or tab into it, and it stops.
        </p>
      </Row>
    </main>
  );
}
