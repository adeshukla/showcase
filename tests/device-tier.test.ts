import { describe, expect, it } from 'vitest';
import { allowsHeavyScene, computeTier } from '@/lib/perf/device-tier';

const HIGH = { cores: 8, memoryGb: 8, coarsePointer: false, viewportWidth: 1440 };

describe('computeTier', () => {
  it('gives a desktop workstation the high tier', () => {
    expect(computeTier(HIGH)).toBe('high');
  });

  it('demotes to low on saveData whatever the hardware', () => {
    expect(computeTier({ ...HIGH, cores: 32, memoryGb: 64, saveData: true })).toBe('low');
  });

  it('demotes to low on a 2g connection', () => {
    expect(computeTier({ ...HIGH, effectiveType: 'slow-2g' })).toBe('low');
  });

  it('never promotes a narrow viewport to high', () => {
    expect(computeTier({ ...HIGH, viewportWidth: 900 })).toBe('mid');
  });

  it('treats a capable phone as mid, not low', () => {
    expect(
      computeTier({ cores: 8, memoryGb: 6, coarsePointer: true, viewportWidth: 412 }),
    ).toBe('mid');
  });

  it('treats a weak phone as low', () => {
    expect(
      computeTier({ cores: 2, memoryGb: 2, coarsePointer: true, viewportWidth: 360 }),
    ).toBe('low');
  });

  it('treats missing signals neutrally rather than pessimistically', () => {
    expect(computeTier({})).toBe('high');
  });
});

describe('allowsHeavyScene', () => {
  it('refuses under reduced motion even on a high tier', () => {
    expect(allowsHeavyScene('high', 1920, true)).toBe(false);
  });

  it('refuses below 1024px even on a high tier', () => {
    expect(allowsHeavyScene('high', 1023, false)).toBe(false);
  });

  it('refuses on the low tier', () => {
    expect(allowsHeavyScene('low', 1920, false)).toBe(false);
  });

  it('permits a mid-tier wide viewport', () => {
    expect(allowsHeavyScene('mid', 1280, false)).toBe(true);
  });
});
