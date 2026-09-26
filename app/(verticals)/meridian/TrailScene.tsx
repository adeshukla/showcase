'use client';

/**
 * TrailScene — the scroll *is* the walk.
 * Owner: one rAF entry through the governor, gated on the scene's own element.
 *   It writes six opacities, one clip width, one transform and three numbers,
 *   and only when a value has actually changed.
 * Reduced motion / low tier / no JS: the scene never pins. The six days render
 *   as a plain stacked list — photograph, day, place, detail, figures — and the
 *   elevation profile is drawn complete. Nothing is lost but the walk.
 *
 * **Why this page works this way and the others did not.**
 *
 * Every animation on this site so far has *decorated* content: a heading wipes,
 * a card tilts, a paragraph resolves. None of it told the reader anything they
 * could not have got from the text, which is why a page could carry six of them
 * and still feel like a document with effects on it.
 *
 * This one carries the argument. A walking holiday is a shape — where it
 * climbs, where it drops, which day is the hard one, how long you are above
 * two and a half thousand metres — and a shape is the one thing a list of six
 * paragraphs cannot convey. Here the scroll advances you along the route at a
 * constant speed *in kilometres*, so the long flat second day genuinely takes
 * longer to get through than the short steep third, the altitude readout climbs
 * and falls as you walk, the photograph changes when you arrive somewhere new,
 * and the profile fills in behind you. By the time a reader reaches the bottom
 * they know what the fourth day is without having read a word about it.
 *
 * Everything on screen is driven by one number — metres travelled — which is
 * what makes it read as one thing happening rather than five animations firing.
 * docs/DECISIONS.md, 2026-09-26.
 */

import { useEffect, useMemo, useRef } from 'react';
import Image from 'next/image';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';
import type { RouteLeg } from '@/content/types';

const CHART_W = 1000;
const CHART_H = 220;
/** Head- and foot-room so the peak is not against the ceiling. */
const PAD = 18;

interface Point {
  km: number;
  alt: number;
}

/** Every leg's three altitudes laid out along the cumulative distance. */
function buildProfile(legs: readonly RouteLeg[]): Point[] {
  const points: Point[] = [];
  let run = 0;
  legs.forEach((leg, i) => {
    const [start, turn, end] = leg.profile;
    if (i === 0) points.push({ km: 0, alt: start });
    points.push({ km: run + leg.km * 0.5, alt: turn });
    points.push({ km: run + leg.km, alt: end });
    run += leg.km;
  });
  return points;
}

export default function TrailScene({ legs }: { legs: readonly RouteLeg[] }) {
  const root = useRef<HTMLDivElement>(null);
  const plates = useRef<(HTMLElement | null)[]>([]);
  const blocks = useRef<(HTMLElement | null)[]>([]);
  const clip = useRef<SVGRectElement>(null);
  const marker = useRef<SVGCircleElement>(null);
  const altOut = useRef<HTMLSpanElement>(null);
  const kmOut = useRef<HTMLSpanElement>(null);
  const dayOut = useRef<HTMLSpanElement>(null);
  const shown = useRef(-1);

  const { reducedMotion, tier, ready } = useMotionState();
  const pinned = ready && !reducedMotion && tier !== 'low';

  const { points, totalKm, minAlt, maxAlt, path, area } = useMemo(() => {
    const pts = buildProfile(legs);
    const total = pts[pts.length - 1]?.km ?? 1;
    const lo = Math.min(...pts.map((p) => p.alt));
    const hi = Math.max(...pts.map((p) => p.alt));
    const toXY = (p: Point): { x: number; y: number } => ({
      x: (p.km / total) * CHART_W,
      y: CHART_H - PAD - ((p.alt - lo) / Math.max(1, hi - lo)) * (CHART_H - PAD * 2),
    });
    const d = pts
      .map((p, i) => {
        const { x, y } = toXY(p);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
    return {
      points: pts,
      totalKm: total,
      minAlt: lo,
      maxAlt: hi,
      path: d,
      area: `${d} L${CHART_W} ${CHART_H} L0 ${CHART_H} Z`,
    };
  }, [legs]);

  useEffect(() => {
    if (!pinned) return;
    const el = root.current;
    if (!el) return;

    /** Altitude at a distance, linearly between the profile's points. */
    const altitudeAt = (km: number) => {
      for (let i = 1; i < points.length; i += 1) {
        const a = points[i - 1]!;
        const b = points[i]!;
        if (km <= b.km) {
          const t = b.km === a.km ? 0 : (km - a.km) / (b.km - a.km);
          return a.alt + (b.alt - a.alt) * t;
        }
      }
      return points[points.length - 1]?.alt ?? 0;
    };

    return register(
      'meridian:trail',
      () => {
        const box = el.getBoundingClientRect();
        const travel = Math.max(1, box.height - window.innerHeight);
        const progress = Math.max(0, Math.min(1, -box.top / travel));

        const km = progress * totalKm;
        const alt = altitudeAt(km);

        // Which day are we on. Distance, not index: that is the whole point.
        let run = 0;
        let index = 0;
        for (let i = 0; i < legs.length; i += 1) {
          run += legs[i]!.km;
          if (km <= run || i === legs.length - 1) {
            index = i;
            break;
          }
        }

        if (clip.current) clip.current.setAttribute('width', (progress * CHART_W).toFixed(1));
        if (marker.current) {
          const x = progress * CHART_W;
          const y =
            CHART_H - PAD - ((alt - minAlt) / Math.max(1, maxAlt - minAlt)) * (CHART_H - PAD * 2);
          marker.current.setAttribute('cx', x.toFixed(1));
          marker.current.setAttribute('cy', y.toFixed(1));
        }
        if (altOut.current) altOut.current.textContent = String(Math.round(alt / 10) * 10);
        if (kmOut.current) kmOut.current.textContent = km.toFixed(1);

        if (index !== shown.current) {
          shown.current = index;
          if (dayOut.current) dayOut.current.textContent = String(index + 1);
          plates.current.forEach((p, i) => {
            if (p) p.style.opacity = i === index ? '1' : '0';
          });
          blocks.current.forEach((b, i) => {
            if (!b) return;
            const on = i === index;
            b.style.opacity = on ? '1' : '0';
            // Hidden rather than merely transparent once it has faded: a
            // transparent block is still a box a pointer can hit and still a
            // box the layout suite measures as overlapping the live one.
            b.style.visibility = on ? 'visible' : 'hidden';
            b.style.transform = on ? 'none' : 'translate3d(0, 1.2rem, 0)';
          });
        }
      },
      { element: el, rootMargin: '10% 0px' },
    );
  }, [pinned, legs, points, totalKm, minAlt, maxAlt]);

  /* ------------------------------------------------------------------ *
   * The unpinned form. Not a degraded version — the same six days, read
   * rather than walked, and the shape of the route still drawn once.
   * ------------------------------------------------------------------ */
  if (!pinned) {
    return (
      <div className="mt-12 grid gap-[clamp(2rem,6vh,4rem)]">
        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          role="img"
          aria-label={`Elevation profile: ${Math.round(totalKm)} kilometres, from ${minAlt} to ${maxAlt} metres.`}
          className="w-full rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)]"
        >
          <path d={area} fill="var(--accent)" fillOpacity="0.16" />
          <path d={path} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" />
        </svg>
        {legs.map((leg, i) => (
          <article key={leg.id} className="grid gap-5 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <figure className="overflow-hidden rounded-[var(--radius-card)]">
              <Image src={leg.plate} alt={leg.alt} width={1600} height={900} sizes="(min-width: 640px) 55vw, 100vw" className="w-full" />
            </figure>
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
                {String(i + 1).padStart(2, '0')} · {leg.day} · {leg.km} km · {leg.ascent}
              </p>
              <h3 className="mt-3 text-[length:var(--text-xl)]">{leg.place}</h3>
              <p className="mt-3 text-[length:var(--text-sm)] text-[var(--muted)]">{leg.detail}</p>
            </div>
          </article>
        ))}
      </div>
    );
  }

  /* ------------------------------------------------------------------ *
   * The walk. One tall container; one sticky screen inside it.
   * ------------------------------------------------------------------ */
  return (
    <div ref={root} className="relative mt-12" style={{ height: `${legs.length * 100 + 60}svh` }}>
      {/* **The one dark passage in a paper-coloured document.**
          Scrimming a photograph with cream to make text legible turns the
          photograph into milk — the first version of this washed all six
          mountains to a pale grey. The scene overrides the theme locally
          instead: at altitude it is dark, the pictures run at full strength,
          and a light page that goes dark for one long section has the tonal
          contrast that the pages people liked got from their photography. */}
      <div className="trail-dark sticky top-0 h-svh overflow-hidden">
        {/* The ground. Six photographs, one visible. */}
        {legs.map((leg, i) => (
          <div
            key={leg.id}
            ref={(node) => {
              plates.current[i] = node;
            }}
            aria-hidden="true"
            className="absolute inset-0 transition-opacity duration-700 ease-[var(--ease-out-expo)]"
            style={{ opacity: i === 0 ? 1 : 0 }}
          >
            <Image
              src={leg.plate}
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
              priority={i === 0}
            />
          </div>
        ))}

        {/* Legible over any of them. */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, color-mix(in oklch, var(--bg) 72%, transparent) 0%, transparent 26%, transparent 40%, color-mix(in oklch, var(--bg) 78%, transparent) 72%, var(--bg) 100%)',
          }}
        />

        {/* The readout. One number the reader watches change. */}
        <div className="absolute inset-x-0 top-0 mx-auto flex max-w-[var(--container-content)] flex-wrap items-baseline gap-x-[clamp(1.5rem,5vw,4rem)] gap-y-2 px-[var(--spacing-gutter)] pt-[clamp(5.5rem,12vh,7rem)]">
          <p className="flex items-baseline gap-2">
            <span
              ref={altOut}
              className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xl)] leading-none tabular-nums"
            >
              {legs[0]?.profile[0]}
            </span>
            <span className="text-[length:var(--text-sm)] text-[var(--muted)]">m</span>
          </p>
          <p className="flex items-baseline gap-2">
            <span
              ref={kmOut}
              className="font-[family-name:var(--font-mono)] text-[length:var(--text-lg)] leading-none tabular-nums"
            >
              0.0
            </span>
            <span className="text-[length:var(--text-sm)] text-[var(--muted)]">km walked</span>
          </p>
          <p className="flex items-baseline gap-2">
            <span className="text-[length:var(--text-sm)] text-[var(--muted)]">Day</span>
            <span
              ref={dayOut}
              className="font-[family-name:var(--font-mono)] text-[length:var(--text-lg)] leading-none tabular-nums"
            >
              1
            </span>
            <span className="text-[length:var(--text-sm)] text-[var(--muted)]">of {legs.length}</span>
          </p>
        </div>

        {/* Where you are, in words. Stacked; one visible at a time. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[clamp(12.5rem,30vh,17rem)] mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
          <div className="relative min-h-[11rem] max-w-[36ch]">
            {legs.map((leg, i) => (
              <div
                key={leg.id}
                ref={(node) => {
                  blocks.current[i] = node;
                }}
                className="absolute inset-x-0 top-0 transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)]"
                style={{
                  opacity: i === 0 ? 1 : 0,
                  visibility: i === 0 ? 'visible' : 'hidden',
                  transform: i === 0 ? 'none' : 'translate3d(0, 1.2rem, 0)',
                }}
              >
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.18em] text-[var(--accent)] uppercase">
                  {leg.day} · {leg.km} km · {leg.ascent}
                </p>
                <h3 className="mt-3 text-[length:var(--text-2xl)] leading-[1.02]">{leg.place}</h3>
                <p className="mt-3 text-[length:var(--text-sm)] text-[var(--fg)]">{leg.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* The profile, filling in behind you. */}
        <div className="absolute inset-x-0 bottom-0">
          <svg
            viewBox={`0 0 ${CHART_W} ${CHART_H}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            className="h-[clamp(7rem,18vh,11rem)] w-full"
          >
            <defs>
              <clipPath id="trail-walked">
                <rect ref={clip} x="0" y="0" width="0" height={CHART_H} />
              </clipPath>
            </defs>
            {/* The route ahead, faint. */}
            <path
              d={path}
              fill="none"
              stroke="var(--fg)"
              strokeOpacity="0.28"
              strokeWidth="2"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            {/* The route behind, solid. */}
            <g clipPath="url(#trail-walked)">
              <path d={area} fill="var(--accent)" fillOpacity="0.28" />
              <path
                d={path}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
            <circle ref={marker} r="7" cx="0" cy={CHART_H - PAD} fill="var(--accent)" />
          </svg>
        </div>
      </div>
    </div>
  );
}
