import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { liveExperiences } from '../content';
import { verticals } from '../content/verticals';

/**
 * Every route, both motion states. Blocking in CI
 * (docs/07-conventions.md §9).
 */
const routes = [
  '/',
  '/about',
  '/colophon',
  ...liveExperiences.map((e) => `/${e.slug}`),
  ...verticals.map((v) => `/${v.slug}`),
  // Internal, noindex — but the primitives have to pass in both motion states
  // and this is the only page that renders all five at once.
  '/_dev/primitives',
];
const motionStates = ['no-preference', 'reduce'] as const;

for (const route of routes) {
  for (const reducedMotion of motionStates) {
    test(`${route} has no axe violations (prefers-reduced-motion: ${reducedMotion})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion });
      await page.goto(route);

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      expect(results.violations).toEqual([]);
    });
  }
}

test('skip link is the first focusable element on the hub', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveText(/skip to content/i);
});
