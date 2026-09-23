'use client';

/**
 * ClipSequence — /table's signature.
 * Owner: GSAP, through StickyStage (pin + scrub) for the hand-over, and the
 *   video elements themselves for playback. The scrub decides *which* clip is
 *   live; it does not drive `currentTime`.
 * Reduced motion: never pins, never plays. Every clip renders as its poster in
 *   a stack with its caption — which is also the server HTML.
 * Low tier / no JS: identical.
 *
 * **Playing video, not scrubbed frames**, and that is the whole difference from
 * `/aether` and `/tidepool`. Driving `video.currentTime` from scroll is the
 * thing this project already measured and rejected: a browser seeks to the
 * nearest keyframe and the result stutters, which is why those two pages decode
 * to WebP frames first (docs/DECISIONS.md, 2026-09-11). Here the clips simply
 * *play*, at their own frame rate, and the scroll chooses which one is on
 * screen. Different problem, different mechanism, different look.
 *
 * Only ever one `<video>` is playing. The others are paused and, until the
 * reader has been near them, have not fetched a byte — `preload="none"` plus a
 * `load()` on the clip either side of the live one. A page with five
 * simultaneously-decoding videos is how a laptop fan gets loud.
 */

import { useCallback, useEffect, useRef } from 'react';
import Image from 'next/image';
import StickyStage from '@/components/primitives/StickyStage';
import { useMotionState } from '@/lib/motion/provider';
import type { VideoClip } from '@/content/types';

const clamp = (n: number) => Math.min(1, Math.max(0, n));

export interface ClipSequenceProps {
  clips: readonly VideoClip[];
  /** Viewport heights of scroll per clip. */
  perClip?: number;
}

export default function ClipSequence({ clips, perClip = 95 }: ClipSequenceProps) {
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const shells = useRef<(HTMLElement | null)[]>([]);
  const captions = useRef<(HTMLElement | null)[]>([]);
  const live = useRef(-1);
  const { reducedMotion, tier, ready } = useMotionState();

  const enabled = ready && !reducedMotion && tier !== 'low';

  // Pause everything on unmount, so a client-side navigation away does not
  // leave a decoder running.
  useEffect(
    () => () => {
      for (const video of videos.current) video?.pause();
    },
    [],
  );

  const onProgress = useCallback(
    (progress: number) => {
      const count = clips.length;
      const position = Math.min(progress * count, count - 0.0001);
      const index = Math.floor(position);
      const within = position - index;

      for (let i = 0; i < count; i++) {
        const shell = shells.current[i];
        const caption = captions.current[i];
        if (shell) {
          // The live clip is solid; the next fades up as the scroll crosses.
          const opacity = i === index ? 1 : i === index + 1 ? within : 0;
          shell.style.opacity = opacity.toFixed(3);
          shell.style.transform = `scale(${(1 + 0.04 * (i === index ? within : 1 - within)).toFixed(4)})`;
        }
        if (caption) {
          // Captions cross-fade into each other rather than fading out and
          // leaving a gap. The first version had a dead zone at the end of
          // every clip where the screen was footage and nothing else, which
          // reads as a bug rather than as restraint.
          const outgoing = i === index ? clamp((0.96 - within) / 0.14) : 0;
          const incoming = i === index + 1 ? clamp((within - 0.82) / 0.14) : 0;
          const shown = Math.max(outgoing, incoming);
          caption.style.opacity = shown.toFixed(3);
          caption.style.transform = `translate3d(0, ${((1 - shown) * 18).toFixed(1)}px, 0)`;
        }
      }

      if (index === live.current) return;
      live.current = index;

      clips.forEach((_, i) => {
        const video = videos.current[i];
        if (!video) return;
        if (i === index) {
          // `play()` rejects if the element is not allowed to autoplay yet.
          // Nothing depends on it succeeding — the poster is underneath.
          void video.play().catch(() => {});
        } else {
          video.pause();
          // Anything more than one clip away goes back to its first frame, so
          // returning to it does not resume halfway through a pour.
          if (Math.abs(i - index) > 1) video.currentTime = 0;
        }
        // Warm the neighbours only.
        if (Math.abs(i - index) <= 1 && video.preload === 'none') {
          video.preload = 'auto';
          video.load();
        }
      });
    },
    [clips],
  );

  if (!enabled) {
    return (
      <ol className="mx-auto grid max-w-[var(--container-content)] gap-[clamp(3rem,8vh,6rem)] px-[var(--spacing-gutter)]">
        {clips.map((clip) => (
          <li key={clip.id}>
            <figure>
              <Image
                src={clip.poster}
                alt={clip.alt}
                width={1280}
                height={720}
                sizes="(min-width: 1024px) 70vw, 100vw"
                className="w-full rounded-[var(--radius-card)] border border-[var(--rule)]"
              />
              <figcaption className="mt-5">
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--accent)] uppercase">
                  {clip.label}
                </p>
                <h3 className="mt-2 text-[length:var(--text-xl)]">{clip.heading}</h3>
                <p className="mt-2 max-w-[52ch] text-[var(--muted)]">{clip.body}</p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <StickyStage height={perClip * clips.length} scrub={0.8} onProgress={onProgress}>
      <div className="relative h-svh w-full overflow-hidden bg-black">
        {clips.map((clip, i) => (
          <div
            key={clip.id}
            ref={(el) => {
              shells.current[i] = el;
            }}
            style={{ opacity: i === 0 ? 1 : 0 }}
            className="absolute inset-0"
          >
            <video
              ref={(el) => {
                videos.current[i] = el;
              }}
              // Autoplay policy: a video may only start by itself if it is
              // muted and inline. It is also decorative — the caption beside it
              // is the content — so it carries no controls and no audio track
              // at all; the encoder strips it (scripts/source-clips.mjs).
              muted
              playsInline
              loop
              preload={i === 0 ? 'auto' : 'none'}
              poster={clip.poster}
              aria-hidden="true"
              className="h-full w-full object-cover"
            >
              <source src={clip.webm} type="video/webm" />
              <source src={clip.mp4} type="video/mp4" />
            </video>
          </div>
        ))}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/35" />

        <div className="pointer-events-none absolute inset-x-0 bottom-[9svh] px-[var(--spacing-gutter)]">
          <div className="relative mx-auto h-[13rem] max-w-[var(--container-content)]">
            {clips.map((clip, i) => (
              <div
                key={clip.id}
                ref={(el) => {
                  captions.current[i] = el;
                }}
                style={{ opacity: i === 0 ? 1 : 0 }}
                className="absolute inset-x-0 bottom-0 max-w-xl"
              >
                <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--accent)] uppercase">
                  {clip.label}
                </p>
                <h3 className="mt-3 text-[length:var(--text-2xl)] text-white">{clip.heading}</h3>
                <p className="mt-3 text-[length:var(--text-base)] text-white/70">{clip.body}</p>
              </div>
            ))}
          </div>
        </div>

        <ol
          aria-hidden="true"
          className="pointer-events-none absolute right-[var(--spacing-gutter)] bottom-[9svh] flex gap-2"
        >
          {clips.map((clip, i) => (
            <li
              key={clip.id}
              data-index={i}
              className="h-px w-8 bg-white/25"
              ref={(el) => {
                if (el) el.dataset.clip = clip.id;
              }}
            />
          ))}
        </ol>
      </div>
    </StickyStage>
  );
}
