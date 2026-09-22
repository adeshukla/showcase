'use client';

/**
 * SpecimenScene
 * Owner: GSAP, through StickyStage (pin + scrub). Motion owns nothing here.
 * Reduced motion: no pin. The word sits at the axis's rest weight and the
 *   readout says so. Nothing moves.
 * Mobile / low tier: identical to desktop. This is one property on one element;
 *   it is the cheapest scene on the site and there is nothing to degrade.
 * Budget: one extra font file (the variable instance), fetched only when the
 *   section comes near the viewport — never before LCP.
 *
 * **Deliberate, scoped exception to "transform and opacity only".** The scene
 * animates `font-weight` because the weight axis *is* the product;
 * there is no transform that changes a letter's weight. It is contained so the
 * cost cannot leak: one word, in a box of fixed width and height with
 * `contain: layout paint`, so a weight change re-lays-out six glyphs and
 * nothing else on the page. Everything around it — the axis rule, the readout
 * position — is transform-only. Recorded in docs/DECISIONS.md, 2026-09-22.
 *
 * Progress is written straight to the DOM from the scrub callback. React does
 * not render while the visitor scrolls.
 */

import { useCallback, useEffect, useRef } from 'react';
import { useReducedMotionPref } from '@/lib/motion/provider';
import StickyStage from '@/components/primitives/StickyStage';
import { useNearViewport } from '@/lib/perf/useNearViewport';

export interface SpecimenSceneProps {
  word: string;
  min: number;
  max: number;
  /** Where the axis sits when nothing is driving it. */
  rest: number;
}

export default function SpecimenScene({ word, min, max, rest }: SpecimenSceneProps) {
  const root = useRef<HTMLDivElement>(null);
  const glyphs = useRef<HTMLSpanElement>(null);
  const readout = useRef<HTMLOutputElement>(null);
  const rule = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotionPref();

  // Both Playfair instances share one family name, so the browser chooses a
  // face by weight: 400 comes from the small static file every heading already
  // uses; anything above 400 can only come from the variable file. That is why
  // this drives `font-weight` and not `font-variation-settings` — the latter
  // never changes which face is selected, so on the static file it did nothing
  // at all. (A test that only read the inline style passed while the word
  // visibly stayed at 400. The test now checks the face actually loaded.)
  //
  // When the section is near, fetch the variable face explicitly, so it is
  // ready before the scrub starts and never requested before LCP.
  const { near } = useNearViewport(root, '100% 0px');

  useEffect(() => {
    const el = glyphs.current;
    if (!near || !el) return;
    void document.fonts.load(`${max} 1em ${getComputedStyle(el).fontFamily}`);
  }, [near, max]);

  const onProgress = useCallback(
    (progress: number) => {
      if (reduced) return;
      const weight = Math.round(min + (max - min) * progress);
      if (glyphs.current) glyphs.current.style.fontWeight = String(weight);
      if (readout.current) readout.current.textContent = String(weight);
      if (rule.current) rule.current.style.transform = `scaleX(${progress})`;
    },
    [min, max, reduced],
  );

  // The server renders the start of the axis, which is the static face and
  // costs nothing. With motion allowed the scrub takes it from there; under
  // reduced motion the word moves once, to its rest weight, when the variable
  // face has been asked for.
  useEffect(() => {
    if (reduced) {
      if (near && glyphs.current) glyphs.current.style.fontWeight = String(rest);
      if (readout.current) readout.current.textContent = String(rest);
      return;
    }
    onProgress(0);
  }, [reduced, near, rest, onProgress]);

  const restRatio = (rest - min) / (max - min);

  return (
    <div ref={root}>
      <StickyStage height={180} onProgress={onProgress}>
        <div className="flex min-h-svh flex-col justify-center py-16">
          <div
            className="flex h-[1.1em] w-full items-center text-[length:var(--text-4xl)] leading-none whitespace-nowrap"
            style={{ contain: 'layout paint' }}
          >
            {/* The display face, explicitly: a span inherits the body face, and the
                specimen is of Verso Display, not Verso Text. */}
            <span
              ref={glyphs}
              className="font-[family-name:var(--font-display)]"
              style={{ fontWeight: min }}
            >
              {word}
            </span>
          </div>

          <div className="mt-10 flex items-center gap-6 font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] text-[var(--muted)]">
            <span className="tabular-nums">{min}</span>
            <span className="relative block h-px flex-1 bg-[var(--rule)]">
              <span
                ref={rule}
                className="absolute inset-0 origin-left bg-[var(--accent)]"
                style={{ transform: `scaleX(${reduced ? restRatio : 0})` }}
              />
            </span>
            <span className="tabular-nums">{max}</span>
          </div>

          <p className="mt-6 font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] text-[var(--muted)]">
            wght{' '}
            <output
              ref={readout}
              aria-live="off"
              className="text-[length:var(--text-lg)] text-[var(--fg)] tabular-nums"
            >
              {min}
            </output>
          </p>
        </div>
      </StickyStage>
    </div>
  );
}
