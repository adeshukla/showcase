import Link from 'next/link';
import { buildMetadata } from '@/lib/seo/metadata';
import { site } from '@/content/site';
import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';

export const metadata = buildMetadata({
  title: 'About',
  description:
    'What this lab is, how it is built, what it deliberately does not do, and what was cut to stay inside the performance budget.',
  path: '/about',
});

const stack = [
  { label: 'Framework', value: 'Next.js 16, App Router, every route static' },
  { label: 'Styling', value: 'Tailwind v4, CSS-first tokens, five theme blocks' },
  { label: 'Scroll and scrub', value: 'GSAP + ScrollTrigger, one ticker shared with Lenis' },
  { label: 'Component motion', value: 'Motion, imported per route rather than globally' },
  { label: '3D', value: 'React Three Fiber, frameloop="demand"' },
  { label: 'Vector', value: 'DrawSVG, MorphSVG, dotLottie' },
];

const rules = [
  {
    title: 'Content is server-rendered HTML',
    body: 'Every heading, paragraph and caption is in the server response. Animation reveals content; it never contains it. Nothing indexable lives inside a canvas or behind a client-only import. Disable JavaScript and every page is still a complete document.',
  },
  {
    title: 'Reduced motion is a hard requirement',
    body: 'Under prefers-reduced-motion: reduce, every page presents its complete, final, readable state with no scroll-linked and no automatic movement. Not a degraded page — an equivalent one. Scenes branch at mount rather than cancelling animations after they start.',
  },
  {
    title: 'Transform and opacity only',
    body: 'Nothing animates width, height, top, left, margin or padding. No preemptive will-change. Everything that moves during a scroll runs on the compositor.',
  },
  {
    title: 'Capability decides, not screen size',
    body: 'A phone runs the same scenes a laptop does — the image sequence against a half-size frame set, the WebGL scene at a device pixel ratio capped to 1.5. What switches them off is a device that says it cannot cope: save-data, a 2G connection, too few cores. On those the sequence becomes a static poster and the WebGL scene never mounts, and not one frame, model or HDRI byte is requested. That is a runtime decision from real device signals, not a media query.',
  },
  {
    title: 'The budget is enforced, not intended',
    body: 'Lighthouse runs on every pull request against a throttled mid-range Android profile, and a breached budget fails the build. When a technique cannot hit its budget, the technique gets cut rather than the budget raised.',
  },
];

const cuts = [
  {
    title: 'The nav no longer hides on scroll',
    body: 'It was built with Motion, which put the library in the shared bundle of every route: 41 KB of JavaScript and roughly 150 ms of LCP, for a nicety on the chrome. Three routes went over budget on pages containing nothing but text. Cut.',
  },
  {
    title: 'Video scrubbing, then WebCodecs',
    body: 'Seeking a video element to a non-keyframe forces the decoder back to the previous keyframe, so it stutters; forcing keyframes fixes it at roughly five times the file size. WebCodecs is frame-exact and genuinely the future, but it is still a working draft and needs a demuxer. An image sequence drawn to canvas is what ships.',
  },
];

export default function AboutPage() {
  return (
    <>
      <Section className="pt-[clamp(4rem,12vh,9rem)] pb-[clamp(3rem,8vh,6rem)]">
        <Eyebrow>About</Eyebrow>
        <h1 className="mt-6 text-[length:var(--text-2xl)]">
          Heavy animation and good Core Web Vitals are not mutually exclusive.
        </h1>
        <p className="prose-measure mt-8 text-[length:var(--text-lg)] text-[var(--muted)]">
          That is the claim this site exists to test. Five fictional-brand landing pages, each built
          around a different animation discipline, each holding a performance budget that is checked
          mechanically rather than hoped for. The brands do not exist. The engineering does.
        </p>
      </Section>

      <Section labelledBy="rules-heading">
        <Eyebrow>The rules</Eyebrow>
        <h2 id="rules-heading" className="mt-6 text-[length:var(--text-2xl)]">
          Five things that are never traded away
        </h2>

        <ol className="mt-12 flex flex-col gap-[clamp(2rem,4vw,3rem)]">
          {rules.map((rule, index) => (
            <li key={rule.title} className="grid gap-4 border-t border-[var(--rule)] pt-6 lg:grid-cols-[4rem_1fr]">
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)]">
                {String(index + 1).padStart(2, '0')}
              </p>
              <div>
                <h3 className="text-[length:var(--text-lg)]">{rule.title}</h3>
                <p className="prose-measure mt-3 text-[var(--muted)]">{rule.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="stack-heading">
        <Eyebrow>Stack</Eyebrow>
        <h2 id="stack-heading" className="mt-6 text-[length:var(--text-2xl)]">
          What it is built with
        </h2>

        <dl className="mt-10 grid gap-x-[clamp(1rem,3vw,3rem)] sm:grid-cols-[12rem_1fr]">
          {stack.map((row) => (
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

      <Section labelledBy="cuts-heading">
        <Eyebrow>Honestly</Eyebrow>
        <h2 id="cuts-heading" className="mt-6 text-[length:var(--text-2xl)]">
          What was cut, and why
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">
          A portfolio that only lists what worked is not worth reading. Every trade-off on this
          project is written down as it is taken, with the numbers that forced it.
        </p>

        <ul className="mt-12 flex flex-col gap-[clamp(2rem,4vw,3rem)]">
          {cuts.map((cut) => (
            <li key={cut.title} className="border-t border-[var(--rule)] pt-6">
              <h3 className="text-[length:var(--text-lg)]">{cut.title}</h3>
              <p className="prose-measure mt-3 text-[var(--muted)]">{cut.body}</p>
            </li>
          ))}
        </ul>

        <p className="prose-measure mt-12 text-[var(--muted)]">
          The full accounting — every route&rsquo;s field numbers, and what they cost — lands when
          the seventeen landing pages do. Sources and licences for everything on the site are on the{' '}
          <Link className="text-[var(--fg)] underline underline-offset-4" href="/colophon">
            colophon
          </Link>
          .
        </p>
      </Section>

      <Section labelledBy="who-heading">
        <h2 id="who-heading" className="text-[length:var(--text-2xl)]">
          Who built it
        </h2>
        <p className="prose-measure mt-6 text-[var(--muted)]">
          {site.author.name}, a front-end engineer. The rest of the work, and the things that are
          not concept pieces, are at{' '}
          <a className="text-[var(--fg)] underline underline-offset-4" href={site.author.url}>
            devstash.me
          </a>
          .
        </p>
      </Section>
    </>
  );
}
