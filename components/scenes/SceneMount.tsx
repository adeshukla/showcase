'use client';

/**
 * SceneMount
 * Owner: nothing animated. It only decides whether a scene exists.
 * Reduced motion: the scene is never mounted; `children` is the page.
 * Mobile / low tier: same, when `heavy` is set.
 *
 * The five scene states (docs/04-animation-system.md §7):
 *   1. server-rendered fallback — `children`, always in the HTML, always indexable
 *   2. quiet    — the page has settled and the reader is still; the dynamic
 *                import begins and the scene mounts, hidden
 *   3. loading  — the scene preloads its assets out of sight; the fallback is
 *                 still what the reader sees
 *   4. ready    — the scene calls `onReady`; it takes the fallback's place in
 *                 the flow, and the fallback becomes visually hidden but stays
 *                 in the accessibility tree as the text equivalent
 *   5. dormant  — out of viewport; the scene stays mounted, `active` goes false
 *
 * The swap happens in normal flow rather than as an overlay, because the
 * scenes here pin: a pinned stage needs to own its scroll distance, which an
 * absolutely positioned layer cannot do. Every scene sits below the fold, so
 * the height change is never a visible layout shift.
 *
 * Every heavy scene mounts through this component. There is no other way.
 */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { getScene } from '@/components/scenes/registry';
import { useMotionState } from '@/lib/motion/provider';
import { useNearViewport } from '@/lib/perf/useNearViewport';
import { allowsHeavyScene } from '@/lib/perf/device-tier';
import { loadGsap } from '@/lib/motion/load-gsap';

export interface SceneMountProps {
  /** Key into the scene registry, e.g. `aether/sequence`. */
  name: string;
  /** The server-rendered fallback: real text plus a poster. Required. */
  children: ReactNode;
  /** Canvas-sequence and WebGL scenes: adds the tier and width gate. */
  heavy?: boolean;
  rootMargin?: string;
  /**
   * Height to hold open while a permitted scene is loading, e.g. `250svh`.
   *
   * The fallback is a caption list and the scene is a pinned stage; they are
   * nothing like the same height, so the swap moves everything below it.
   * /monolith measured CLS 0.114 against a 0.1 budget for exactly this.
   * Reserved only when a scene is actually coming — under reduced motion or on
   * a low-tier device the list is the page and must not sit in a hole.
   */
  reserve?: string;
  className?: string;
}


/**
 * True once the page has been up for a beat and the reader is momentarily
 * still — or, after a ceiling, regardless.
 *
 * A WebGL scene compiles its shaders and uploads its geometry synchronously on
 * the frame it first renders, and on /monolith that is a **four-second** task
 * at 4x CPU. Nothing can make it cheap; what can be chosen is *when* it
 * happens. `near` already fires two viewports early, so there is almost always
 * a pause before the reader arrives, and a freeze during a pause is invisible
 * where the same freeze mid-scroll is the whole complaint.
 *
 * The ceiling is the safety net: a reader who never stops still gets the
 * scene, just at the moment they would have anyway.
 * docs/DECISIONS.md, 2026-09-26.
 */
function useQuietOnce(active: boolean, settleFor = 0, ceiling = 900): boolean {
  const [quiet, setQuiet] = useState(false);

  useEffect(() => {
    if (!active || quiet) return;
    let last = performance.now();
    let frame = 0;
    const started = performance.now();

    const bump = () => {
      last = performance.now();
    };
    addEventListener('scroll', bump, { passive: true });

    const check = () => {
      const now = performance.now();
      const old = now - started;
      // Past the first breath of the page's life *and* the reader is still,
      // or the ceiling has run out.
      if ((old > settleFor && now - last > 150) || old > ceiling) {
        setQuiet(true);
        return;
      }
      frame = requestAnimationFrame(check);
    };
    frame = requestAnimationFrame(check);

    return () => {
      removeEventListener('scroll', bump);
      cancelAnimationFrame(frame);
    };
  }, [active, quiet, settleFor, ceiling]);

  return quiet;
}

export default function SceneMount({
  name,
  children,
  heavy = false,
  rootMargin = '300% 0px',
  reserve,
  className,
}: SceneMountProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { near, visible } = useNearViewport(ref, rootMargin);
  const { reducedMotion, tier, ready: motionReady } = useMotionState();
  const [sceneReady, setSceneReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setSceneReady(true), []);
  const onFail = useCallback(() => setFailed(true), []);

  // The registry holds stable module-scope components; this is a lookup, not a
  // definition, so the identity is constant for a given `name`.
  const Scene = getScene(name);

  const permitted =
    motionReady &&
    !reducedMotion &&
    !failed &&
    (!heavy || allowsHeavyScene(tier, reducedMotion));

  const quiet = useQuietOnce(permitted && near && Scene !== undefined);

  // **Once mounted, stay mounted**, which `quiet` already gives for free: it
  // latches true the first time the scene is near and the reader pauses, and
  // never goes back. `near` is deliberately not in this condition any more.
  //
  // With it, a scene unmounted whenever the reader got two viewports away and
  // mounted again on the way back — paying a WebGL scene's entire compile a
  // second time, and moving the document height every time it happened, which
  // is a pin that releases early and a scrub that jumps. An offscreen scene
  // costs nothing: the rAF governor skips it and `active` is already false.
  const shouldMount = permitted && (near || quiet) && quiet && Scene !== undefined;
  const showScene = shouldMount && sceneReady;

  // The scene preloaded inside a hidden container, so anything it pinned was
  // measured at zero size, and the page just changed height. Re-measure every
  // trigger once, the moment the swap happens.
  useEffect(() => {
    if (!showScene) return;
    const frame = requestAnimationFrame(() => {
      void loadGsap().then(({ ScrollTrigger }) => ScrollTrigger.refresh());
    });
    return () => cancelAnimationFrame(frame);
  }, [showScene]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        position: 'relative',
        minHeight: reserve && permitted && !showScene ? reserve : undefined,
      }}
      data-scene={name}
      data-scene-state={shouldMount ? (sceneReady ? 'ready' : 'loading') : 'fallback'}
    >
      {/* Once the scene has taken over, the fallback is the text equivalent a
          canvas cannot provide: visually hidden, still in the accessibility
          tree. It contains no interactive elements for that reason. */}
      <div className={showScene ? 'sr-only' : undefined}>{children}</div>

      {shouldMount && Scene ? (
        // While loading, the scene is laid out but invisible — *not*
        // display:none. A WebGL canvas will not create its renderer until it
        // has a size, so a display:none scene could never become ready: it
        // would wait to be shown, and never be shown until ready.
        <div
          style={
            sceneReady
              ? undefined
              : { position: 'absolute', inset: '0 0 auto 0', visibility: 'hidden', pointerEvents: 'none' }
          }
        >
          {/* eslint-disable-next-line react-hooks/static-components */}
          <Scene active={visible} onReady={onReady} onFail={onFail} />
        </div>
      ) : null}
    </div>
  );
}
