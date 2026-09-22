'use client';

/**
 * PipelineScene
 * Owner: GSAP — one scrubbed timeline through StickyStage, plus MotionPath
 *   (the travelling dot) and MorphSVG (the state node), all loaded after
 *   hydration.
 * Reduced motion / below 1024px / low tier / no JS: the server-rendered
 *   diagram, complete and still. No pin, no dot, no morph.
 *
 * The diagram is server-rendered and passed in as `children`. This component
 * finds its hooks (.pipe-edge, .pipe-node, #pipe-state-shape, .pipe-check),
 * *hides* them only once it is sure it can animate them, and draws them back in
 * execution order as the reader scrolls. `ctx.revert()` restores the finished
 * diagram exactly.
 */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import StickyStage from '@/components/primitives/StickyStage';
import { useMotionState } from '@/lib/motion/provider';
import { loadGsap } from '@/lib/motion/load-gsap';
import { HEAVY_SCENE_MIN_WIDTH } from '@/lib/perf/device-tier';
import { STATE_SHAPES } from '@/app/(experiences)/halcyon/pipeline-shapes';

const SVG_NS = 'http://www.w3.org/2000/svg';

export default function PipelineScene({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<{ progress: (p: number) => void } | null>(null);
  const [stage, setStage] = useState(0);
  const stageRef = useRef(0);
  const { reducedMotion, tier, ready } = useMotionState();

  const enabled =
    ready && !reducedMotion && tier !== 'low' && window.innerWidth >= HEAVY_SCENE_MIN_WIDTH;

  useEffect(() => {
    const el = root.current;
    if (!enabled || !el) return;

    let cancelled = false;
    let revert: (() => void) | undefined;

    void Promise.all([
      loadGsap(),
      import('gsap/MotionPathPlugin'),
      import('gsap/MorphSVGPlugin'),
    ]).then(([{ gsap }, { MotionPathPlugin }, { MorphSVGPlugin }]) => {
      if (cancelled) return;
      gsap.registerPlugin(MotionPathPlugin, MorphSVGPlugin);

      const svg = el.querySelector('svg.pipeline');
      const edges = [...el.querySelectorAll<SVGPathElement>('.pipe-edge')];
      const nodes = [...el.querySelectorAll<SVGGElement>('.pipe-node')];
      const shape = el.querySelector<SVGPathElement>('#pipe-state-shape');
      const check = el.querySelector<SVGPathElement>('.pipe-check');
      if (!svg || !shape || !check) return;

      const ctx = gsap.context(() => {
        // The dot exists only while the scene runs. It is not content.
        const dot = document.createElementNS(SVG_NS, 'circle');
        dot.setAttribute('r', '5');
        dot.setAttribute('fill', 'var(--accent)');
        dot.setAttribute('aria-hidden', 'true');
        svg.appendChild(dot);

        const byOrder = <T extends Element>(list: T[], order: number): T[] =>
          list.filter((n) => n.getAttribute('data-order') === String(order));

        // Hide, now that animating is certain.
        gsap.set(edges, { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.set(nodes.filter((n) => n.getAttribute('data-order') !== '0'), {
          opacity: 0,
          scale: 0.85,
        });
        gsap.set(shape, { morphSVG: STATE_SHAPES.queued });
        gsap.set(check, { opacity: 0 });
        gsap.set(dot, { opacity: 0 });

        const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });

        for (const order of [1, 2, 3]) {
          const inbound = byOrder(edges, order);
          const label = `stage${order}`;
          tl.addLabel(label);
          // The dot rides the first inbound edge of each stage.
          const lead = inbound[0];
          if (lead) {
            tl.set(dot, { opacity: 1 }, label);
            tl.to(dot, { motionPath: { path: lead, align: lead, alignOrigin: [0.5, 0.5] }, duration: 1 }, label);
          }
          tl.to(inbound, { strokeDashoffset: 0, duration: 1 }, label);
          tl.to(byOrder(nodes, order), { opacity: 1, scale: 1, duration: 0.35 }, `${label}+=0.8`);
          if (order === 3) {
            tl.to(shape, { morphSVG: STATE_SHAPES.running, duration: 0.4 }, `${label}+=0.2`);
            tl.to(shape, { morphSVG: STATE_SHAPES.passed, duration: 0.4 }, `${label}+=0.9`);
            tl.to(check, { opacity: 1, duration: 0.2 }, `${label}+=1.25`);
          }
        }
        tl.to(dot, { opacity: 0, duration: 0.15 });

        timeline.current = tl;
      }, el);

      revert = () => {
        timeline.current = null;
        ctx.revert();
      };
    });

    return () => {
      cancelled = true;
      revert?.();
    };
  }, [enabled]);

  const onProgress = useCallback((progress: number) => {
    timeline.current?.progress(progress);
    const next = progress < 0.3 ? 1 : progress < 0.62 ? 2 : progress < 0.9 ? 3 : 4;
    if (next !== stageRef.current) {
      stageRef.current = next;
      setStage(next);
    }
  }, []);

  return (
    <div ref={root}>
      <StickyStage enabled={enabled} height={280} onProgress={onProgress}>
        <div className={enabled ? 'flex min-h-svh flex-col justify-center' : undefined}>
          <div className="overflow-x-auto">{children}</div>
          {enabled ? (
            <p
              aria-hidden="true"
              className="mt-8 font-[family-name:var(--font-mono)] text-[length:var(--text-xs)] text-[var(--muted)]"
            >
              {['queued', 'building', 'testing', 'deploying', 'passed'][stage]}
            </p>
          ) : null}
        </div>
      </StickyStage>
    </div>
  );
}
