'use client';

/**
 * HubReel — the hero is the work, running.
 * Owner: one `<video>` and one rAF entry through the governor, which reads
 *   `currentTime` and writes the caption. Nothing else.
 * Reduced motion / low tier / save-data / no JS: the poster frame, and the
 *   caption names the first page. No video is fetched at all.
 *
 * **Why this replaced a shader and a sentence.** The hub is an index of twelve
 * animated pages and its hero was a gradient with a heading on it. Everything
 * it needed was already built: `scripts/hub-reel.mjs` drives each page,
 * records its signature section scrolling at a steady rate, and concatenates
 * the twelve takes into one file. The hero is now thirty seconds of the actual
 * scenes — the shoe turning, the roast darkening, the cash-flow line falling —
 * with the caption naming whichever one is on screen.
 *
 * **One file, not twelve.** Twelve clips swapped into a `<video>` is twelve
 * chances to stall on a cut. One file is one request, and which page is
 * showing is `currentTime` divided by the segment length — read from the
 * video's own duration rather than hard-coded, so re-encoding at a different
 * length cannot silently desynchronise the caption from the picture.
 *
 * `preload="none"` and it does not start until the hero is actually on screen,
 * so a reader who lands and leaves pays nothing, and LCP is the poster.
 * docs/DECISIONS.md, 2026-09-27.
 */

import { useEffect, useRef, useState } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';

export interface ReelEntry {
  slug: string;
  name: string;
  technique: string;
}

export default function HubReel({
  entries,
  children,
}: {
  /** In the reel's own order. `scripts/hub-reel.mjs` records them in this order. */
  entries: readonly ReelEntry[];
  /** The headline and everything that sits over the picture. */
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const shown = useRef(-1);
  const [plays, setPlays] = useState(false);

  const { reducedMotion, tier, ready } = useMotionState();
  const wanted = ready && !reducedMotion && tier !== 'low';

  useEffect(() => {
    if (!wanted) return;
    const el = root.current;
    if (!el) return;

    // Only once it is actually on screen: a reel nobody is looking at should
    // not be downloaded, let alone decoded.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setPlays(true);
          observer.disconnect();
        }
      },
      { rootMargin: '10% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [wanted]);

  useEffect(() => {
    if (!plays) return;
    const el = root.current;
    const node = video.current;
    if (!el || !node) return;

    void node.play().catch(() => {
      // Autoplay refused. The poster stays; nothing else changes.
    });

    return register(
      'hub:reel',
      () => {
        const total = node.duration;
        if (!Number.isFinite(total) || total <= 0) return;
        const each = total / entries.length;
        const index = Math.min(entries.length - 1, Math.floor(node.currentTime / each));
        if (index === shown.current) return;
        shown.current = index;
        const entry = entries[index];
        if (caption.current && entry) {
          caption.current.dataset.i = String(index);
          caption.current.innerHTML = '';
          const number = document.createElement('span');
          number.className = 'text-[var(--accent)]';
          number.textContent = String(index + 1).padStart(2, '0');
          const name = document.createTextNode(` ${entry.name} `);
          const technique = document.createElement('span');
          technique.className = 'text-white/70';
          technique.textContent = `— ${entry.technique}`;
          caption.current.append(number, name, technique);
        }
      },
      { element: el, rootMargin: '0px' },
    );
  }, [plays, entries]);

  const first = entries[0];

  return (
    <section ref={root} className="reel relative isolate">
      <div className="mx-auto grid max-w-[var(--container-content)] items-center gap-x-[clamp(2rem,5vw,5rem)] gap-y-[clamp(2.5rem,6vh,4rem)] px-[var(--spacing-gutter)] pt-[clamp(4rem,10vh,7rem)] pb-[clamp(3.5rem,9vh,6rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>{children}</div>

        {/* The film, in a frame. Behind the type it was a grey smudge under a
            scrim strong enough to keep the headline legible, and a hero built
            on footage nobody can see is the shader problem again with a
            bigger download. Beside it, both are readable and the picture is
            the largest thing on the screen. */}
        <figure className="reel-frame relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)]">
          <div className="aspect-[1120/568] w-full">
            {wanted ? (
              <video
                ref={video}
                className="h-full w-full object-cover"
                poster="/video/hub-reel-poster.webp"
                preload="none"
                muted
                loop
                playsInline
                disablePictureInPicture
              >
                {plays ? (
                  <>
                    <source src="/video/hub-reel.webm" type="video/webm" />
                    <source src="/video/hub-reel.mp4" type="video/mp4" />
                  </>
                ) : null}
              </video>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src="/video/hub-reel-poster.webp"
                alt="A frame of the showreel: the seventeen pages of this site."
                className="h-full w-full object-cover"
                width={1120}
                height={568}
              />
            )}
          </div>

          {/* The caption sits on the film, over a scrim only where it is. */}
          <figcaption
            className="absolute inset-x-0 bottom-0 px-4 py-3"
            style={{
              background:
                'linear-gradient(0deg, color-mix(in oklch, #000 78%, transparent) 0%, transparent 100%)',
            }}
          >
            <span
              ref={caption}
              data-i="0"
              className="reel-caption block font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-white"
            >
              <span className="text-[var(--accent)]">01</span> {first?.name}{' '}
              <span className="text-white/70">— {first?.technique}</span>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
