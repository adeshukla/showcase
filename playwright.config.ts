import { defineConfig, devices } from '@playwright/test';

/**
 * The port is configurable, and that is not a convenience.
 *
 * `reuseExistingServer` means Playwright will happily attach to whatever is
 * already listening on this port. When something else was serving 3000, the
 * whole suite ran against a different application: every route 404'd, so the
 * generic checks (no clipped text, nothing hidden, no sideways scroll) passed
 * *vacuously* and only the Verso tests — which look for real elements — failed.
 * A green run that proves nothing is worse than a red one.
 * Set PORT to run somewhere else. docs/DECISIONS.md, 2026-09-24.
 */
const port = Number(process.env.PORT ?? 3000);
const baseURL = process.env.BASE_URL ?? `http://localhost:${port}`;

export default defineConfig({
  testDir: './tests',
  // Vitest owns tests/*.test.ts; Playwright owns tests/*.spec.ts. Without this,
  //  with no filter picks up the unit tests and fails.
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL, trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm exec next start -p ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
