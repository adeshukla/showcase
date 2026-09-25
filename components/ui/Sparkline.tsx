/**
 * Sparkline — eight months behind a headline figure.
 *
 * A Server Component with no JavaScript in it at all. The line draws itself in
 * as the tile arrives, from a native scroll-driven animation declared in
 * `app/globals.css` (`.spark`), which means it costs nothing at runtime and
 * cannot contend with anything else for the main thread. Without
 * `animation-timeline` support, or under reduced motion, the line is simply
 * drawn — the final state is the fallback, as it is everywhere else here.
 *
 * `aria-hidden`, deliberately. The figure and its label are already text
 * beside it; a screen reader being read eight unlabelled numbers is worse than
 * a screen reader being read the number that matters.
 *
 * A single number says a product works. A shape says *when* it started
 * working, which is the question a buyer is actually asking and the one a
 * marketing page almost never answers.
 */
export default function Sparkline({
  series,
  className,
}: {
  series: readonly number[];
  className?: string;
}) {
  if (series.length < 2) return null;

  const W = 100;
  const H = 26;
  const min = Math.min(...series);
  const max = Math.max(...series);
  // A flat series would divide by zero and, worse, draw along the bottom edge;
  // give it a mid-height line instead.
  const range = max - min || 1;

  const points = series
    .map((value, i) => {
      const x = (i / (series.length - 1)) * W;
      const y = H - ((value - min) / range) * (H - 3) - 1.5;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden="true"
      preserveAspectRatio="none"
      className={className}
    >
      <polyline
        className="spark"
        points={points}
        pathLength="1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
