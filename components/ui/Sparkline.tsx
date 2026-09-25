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

  const coords = series.map((value, i) => ({
    x: (i / (series.length - 1)) * W,
    y: H - ((value - min) / range) * (H - 3) - 1.5,
  }));
  const points = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

  // The polyline's length, in viewBox units, worked out here rather than left
  // to `pathLength="1"`.
  //
  // `pathLength` is the tidy way to normalise a dash to a path and it does not
  // survive `vector-effect: non-scaling-stroke`, which makes Chrome resolve the
  // dash in *screen* space. Under `preserveAspectRatio="none"` the screen path
  // is more than twice the user-space path, so the dash ran out before the line
  // did and every sparkline ended in a detached stub. Two passes were lost to
  // it; the vector-effect is gone and the length is summed here, exactly.
  //
  // A single percent of slack on top, so floating-point rounding can never
  // shave the last pixel of the tail.
  const length = coords.reduce(
    (total, point, i) =>
      i === 0 ? 0 : total + Math.hypot(point.x - coords[i - 1]!.x, point.y - coords[i - 1]!.y),
    0,
  ) * 1.01;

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
        style={{ ['--spark-len' as string]: length.toFixed(2) }}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
