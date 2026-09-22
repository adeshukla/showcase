'use client';

/**
 * SceneMount
 * Owner: nothing animated. It only decides whether a scene exists.
 * Reduced motion: the scene is never mounted; `children` is the page.
 * Mobile / low tier: same, when `heavy` is set.
 *
 * The five scene states (docs/04-animation-system.md §7):
 *   1. server-rendered fallback — `children`, always in the HTML, always indexable
 *   2. near     — IntersectionObserver at 200%, dynamic import begins
 *   3. ready    — scene reports in, fallback cross-fades out but stays in the DOM
 *                 and in the accessibility tree as the text equivalent
 *   4. active   — in viewport
 *   5. dormant  — out of viewport; scene stays mounted, `active` goes false
 *
 * Every heavy scene mounts through this component. There is no other way.
 */

import { useCallback, useRef, useState, type ReactNode } from 'react';
import { getScene } from '@/components/scenes/registry';
import { useMotionState } from '@/lib/motion/provider';
import { useNearViewport } from '@/lib/perf/useNearViewport';
import { allowsHeavyScene } from '@/lib/perf/device-tier';

export interface SceneMountProps {
  /** Key into the scene registry, e.g. `aether/sequence`. */
  name: string;
  /** Reserved height of the stage. Prevents CLS — never omit it. */
  minHeight: string;
  /** The server-rendered fallback: real text plus a poster image. Required. */
  children: ReactNode;
  /** Set for canvas-sequence and WebGL scenes: adds the tier and width gate. */
  heavy?: boolean;
  rootMargin?: string;
  className?: string;
}

export default function SceneMount({
  name,
  minHeight,
  children,
  heavy = false,
  rootMargin = '200% 0px',
  className,
}: SceneMountProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { near, visible } = useNearViewport(ref, rootMargin);
  const { reducedMotion, tier, ready: motionReady } = useMotionState();
  const [sceneReady, setSceneReady] = useState(false);
  const onReady = useCallback(() => setSceneReady(true), []);

  // The registry holds stable module-scope components; this is a lookup, not a
  // definition, so the identity is constant for a given `name`. The compiler
  // lint cannot see that through the Record index.
  const Scene = getScene(name);

  const permitted =
    motionReady &&
    !reducedMotion &&
    (!heavy || allowsHeavyScene(tier, window.innerWidth, reducedMotion));

  const shouldMount = permitted && near && Scene !== undefined;

  return (
    <div
      ref={ref}
      className={className}
      style={{ minHeight, position: 'relative' }}
      data-scene={name}
      data-scene-state={shouldMount ? (sceneReady ? 'ready' : 'loading') : 'fallback'}
    >
      <div
        style={{
          opacity: sceneReady ? 0 : 1,
          transition: 'opacity var(--dur-slow) var(--ease-out-expo)',
          pointerEvents: sceneReady ? 'none' : undefined,
        }}
        // Deliberately NOT `inert`/`aria-hidden`: once the scene takes over this
        // is the text equivalent a canvas cannot provide, and it must stay in
        // the accessibility tree (docs/05-performance-and-accessibility.md §2).
        // The fallback therefore contains no interactive elements.
      >
        {children}
      </div>

      {shouldMount && Scene ? (
        <div style={{ position: 'absolute', inset: 0 }}>
          {/* eslint-disable-next-line react-hooks/static-components */}
          <Scene active={visible} onReady={onReady} />
        </div>
      ) : null}
    </div>
  );
}
