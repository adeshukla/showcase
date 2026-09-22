/**
 * FeatureIcon
 * Owner: CSS, through <Reveal variant="draw"> on the parent: each stroke is a
 *   `.draw-path` with pathLength=1, drawn in once when the card enters.
 * Reduced motion / no JS: the finished icon. Nothing moves.
 *
 * These replace the three dotLottie animations the brief specified. Drawn
 * strokes in the page's own line style say the same thing, cost ~400 bytes
 * each instead of a 120 KB .lottie plus a WASM renderer, and need no licence.
 * docs/DECISIONS.md, 2026-09-22.
 */

const PATHS: Record<string, readonly string[]> = {
  // Root cause: a log, one line singled out and magnified.
  cause: [
    'M6 10 H30',
    'M6 18 H22',
    'M6 26 H26',
    'M6 34 H18',
    'M34 30 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0',
    'M40 36 L46 42',
  ],
  // Flake detection: a retry loop, marked.
  flake: ['M10 24 a14 14 0 1 1 4.1 9.9', 'M10 36 V26 H20', 'M30 18 L38 26', 'M38 18 L30 26'],
  // Minutes attributed: bars, two of them tall.
  cost: ['M8 40 H44', 'M12 40 V30', 'M20 40 V12', 'M28 40 V16', 'M36 40 V32', 'M42 40 V36'],
};

export default function FeatureIcon({ name }: { name: keyof typeof PATHS | string }) {
  const paths = PATHS[name] ?? [];
  return (
    <svg viewBox="0 0 52 52" aria-hidden="true" className="size-12">
      {paths.map((d, index) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          className="draw-path"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ ['--path-delay' as string]: `${index * 0.12}s` }}
        />
      ))}
    </svg>
  );
}
