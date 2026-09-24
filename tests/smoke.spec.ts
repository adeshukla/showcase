import { test, expect } from '@playwright/test';
import { liveExperiences } from '../content';
import { verticals } from '../content/verticals';
import { site } from '../content/site';

/**
 * Prove we are testing THIS application before believing anything else.
 *
 * Playwright's `reuseExistingServer` attaches to whatever is already listening
 * on the port. Something else was serving port 3000 once, and the entire suite
 * ran against a different app: every route returned a 404 page, so every
 * generic assertion — no clipped text, nothing hidden, no sideways scroll —
 * passed against an empty page while only the tests that look for real
 * elements failed. 104 green, 60 red, and the green half meant nothing.
 *
 * This runs first and fails with an obvious message, so a misconfigured run
 * looks like a misconfigured run rather than a passing one.
 * docs/DECISIONS.md, 2026-09-24.
 */
test('the server under test is this application', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.status(), 'the hub did not return 200 — is another app on this port?').toBe(200);
  await expect(page).toHaveTitle(new RegExp(site.name));
});

test('every route this suite checks actually exists', async ({ request }) => {
  const routes = [
    '/',
    '/about',
    '/colophon',
    ...liveExperiences.map((e) => `/${e.slug}`),
    ...verticals.map((v) => `/${v.slug}`),
  ];

  const missing: string[] = [];
  for (const route of routes) {
    const response = await request.get(route);
    if (response.status() !== 200) missing.push(`${route} → ${response.status()}`);
  }

  expect(missing, 'a 404 makes most of this suite pass vacuously').toEqual([]);
});
