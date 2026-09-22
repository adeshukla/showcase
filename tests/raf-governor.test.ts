import { afterEach, describe, expect, it, vi } from 'vitest';
import { isRunning, register, registeredCount } from '@/lib/perf/raf-governor';

const unregisters: Array<() => void> = [];

function track(fn: () => void) {
  unregisters.push(fn);
  return fn;
}

afterEach(() => {
  while (unregisters.length > 0) unregisters.pop()?.();
  vi.useRealTimers();
});

function frame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

describe('rAF governor', () => {
  it('starts on first registration and stops when the last one leaves', async () => {
    expect(isRunning()).toBe(false);

    const stop = register('a', () => {});
    expect(registeredCount()).toBe(1);
    expect(isRunning()).toBe(true);

    stop();
    expect(registeredCount()).toBe(0);
    expect(isRunning()).toBe(false);
  });

  it('runs callbacks with no element by default', async () => {
    const cb = vi.fn();
    track(register('b', cb));
    await frame();
    await frame();
    expect(cb).toHaveBeenCalled();
  });

  it('runs higher priority first', async () => {
    const order: string[] = [];
    track(register('low', () => order.push('low'), { priority: 0 }));
    track(register('high', () => order.push('high'), { priority: 10 }));
    await frame();
    await frame();
    expect(order.slice(0, 2)).toEqual(['high', 'low']);
  });

  it('invokes a `once` callback exactly once and does not start the loop', async () => {
    const cb = vi.fn();
    register('once', cb, { once: true });
    await frame();
    await frame();
    await frame();
    expect(cb).toHaveBeenCalledTimes(1);
    expect(registeredCount()).toBe(0);
  });
});
