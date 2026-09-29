'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

export interface SceneProps {
  /** False while the stage is offscreen — the scene must go dormant, not just idle. */
  active: boolean;
  /** Call when assets are decoded and the first frame is drawn. */
  onReady: () => void;
  /** Call if the scene cannot run here (no WebGL, context lost, decode
   *  failure). SceneMount unmounts it and the fallback stays. */
  onFail: () => void;
}

/**
 * The only place a scene is dynamically imported.
 *
 * `dynamic(..., { ssr: false })` throws inside a Server Component, so it lives
 * here behind `'use client'` and SceneMount looks scenes up by name. A Server
 * Component cannot pass an import function across the RSC boundary, which is
 * why this is a registry and not a prop.
 *
 * Only the heavy scenes live here — canvas sequences and WebGL. Lighter scenes
 * (the Verso specimen, the Tidepool track, the Halcyon pipeline) are ordinary
 * client components that enhance server-rendered markup and load GSAP lazily.
 */
export const sceneRegistry: Record<string, ComponentType<SceneProps>> = {
  'aether/sequence': dynamic(() => import('@/app/(experiences)/aether/scenes/ScrubProductScene'), {
    ssr: false,
  }),
  'tidepool/roast': dynamic(
    () => import('@/app/(experiences)/tidepool/scenes/RoastSequenceScene'),
    { ssr: false },
  ),
  'monolith/turn': dynamic(() => import('@/app/(experiences)/monolith/scenes/ClockTurnScene'), {
    ssr: false,
  }),
  'murmur/swarm': dynamic(() => import('@/app/(verticals)/murmur/scenes/SwarmScene'), {
    ssr: false,
  }),
  'sillage/accord': dynamic(() => import('@/app/(verticals)/sillage/scenes/AccordScene'), {
    ssr: false,
  }),
  'cairn/terrain': dynamic(() => import('@/app/(verticals)/cairn/scenes/TerrainScene'), {
    ssr: false,
  }),
};

export function getScene(name: string): ComponentType<SceneProps> | undefined {
  return sceneRegistry[name];
}
