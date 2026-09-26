'use client';

/**
 * CanvasSequence
 * Owner: GSAP, through StickyStage (pin + scrub). Drawing happens in the scrub
 *   callback — there is no rAF loop to cancel, because nothing draws unless the
 *   reader scrolls.
 * Reduced motion / low tier: never mounted — SceneMount keeps
 *   the server-rendered poster and captions instead.
 *
 * The Apple pattern, done to budget (docs/05-performance-and-accessibility.md §5):
 *   - two-pass preload: every 8th frame first, so the sequence is scrubbable
 *     almost at once, then the rest, yielding to the main thread between frames;
 *   - `createImageBitmap(blob, { resizeWidth })` decodes off the main thread
 *     straight down to draw size — an ImageBitmap holds *uncompressed* pixels,
 *     so decoding at 1600px for a 900px canvas would waste most of the memory;
 *   - `nearestLoaded(i)` so a frame that has not arrived never shows as a gap;
 *   - canvas backing store capped at DPR 2, resized on resize;
 *   - every bitmap is `.close()`d on unmount, so memory returns to baseline.
 *
 * Captions are drawn from real text passed in by the scene, positioned over the
 * canvas and driven by transform/opacity. They are `aria-hidden` here because
 * the same captions exist as real text in SceneMount's fallback, which stays in
 * the accessibility tree.
 */

import { useCallback, useEffect, useRef } from 'react';
import StickyStage from '@/components/primitives/StickyStage';
import { cappedDpr, type Tier } from '@/lib/perf/device-tier';

export interface SequenceCaption {
  id: string;
  /** Scroll progress at which the caption is fully visible. */
  at: number;
  text: string;
}

/** Which frame set to fetch. `portrait` is a differently *framed* sequence, not
 *  a differently sized one — see scripts/portrait-frames.mjs. */
export type FrameSet = 'desktop' | 'mobile' | 'portrait';

export interface CanvasSequenceProps {
  /** e.g. (i, set) => `/sequences/aether/${set}/frame-${pad(i)}.webp`, 1-indexed. */
  frameUrl: (index: number, set: FrameSet) => string;
  frameCount: number;
  /** svh of scroll the pin consumes. 300 for 90 frames ≈ 30px per frame. */
  height?: number;
  /** Seconds of catch-up smoothing on the scrub. Higher glides; lower tracks
   *  the scroll exactly and reads as twitchy on a fast flick. */
  scrub?: number;
  captions: readonly SequenceCaption[];
  label: string;
  tier: Tier;
  onReady: () => void;
  onFail: () => void;
}

/** How far either side of its beat a caption is visible, in progress units. */
const CAPTION_SPAN = 0.14;

/**
 * The most frames a second the sequence will ever advance, however fast the
 * reader scrolls.
 *
 * Scrub smoothing alone does not fix this. A flick moves the scroll position a
 * long way at once, the scrub then races to catch up, and the footage plays at
 * whatever speed the gesture implied — which on a trackpad is several times
 * real time and reads as a fast-forward glitch. Capping the *rate* instead
 * means the sequence always plays at a watchable speed and simply takes a
 * moment to arrive where the scroll already is. Footage, not a slider.
 * docs/DECISIONS.md, 2026-09-24.
 */
const MAX_FPS = 24;

/** Cover-fit is abandoned for letterboxing once it would magnify the frame this
 *  many times more than fitting it whole — i.e. once the crop is severe enough
 *  that the reader is looking at a blown-up detail instead of the shot. */
const MAX_CROP_RATIO = 1.45;

/** A viewport taller than it is wide gets the portrait set. This is the shape of
 *  the window, not the class of the device: a phone held sideways is a
 *  landscape viewport and wants the landscape shot. */
function chooseSet(tier: Tier): FrameSet {
  if (window.innerHeight > window.innerWidth) return 'portrait';
  return tier === 'high' ? 'desktop' : 'mobile';
}

/**
 * Wait for the browser to have nothing better to do.
 *
 * The second preload pass used `scheduler.yield()`, which hands control back
 * at the *next* opportunity — and while a reader is scrolling there is an
 * opportunity every frame, so the decode loop ran flat out through the one
 * moment it must not. Measured at 4× CPU on /aether: 68 frames out of 180 took
 * longer than 50ms while scrolling. `requestIdleCallback` has exactly the
 * semantics wanted — during an active scroll there is no idle time, so the
 * pass pauses itself and resumes when the reader stops.
 *
 * The timeout keeps it honest: a page that is never idle still finishes
 * loading its frames, just slowly. docs/DECISIONS.md, 2026-09-26.
 */
const whenIdle = () =>
  new Promise<void>((resolve) => {
    const ric = (globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      .requestIdleCallback;
    if (ric) ric(() => resolve(), { timeout: 500 });
    else setTimeout(resolve, 0);
  });

/** A frame that has not arrived yet never shows as a gap: use the closest one
 *  that has. */
function nearestLoaded(list: readonly (ImageBitmap | undefined)[], index: number) {
  for (let d = 0; d < list.length; d++) {
    const before = list[index - d];
    if (before) return before;
    const after = list[index + d];
    if (after) return after;
  }
  return undefined;
}

export default function CanvasSequence({
  frameUrl,
  frameCount,
  height = 300,
  scrub = 1.2,
  captions,
  label,
  tier,
  onReady,
  onFail,
}: CanvasSequenceProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const captionEls = useRef<(HTMLParagraphElement | null)[]>([]);
  const frames = useRef<(ImageBitmap | undefined)[]>([]);
  const current = useRef(0);
  const readyCalled = useRef(false);

  const draw = useCallback((index: number) => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    const bitmap = nearestLoaded(frames.current, index);
    if (!el || !ctx || !bitmap) return;

    const cover = Math.max(el.width / bitmap.width, el.height / bitmap.height);
    const contain = Math.min(el.width / bitmap.width, el.height / bitmap.height);
    // Cover-fit fills the frame, which is right on a landscape viewport where
    // the crop is a few percent. On a portrait phone it throws away two thirds
    // of a 16:9 frame and upscales what is left past the source resolution —
    // the product ends up cropped in half and visibly soft. Past that point,
    // letterbox instead: the whole frame, at its own resolution, on the page's
    // own background. docs/DECISIONS.md, 2026-09-23.
    const scale = cover / contain > MAX_CROP_RATIO ? contain : cover;
    const w = bitmap.width * scale;
    const h = bitmap.height * scale;
    ctx.clearRect(0, 0, el.width, el.height);
    ctx.drawImage(bitmap, (el.width - w) / 2, (el.height - h) / 2, w, h);
  }, []);

  // Size the backing store to the element, DPR-capped, and redraw.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const resize = () => {
      const dpr = cappedDpr();
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      draw(current.current);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [draw]);

  // Two-pass preload with off-main-thread decode.
  useEffect(() => {
    let cancelled = false;
    const list: (ImageBitmap | undefined)[] = new Array(frameCount);
    frames.current = list;
    const set = chooseSet(tier);
    const drawWidth = Math.round((canvas.current?.clientWidth || window.innerWidth) * cappedDpr());

    const load = async (i: number) => {
      const response = await fetch(frameUrl(i + 1, set));
      if (!response.ok) throw new Error(`frame ${i + 1}: ${response.status}`);
      const blob = await response.blob();
      const bitmap = await createImageBitmap(blob, {
        // 1600 and 'high' were both more than the canvas can show. The stage is
        // never wider than about 1200 CSS pixels, and 'high' is the expensive
        // resampling path — on a downscale of roughly two to one 'medium' is
        // indistinguishable and materially cheaper.
        resizeWidth: Math.min(drawWidth, 1280),
        resizeQuality: 'medium',
      });
      if (cancelled) {
        bitmap.close();
        return;
      }
      list[i] = bitmap;
    };

    const firstPass = Array.from({ length: frameCount }, (_, i) => i).filter((i) => i % 8 === 0);
    const secondPass = Array.from({ length: frameCount }, (_, i) => i).filter((i) => i % 8 !== 0);

    void (async () => {
      try {
        await Promise.all(firstPass.map(load));
        if (cancelled) return;
        draw(current.current);
        if (!readyCalled.current) {
          readyCalled.current = true;
          onReady();
        }
        for (const i of secondPass) {
          if (cancelled) return;
          await load(i);
          await whenIdle();
        }
      } catch {
        if (!cancelled) onFail();
      }
    })();

    return () => {
      cancelled = true;
      for (const bitmap of list) bitmap?.close();
      frames.current = [];
    };
  }, [frameCount, frameUrl, tier, draw, onReady, onFail]);

  // Where the scroll says we should be. `current` chases it at MAX_FPS.
  const target = useRef(0);
  const playing = useRef(0);
  const lastTick = useRef(0);

  useEffect(
    () => () => {
      if (playing.current) cancelAnimationFrame(playing.current);
      playing.current = 0;
    },
    [],
  );

  // The loop lives behind a ref because it schedules itself, and a `useCallback`
  // that references its own binding cannot be kept current.
  const chase = useRef<() => void>(() => {});
  useEffect(() => {
    chase.current = () => {
      playing.current = 0;
      const now = performance.now();
      const delta = Math.min(0.25, (now - lastTick.current) / 1000);
      lastTick.current = now;

      const distance = target.current - current.current;
      if (distance === 0) return;

      // At most MAX_FPS frames of travel this tick, and never fewer than one,
      // so a small remaining distance resolves instead of creeping.
      const step = Math.max(1, Math.round(MAX_FPS * delta));
      const next =
        Math.abs(distance) <= step ? target.current : current.current + Math.sign(distance) * step;

      current.current = next;
      draw(next);

      if (next !== target.current) {
        playing.current = requestAnimationFrame(() => chase.current());
      }
    };
  }, [draw]);

  const onProgress = useCallback(
    (progress: number) => {
      const index = Math.min(frameCount - 1, Math.round(progress * (frameCount - 1)));
      if (index !== target.current) {
        target.current = index;
        if (!playing.current) {
          lastTick.current = performance.now();
          playing.current = requestAnimationFrame(() => chase.current());
        }
      }
      captions.forEach((caption, i) => {
        const el = captionEls.current[i];
        if (!el) return;
        const distance = Math.abs(progress - caption.at) / CAPTION_SPAN;
        const opacity = Math.max(0, 1 - distance);
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - opacity) * 24).toFixed(1)}px, 0)`;
      });
    },
    [captions, frameCount],
  );

  return (
    <StickyStage height={height} scrub={scrub} onProgress={onProgress}>
      <div className="relative h-svh w-full">
        <canvas ref={canvas} aria-label={label} role="img" className="absolute inset-0 h-full w-full" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {captions.map((caption, i) => (
            <p
              key={caption.id}
              ref={(el) => {
                captionEls.current[i] = el;
              }}
              className="absolute bottom-[12svh] left-[var(--spacing-gutter)] max-w-md rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--scrim)] p-5 text-[length:var(--text-base)] backdrop-blur-sm"
              style={{ opacity: 0 }}
            >
              {caption.text}
            </p>
          ))}
        </div>
      </div>
    </StickyStage>
  );
}
