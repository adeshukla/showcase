/**
 * DecayCurve — three notes over twelve hours.
 *
 * A Server Component: an SVG chart with no JavaScript, no tooltip and no
 * hover. Everything it has to say is drawn or written.
 *
 * **The x axis is hours, not samples.** The readings were taken at 0, ½, 1,
 * 2, 3, 4, 6, 9 and 12 hours — unevenly, the way anyone actually sniffs a
 * blotter through a working day. Plotting them at even intervals would be
 * the ordinary way to do it and would stretch the first hour to a third of
 * the chart, which is precisely the impression the page is arguing against.
 * So the axis is linear in time and the samples land where they fall.
 *
 * **No legend box.** Each line is labelled at its own last visible point, so
 * the eye never has to travel to a key and match a colour — which is also
 * why the three are distinguished by dash pattern as well as by hue (WCAG
 * 1.4.1: colour is never the only channel).
 */

export interface Series {
  id: string;
  label: string;
  /** Percent of that note's own peak intensity, at each hour in `hours`. */
  values: readonly number[];
}

const W = 900;
const H = 340;
const PAD = { top: 20, right: 88, bottom: 40, left: 40 };

/** Dash patterns carry the same information as the colours do. */
const DASH = [undefined, '7 4', '2 4'];

export default function DecayCurve({
  hours,
  series,
}: {
  hours: readonly number[];
  series: readonly Series[];
}) {
  const lastHour = hours[hours.length - 1] ?? 12;
  const x = (hour: number) =>
    PAD.left + (hour / lastHour) * (W - PAD.left - PAD.right);
  const y = (value: number) => PAD.top + (1 - value / 100) * (H - PAD.top - PAD.bottom);

  const path = (values: readonly number[]) =>
    values
      .map((value, i) => `${i === 0 ? 'M' : 'L'} ${x(hours[i] ?? 0).toFixed(1)} ${y(value).toFixed(1)}`)
      .join(' ');

  return (
    <figure className="mt-12">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={series
          .map(
            (s) =>
              `${s.label}: ${s.values
                .map((v, i) => `${v} per cent at ${hours[i]} hours`)
                .join(', ')}`,
          )
          .join('. ')}
        className="w-full"
      >
        {/* Hour gridlines, at the hours that were actually measured. A grid
            at even intervals would be a grid of a different chart. */}
        {hours.map((hour) => (
          <g key={hour}>
            <line
              x1={x(hour)}
              y1={PAD.top}
              x2={x(hour)}
              y2={H - PAD.bottom}
              stroke="var(--rule)"
              strokeWidth="0.5"
            />
            <text
              x={x(hour)}
              y={H - PAD.bottom + 18}
              textAnchor="middle"
              fill="var(--muted)"
              fontSize="11"
              letterSpacing="0.06em"
            >
              {hour === 0 ? '0' : hour < 1 ? '½' : hour}
            </text>
          </g>
        ))}
        <text
          x={x(lastHour)}
          y={H - PAD.bottom + 34}
          textAnchor="end"
          fill="var(--muted)"
          fontSize="10"
          letterSpacing="0.14em"
        >
          HOURS ON A BLOTTER
        </text>

        <line
          x1={PAD.left}
          y1={H - PAD.bottom}
          x2={W - PAD.right}
          y2={H - PAD.bottom}
          stroke="var(--fg)"
          strokeWidth="1"
        />
        {[0, 50, 100].map((tick) => (
          <text
            key={tick}
            x={PAD.left - 8}
            y={y(tick) + 4}
            textAnchor="end"
            fill="var(--muted)"
            fontSize="11"
            letterSpacing="0.06em"
          >
            {tick}
          </text>
        ))}

        {series.map((s, i) => {
          const last = s.values[s.values.length - 1] ?? 0;
          return (
            <g key={s.id}>
              <path
                d={path(s.values)}
                fill="none"
                stroke={i === 0 ? 'var(--accent)' : 'var(--fg)'}
                strokeWidth={i === 0 ? 2 : 1.5}
                strokeDasharray={DASH[i]}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={i === 0 ? 1 : 0.75}
              />
              {/* Labelled where the line ends, not in a key. */}
              <text
                x={W - PAD.right + 10}
                y={y(last) + 4}
                fill={i === 0 ? 'var(--accent)' : 'var(--fg)'}
                fontSize="13"
                letterSpacing="0.04em"
              >
                {s.label}
              </text>
            </g>
          );
        })}
      </svg>

      <figcaption className="mt-4 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.1em] text-[var(--muted)] uppercase">
        Intensity as a percentage of each note&rsquo;s own peak · blotter, 21 °C
      </figcaption>
    </figure>
  );
}
