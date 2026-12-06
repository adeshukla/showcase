import { describe, expect, it } from 'vitest';
import { site } from '@/content/site';
import { experiences } from '@/content';
import { verticals } from '@/content/verticals';

describe('page titles', () => {
  it('home title is 50-60 characters and does not repeat the site name', () => {
    expect(site.homeTitle.length).toBeGreaterThanOrEqual(50);
    expect(site.homeTitle.length).toBeLessThanOrEqual(60);
    expect(site.homeTitle.split(site.name).length - 1).toBe(1);
  });

  it('every experience and template title is unique', () => {
    const titles = [site.homeTitle, ...experiences.map((e) => e.meta.title), ...verticals.map((v) => v.meta.title)];
    expect(new Set(titles).size).toBe(titles.length);
  });
});
