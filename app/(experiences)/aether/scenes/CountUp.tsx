'use client';

/**
 * CountUp
 * Owner: the rAF governor — one callback, for the length of the count, then
 *   gone. No library.
 * Reduced motion / no JS / already on screen at hydration: the final number,
 *   which is also exactly what the server rendered.
 *
 * Counts from zero once, the first time the figure scrolls into view. The
 * digits are `tabular-nums` in a box that already holds the final value, so a
 * changing number never reflows anything around it.
 */

import { useEffect, useRef } from 'react';
import { useReducedMotionPref } from '@/lib/motion/provider';
import { register } from '@/lib/perf/raf-governor';

const DURATION = 1100;
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

export default function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotionPref();

  useEffect(() => {
    const el = ref.current;
    const target = Number(value);
    if (!el || reduced || !Number.isFinite(target) || target === 0) return;

    // On screen already when the client took over: leave the number alone.
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) return;

    el.textContent = '0';
    let unregister: (() => void) | undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        unregister = register(`countup:${value}:${Math.random()}`, (now) => {
          const t = Math.min(1, (now - start) / DURATION);
          el.textContent = String(Math.round(target * easeOutExpo(t)));
          if (t >= 1) unregister?.();
        });
      },
      { rootMargin: '0px 0px -15% 0px' },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      unregister?.();
      el.textContent = value;
    };
  }, [value, reduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}
