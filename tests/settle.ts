import type { Page } from '@playwright/test';

/**
 * Wait for the page to stop changing, rather than for a number of milliseconds.
 *
 * Three tests failed intermittently under load — the document-height check, the
 * text-overlap check and the phone scrub — and all three had the same shape:
 * `waitForTimeout(400)` and a hope that the fonts had swapped, the lazily
 * mounted scene had taken its place in the flow and the reveals had settled. On
 * a quiet machine 400ms was plenty; with a dev server and a file sync competing
 * for the same twelve cores it sometimes was not.
 *
 * A test that passes because the machine happened to be fast is not measuring
 * anything. This waits for two real conditions: no heavy scene is still
 * mounting, and the document height has been identical for two consecutive
 * frames. docs/DECISIONS.md, 2026-09-26.
 */
export async function settle(page: Page, timeout = 8000): Promise<void> {
  await page.evaluate(() => document.fonts.ready);

  // A scene that is still `loading` will change the page height when it swaps
  // in. Height stability alone is not enough — it is stable *before* the swap
  // too, which is how replacing a fixed 2.5s wait with a stability check broke
  // the three pages that have lazily-mounted scenes.
  await page
    .waitForFunction(
      () =>
        [...document.querySelectorAll('[data-scene]')].every(
          (el) => (el as HTMLElement).dataset.sceneState !== 'loading',
        ),
      undefined,
      { timeout },
    )
    .catch(() => {});

  await page.evaluate(
    (limit) =>
      new Promise<void>((resolve) => {
        const started = performance.now();
        let last = -1;
        let stableFor = 0;

        const check = () => {
          const height = document.documentElement.scrollHeight;
          if (height === last) {
            stableFor += 1;
          } else {
            stableFor = 0;
            last = height;
          }
          // Two identical frames, or we give up and let the assertion speak.
          if (stableFor >= 2 || performance.now() - started > limit) {
            resolve();
            return;
          }
          requestAnimationFrame(check);
        };

        requestAnimationFrame(check);
      }),
    timeout,
  );
}

/**
 * Scroll one step and wait for the frame to be painted, instead of sleeping.
 *
 * `waitForTimeout(70)` between wheel ticks assumes a frame lands inside 70ms.
 * Under load it does not, and a sampling loop then reads the same frame twice
 * and undercounts. Two `requestAnimationFrame`s is the honest way to say "after
 * the next paint".
 */
export async function wheelAndPaint(page: Page, dy: number): Promise<void> {
  await page.mouse.wheel(0, dy);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
}
