'use client';

import type { ComponentType } from 'react';

export interface SceneProps {
  /** False while the stage is offscreen — the scene must go dormant, not just idle. */
  active: boolean;
  /** Call when assets are decoded and the first frame is drawn. */
  onReady: () => void;
}

/**
 * The only place a scene is dynamically imported.
 *
 * `dynamic(..., { ssr: false })` throws inside a Server Component, so it lives
 * here behind `'use client'` and SceneMount looks scenes up by name. A Server
 * Component cannot pass an import function across the RSC boundary, which is
 * why this is a registry and not a prop.
 *
 * Empty through Phases 0–2 by design: every route is fully server-rendered with
 * no animation until Phase 3 (docs/08-backlog.md). Entries look like:
 *
 *   import dynamic from 'next/dynamic';
 *   'aether/sequence': dynamic(
 *     () => import('@/app/(experiences)/aether/scenes/ScrubProductScene'),
 *     { ssr: false },
 *   ),
 */
export const sceneRegistry: Record<string, ComponentType<SceneProps>> = {};

export function getScene(name: string): ComponentType<SceneProps> | undefined {
  return sceneRegistry[name];
}
