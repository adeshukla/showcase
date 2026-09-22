'use client';

/**
 * CanvasSequence
 * Owner: GSAP, through StickyStage (pin + scrub). Drawing happens in the scrub
 *   callback — there is no rAF loop to cancel, because nothing draws unless the
 *   reader scrolls.
 * Reduced motion / below 1024px / low tier: never mounted — SceneMount keeps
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

export interface CanvasSequenceProps {
  /** e.g. (i) => `/sequences/aether/desktop/frame-${pad(i)}.webp`, 1-indexed. */
  frameUrl: (index: number, tier: Tier) => string;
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

const yieldToMain = () =>
  new Promise<void>((resolve) => {
    const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
    if (s?.yield) void s.yield().then(resolve);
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
    // Cover-fit: fill the canvas, crop the overflow, centre it.
    const scale = Math.max(el.width / bitmap.width, el.height / bitmap.height);
    const w = bitmap.width * scale;
    const h = bitmap.height * scale;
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
    const drawWidth = Math.round((canvas.current?.clientWidth || window.innerWidth) * cappedDpr());

    const load = async (i: number) => {
      const response = await fetch(frameUrl(i + 1, tier));
      if (!response.ok) throw new Error(`frame ${i + 1}: ${response.status}`);
      const blob = await response.blob();
      const bitmap = await createImageBitmap(blob, {
        resizeWidth: Math.min(drawWidth, 1600),
        resizeQuality: 'high',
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
          await yieldToMain();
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

  const onProgress = useCallback(
    (progress: number) => {
      const index = Math.min(frameCount - 1, Math.round(progress * (frameCount - 1)));
      if (index !== current.current) {
        current.current = index;
        draw(index);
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
    [captions, frameCount, draw],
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
