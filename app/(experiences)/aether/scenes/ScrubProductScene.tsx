'use client';

/**
 * ScrubProductScene
 * Owner: GSAP (pin, scrub, canvas draw) via CanvasSequence. Motion owns nothing.
 * Reduced motion: never mounted. SceneMount serves the poster and the three
 *   captions as a stacked list.
 * Low tier (save-data, 2G, or under four cores): never mounted, and no frame
 *   byte is requested. Mid tier, which includes every capable phone: the 800px
 *   frame set. High tier: the 1600px set.
 * Budget: 90 frames, 0.70 MB desktop / 0.24 MB mobile (placeholder set),
 *   300svh pin ≈ 30px of scroll per frame on a 900px viewport.
 *
 * Mounted only through SceneMount (name "aether/sequence", heavy).
 */

import { useCallback } from 'react';
import CanvasSequence, { type FrameSet } from '@/components/scenes/CanvasSequence';
import type { SceneProps } from '@/components/scenes/registry';
import { aetherPage } from '@/content/experiences/aether';
import { useDeviceTier } from '@/lib/motion/provider';

const pad = (n: number) => String(n).padStart(4, '0');

export default function ScrubProductScene({ onReady, onFail }: SceneProps) {
  const tier = useDeviceTier();
  const { sequence } = aetherPage;

  const frameUrl = useCallback(
    (index: number, set: FrameSet) => `/sequences/aether/${set}/frame-${pad(index)}.webp`,
    [],
  );

  return (
    <CanvasSequence
      frameUrl={frameUrl}
      frameCount={sequence.frameCount}
      height={240}
      scrub={0.6}
      captions={sequence.captions}
      label={sequence.plate.alt}
      tier={tier}
      onReady={onReady}
      onFail={onFail}
    />
  );
}
