'use client';

/**
 * HubFilm — mounts the hub's WebGL film behind its first three sections.
 * Owner: nothing animated. It decides whether the film exists, holds the
 *   fixed canvas, and renders the lower third the film points at.
 * Reduced motion / low tier / no WebGL: never loads. The sections it sits
 *   behind are complete server-rendered pages without it — the film is the
 *   backdrop, never the content (CLAUDE.md §2.1).
 *
 * **Never on the LCP path.** The engine and three.js are one dynamic chunk,
 * requested only after `load` and an idle callback, so the hub's first paint
 * is its headline and nothing else. The canvas fades in behind the text when
 * the first frame is drawn; the text never waits for it.
 *
 * **Every screen is a link.** The engine raycasts the pointer against the
 * screens and exhibits and reports the one under it; the lower third shows that
 * page with a real `<Link>`, so the same destination is reachable by keyboard.
 * The full index further down the page is the accessible equivalent of the
 * whole film.
 */

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useMotionState } from '@/lib/motion/provider';
import { allowsHeavyScene } from '@/lib/perf/device-tier';
import { loadGsap } from '@/lib/motion/load-gsap';
import type { FilmPage } from '@/components/scenes/hub/film-engine';

export interface HubFilmPage extends FilmPage {
  measured?: { lcp: number; tbt: number; perf: number } | undefined;
}

function hasWebGL(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

export default function HubFilm({
  pages,
  labels,
}: {
  pages: HubFilmPage[];
  labels: { open: string; hint: string };
}) {
  const layer = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const router = useRouter();
  const { reducedMotion, tier, ready } = useMotionState();
  const permitted = ready && allowsHeavyScene(tier, reducedMotion);
  const [state, setState] = useState<'off' | 'loading' | 'ready' | 'failed'>('off');
  const [focus, setFocus] = useState(-1);

  useEffect(() => {
    if (!permitted) return;
    const root = document.getElementById('cinema');
    const hero = document.getElementById('hero');
    const film = document.getElementById('film');
    const end = document.getElementById('budget');
    const el = canvas.current;
    if (!root || !hero || !film || !end || !el || !hasWebGL()) return;

    // The film owns a long stretch of scroll; without it the beats are ordinary
    // sections. Set before the film arrives, while all of it is below the fold.
    root.dataset.film = 'on';

    let cancelled = false;
    let handle: { destroy: () => void } | undefined;
    let idle = 0;

    const start = async () => {
      setState('loading');
      try {
        const [{ createFilm }, kit] = await Promise.all([import('@/components/scenes/hub/film-engine'), loadGsap()]);
        if (cancelled) return;
        const made = await createFilm({
          canvas: el,
          els: {
            root,
            hero,
            film,
            end,
            beats: [...root.querySelectorAll<HTMLElement>('[data-film-beat]')],
            caption: root.querySelector<HTMLElement>('.reel-caption'),
          },
          pages,
          tier: tier === 'high' ? 'high' : 'mid',
          kit,
          onReady: () => setState('ready'),
          onFail: () => setState('failed'),
          onFocus: setFocus,
          onOpen: (i) => {
            const page = pages[i];
            if (page) router.push(`/${page.slug}`);
          },
        });
        if (cancelled) made.destroy();
        else handle = made;
      } catch {
        if (!cancelled) setState('failed');
      }
    };

    // Not on load: on the reader's first sign of intent. Measured on the
    // mobile profile, starting the film after `load` + idle still put a
    // second of blocking time (three.js parse, decodes, uploads) inside the
    // window Lighthouse measures, and pushed LCP over budget. The page is
    // complete without the film; it joins the moment the reader moves.
    // docs/DECISIONS.md, 2026-10-07.
    const queue = () => {
      // Safari has no requestIdleCallback; a short timeout stands in for it.
      idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(() => void start(), { timeout: 300 }) : window.setTimeout(() => void start(), 50);
    };
    const intents = ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown', 'scroll'] as const;
    const onIntent = () => {
      intents.forEach((name) => removeEventListener(name, onIntent));
      queue();
    };
    intents.forEach((name) => addEventListener(name, onIntent, { passive: true }));

    // The canvas is fixed; it is shown only while its sections are.
    const observer = new IntersectionObserver(([entry]) => {
      if (layer.current) layer.current.dataset.on = entry?.isIntersecting ? '1' : '0';
    });
    observer.observe(root);

    return () => {
      cancelled = true;
      intents.forEach((name) => removeEventListener(name, onIntent));
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle);
      window.clearTimeout(idle);
      observer.disconnect();
      handle?.destroy();
      delete root.dataset.film;
    };
  }, [permitted, pages, router, tier]);

  useEffect(() => {
    if (state !== 'failed') return;
    delete document.getElementById('cinema')?.dataset.film;
  }, [state]);

  if (!permitted) return null;

  const page = focus >= 0 ? pages[focus] : undefined;
  const live = state === 'ready' && page !== undefined;

  return (
    <>
      <div ref={layer} className="hub-film" data-state={state} data-on="1" aria-hidden="true">
        <canvas ref={canvas} />
      </div>

      <div className="hub-film-hud" data-live={live ? '1' : '0'} inert={!live}>
        {page ? (
          <div key={page.slug} className="hub-film-hud__in">
            <p className="hub-film-hud__idx">
              <span>{String(focus + 1).padStart(2, '0')}</span> / {pages.length} · {page.kind}
            </p>
            <p className="hub-film-hud__name">{page.name}</p>
            <p className="hub-film-hud__tech">{page.technique}</p>
            {page.measured ? (
              <dl className="hub-film-hud__stats">
                <div>
                  <dt>LCP</dt>
                  <dd>{page.measured.lcp} ms</dd>
                </div>
                <div>
                  <dt>TBT</dt>
                  <dd>{page.measured.tbt} ms</dd>
                </div>
                <div>
                  <dt>Performance</dt>
                  <dd>{page.measured.perf}</dd>
                </div>
              </dl>
            ) : null}
            <Link prefetch={false} href={`/${page.slug}`} className="hub-film-hud__open">
              {labels.open} {page.name} <span aria-hidden="true">→</span>
            </Link>
            <p className="hub-film-hud__hint">{labels.hint}</p>
          </div>
        ) : null}
      </div>
    </>
  );
}
