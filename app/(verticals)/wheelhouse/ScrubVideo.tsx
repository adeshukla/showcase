'use client';

/**
 * ScrubVideo — the scroll turns the wheel.
 * Owner: StickyStage's GSAP scrub. Its callback sets `currentTime` and writes
 *   one caption. React never re-renders while it runs.
 * Reduced motion / low tier / no JS: the poster frame and the six stages as an
 *   ordinary list. No video is requested at all.
 *
 * **A real `<video>`, seeked — not a canvas of stills.** `CanvasSequence` is
 * the right answer when a scene has to composite, tint or letterbox its frames
 * (that is why /aether and /tidepool use it). When all a section does is show
 * the footage, seeking a video is smaller and simpler: 132 frames of this take
 * are 1.2 MB as one MP4 and about four as WebP stills, and it is one request
 * rather than a hundred and thirty-two.
 *
 * It only works because `scripts/scrub-video.mjs` encodes with `-g 1` — every
 * frame a keyframe. A normal encode puts one every few seconds and seeking
 * between them decodes forward from the last, which is exactly the stutter
 * that gives scrubbed video its reputation.
 *
 * **Seeks are coalesced.** Setting `currentTime` while a seek is in flight
 * cancels it, so a scroll that fires sixty times a second can leave the
 * picture permanently one seek behind. This keeps the latest wanted time and
 * applies it on `seeked`, which is the difference between a scrub that tracks
 * the pointer and one that lags it. docs/DECISIONS.md, 2026-09-28.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import StickyStage from '@/components/primitives/StickyStage';
import { useMotionState } from '@/lib/motion/provider';

export interface Stage {
  at: number;
  label: string;
  detail: string;
}

export interface ScrubVideoProps {
  src: string;
  poster: string;
  alt: string;
  stages: readonly Stage[];
}

export default function ScrubVideo({ src, poster, alt, stages }: ScrubVideoProps) {
  const video = useRef<HTMLVideoElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const detail = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const wanted = useRef(0);
  const seeking = useRef(false);
  const shown = useRef(-1);
  const [armed, setArmed] = useState(false);

  const { reducedMotion, tier, ready } = useMotionState();
  const scrubs = ready && !reducedMotion && tier !== 'low';

  // The file is only fetched once the section is close. A megabyte of video
  // for a scene the reader never reaches is a megabyte wasted.
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!scrubs) return;
    const el = frame.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setArmed(true);
          observer.disconnect();
        }
      },
      { rootMargin: '120% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [scrubs]);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    const onSeeked = () => {
      seeking.current = false;
      // Whatever the scroll asked for while the last seek was in flight.
      if (Math.abs(node.currentTime - wanted.current) > 0.04) {
        seeking.current = true;
        node.currentTime = wanted.current;
      }
    };
    node.addEventListener('seeked', onSeeked);
    return () => node.removeEventListener('seeked', onSeeked);
  }, [armed]);

  const onProgress = useCallback(
    (p: number) => {
      const node = video.current;
      if (node && Number.isFinite(node.duration) && node.duration > 0) {
        // A hair inside the end: seeking to exactly `duration` lands on a
        // blank frame in some browsers.
        wanted.current = Math.min(node.duration - 0.05, p * node.duration);
        if (!seeking.current) {
          seeking.current = true;
          node.currentTime = wanted.current;
        }
      }

      if (bar.current) bar.current.style.transform = `scaleX(${p.toFixed(4)})`;

      let index = 0;
      for (let i = 0; i < stages.length; i += 1) if (p >= stages[i]!.at) index = i;
      if (index === shown.current) return;
      shown.current = index;
      if (label.current) label.current.textContent = stages[index]!.label;
      if (detail.current) detail.current.textContent = stages[index]!.detail;
    },
    [stages],
  );

  const list = (
    <ol className="mt-10 grid gap-0">
      {stages.map((stage, i) => (
        <li
          key={stage.label}
          className="grid items-baseline gap-x-5 gap-y-1 border-t border-[var(--rule)] py-4 sm:grid-cols-[2.5rem_10rem_minmax(0,1fr)]"
        >
          <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)] tabular-nums">
            {String(i + 1).padStart(2, '0')}
          </span>
          <span className="text-[length:var(--text-base)]">{stage.label}</span>
          <span className="text-[length:var(--text-sm)] text-[var(--muted)]">{stage.detail}</span>
        </li>
      ))}
    </ol>
  );

  if (!scrubs) {
    return (
      <div className="mt-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={poster}
          alt={alt}
          width={900}
          height={506}
          className="w-full rounded-[var(--radius-card)] border border-[var(--rule)]"
        />
        {list}
      </div>
    );
  }

  return (
    <>
      <StickyStage height={300} scrub={0.25} onProgress={onProgress} className="scrub mt-10">
        <div className="flex min-h-svh flex-col justify-center gap-[clamp(1.25rem,3vh,2rem)] py-[clamp(3.5rem,9vh,6rem)]">
          <div
            ref={frame}
            className="relative mx-auto w-full max-w-[var(--container-content)] px-[var(--spacing-gutter)]"
          >
            <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)]">
              <video
                ref={video}
                className="block aspect-[900/506] w-full object-cover"
                poster={poster}
                preload={armed ? 'auto' : 'none'}
                muted
                playsInline
                disablePictureInPicture
                aria-label={alt}
              >
                {armed ? <source src={src} type="video/mp4" /> : null}
              </video>

              {/* Where you are in the take. */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 block h-[3px] bg-[var(--rule)]"
              >
                <span
                  ref={bar}
                  className="block h-full origin-left bg-[var(--accent)]"
                  style={{ transform: 'scaleX(0)' }}
                />
              </span>
            </div>

            <p className="mt-5 grid gap-1">
              <span
                ref={label}
                className="font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] tracking-[0.14em] text-[var(--accent)] uppercase"
              >
                {stages[0]?.label}
              </span>
              <span ref={detail} className="max-w-[54ch] text-[length:var(--text-lg)]">
                {stages[0]?.detail}
              </span>
            </p>
          </div>
        </div>
      </StickyStage>

      {/* The same six stages as text, under the scene. The scrub is the
          experience; this is the content, and it is what a search engine and
          a screen reader get. */}
      <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
        {list}
      </div>
    </>
  );
}
