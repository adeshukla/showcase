'use client';

/**
 * RoastSequenceScene
 * Owner: GSAP (pin, scrub, canvas draw) through CanvasSequence.
 * Reduced motion: never mounted — SceneMount keeps the poster and the three
 *   captions as a stacked list.
 * Mobile (<1024px) / low tier: never mounted, and not one frame is fetched.
 * Budget: 60 frames, 4.38 MB desktop / 2.05 MB mobile set, 260svh pin ≈ 39px
 *   of scroll per frame on a 900px viewport (measured with
 *   `pnpm frames --measure`). Scrub smoothing is 1.4s: the footage should
 *   glide behind a fast flick, not race it.
 *
 * This is real footage — a roasting drum filmed at 100fps, cut to 60 frames —
 * rather than a rendered stand-in. The clip stutters if you scrub it as a
 * <video>, which is the whole reason for decoding it to frames first
 * (docs/DECISIONS.md, 2026-09-11).
 */

import { useCallback } from 'react';
import CanvasSequence from '@/components/scenes/CanvasSequence';
import type { SceneProps } from '@/components/scenes/registry';
import { tidepoolPage } from '@/content/experiences/tidepool';
import { useDeviceTier } from '@/lib/motion/provider';
import type { Tier } from '@/lib/perf/device-tier';

const pad = (n: number) => String(n).padStart(4, '0');

export default function RoastSequenceScene({ onReady, onFail }: SceneProps) {
  const tier = useDeviceTier();
  const { roastSequence } = tidepoolPage;

  const frameUrl = useCallback(
    (index: number, t: Tier) =>
      `/sequences/tidepool/${t === 'high' ? 'desktop' : 'mobile'}/frame-${pad(index)}.webp`,
    [],
  );

  return (
    <CanvasSequence
      frameUrl={frameUrl}
      frameCount={roastSequence.frameCount}
      height={roastSequence.pinHeight}
      scrub={roastSequence.scrub}
      captions={roastSequence.captions}
      label={roastSequence.poster.alt}
      tier={tier}
      onReady={onReady}
      onFail={onFail}
    />
  );
}
