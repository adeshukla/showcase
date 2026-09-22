'use client';

/**
 * ScrubProductScene
 * Owner: GSAP (pin, scrub, canvas draw) via CanvasSequence. Motion owns nothing.
 * Reduced motion: never mounted. SceneMount serves the poster and the three
 *   captions as a stacked list.
 * Mobile (<1024px) / low tier: never mounted, and no frame byte is requested.
 * Mid tier ≥1024px: the 800px frame set; high tier: the 1600px set.
 * Budget: 90 frames, 0.70 MB desktop / 0.24 MB mobile (placeholder set),
 *   300svh pin ≈ 30px of scroll per frame on a 900px viewport.
 *
 * Mounted only through SceneMount (name "aether/sequence", heavy).
 */

import { useCallback } from 'react';
import CanvasSequence from '@/components/scenes/CanvasSequence';
import type { SceneProps } from '@/components/scenes/registry';
import { aetherPage } from '@/content/experiences/aether';
import { useDeviceTier } from '@/lib/motion/provider';
import type { Tier } from '@/lib/perf/device-tier';

const pad = (n: number) => String(n).padStart(4, '0');

export default function ScrubProductScene({ onReady, onFail }: SceneProps) {
  const tier = useDeviceTier();
  const { sequence } = aetherPage;

  const frameUrl = useCallback(
    (index: number, t: Tier) =>
      `/sequences/aether/${t === 'high' ? 'desktop' : 'mobile'}/frame-${pad(index)}.webp`,
    [],
  );

  return (
    <CanvasSequence
      frameUrl={frameUrl}
      frameCount={sequence.frameCount}
      height={300}
      captions={sequence.captions}
      label={sequence.plate.alt}
      tier={tier}
      onReady={onReady}
      onFail={onFail}
    />
  );
}
