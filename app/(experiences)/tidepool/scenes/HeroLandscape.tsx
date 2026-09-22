import Parallax from '@/components/primitives/Parallax';

/**
 * HeroLandscape
 * Owner: GSAP, through Parallax (one ScrollTrigger scrub per layer, on y).
 * Reduced motion / low tier: the three layers sit at rest. It is still a
 *   finished illustration.
 * Mobile: identical, at the container's width.
 *
 * Three layers — haze and sun, the headland, the foreground rocks — at the
 * speeds the brief sets (−0.18, −0.08, +0.06). None exceeds |0.2|.
 *
 * Drawn as SVG in the theme's own colours rather than photographed: the brief
 * allows "a single image with CSS-layered gradients", it costs a few hundred
 * bytes instead of three 180 KB WebPs, and the three layers are separated by
 * construction, which a stock photograph never is. Decorative: the words that
 * matter are the h1 above it.
 */

const W = 1600;
const H = 640;

function Layer({ speed, children }: { speed: number; children: React.ReactNode }) {
  return (
    <Parallax speed={speed} className="absolute inset-0">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="h-full w-full">
        {children}
      </svg>
    </Parallax>
  );
}

export default function HeroLandscape() {
  return (
    <div
      aria-hidden="true"
      className="relative mt-16 aspect-[5/2] w-full overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)]"
      style={{
        background:
          'linear-gradient(180deg, color-mix(in oklch, var(--accent) 22%, var(--bg-raised)) 0%, var(--bg-raised) 70%)',
      }}
    >
      {/* 1 — sun and haze, furthest away, moves most against the scroll */}
      <Layer speed={-0.18}>
        <circle
          cx="1180"
          cy="250"
          r="120"
          style={{ fill: 'color-mix(in oklch, var(--bg-raised) 70%, oklch(0.85 0.09 70))' }}
        />
        <path
          d="M0 360 C260 330 420 380 700 350 S1200 320 1600 350 V640 H0Z"
          style={{ fill: 'color-mix(in oklch, var(--accent) 16%, var(--bg-raised))' }}
        />
      </Layer>

      {/* 2 — the headland */}
      <Layer speed={-0.08}>
        <path
          d="M0 470 C180 440 300 380 460 360 C560 348 620 300 720 296 C820 292 880 360 990 380 C1120 404 1260 430 1600 440 V640 H0Z"
          style={{ fill: 'color-mix(in oklch, var(--accent) 45%, var(--fg))', opacity: 0.55 }}
        />
      </Layer>

      {/* 3 — foreground rocks and tide line, closest, moves with the scroll */}
      <Layer speed={0.06}>
        <path
          d="M0 560 C120 520 220 540 300 510 C380 480 430 520 520 530 C640 544 760 500 880 520 C1040 546 1180 520 1320 540 C1440 556 1520 540 1600 548 V640 H0Z"
          style={{ fill: 'color-mix(in oklch, var(--fg) 78%, oklch(0.5 0.08 45))' }}
        />
        <path
          d="M0 596 C200 586 400 604 640 594 S1100 584 1600 598"
          fill="none"
          strokeWidth="2"
          style={{ stroke: 'var(--bg-raised)', opacity: 0.6 }}
        />
      </Layer>
    </div>
  );
}
