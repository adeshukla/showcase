import { test, expect, type Page } from '@playwright/test';
import { wheelhouse } from '../content/verticals/wheelhouse';
import { walkTo } from './settle';

/**
 * /wheelhouse's signature is a real `<video>` seeked from the scroll, which is
 * a different mechanism from the canvas frame-sequences on /aether and
 * /tidepool. These assert the two things that make it work rather than that it
 * exists: the file seeks (which needs the all-intra encode) and the seek
 * tracks the scroll (which needs the coalescing).
 */
/** Wait for the scrub to finish chasing the scroll: two identical reads. */
async function seekSettled(page: Page) {
  await page
    .waitForFunction(
      () => {
        const v = document.querySelector<HTMLVideoElement>('.scrub video');
        if (!v) return false;
        const w = window as unknown as { __last?: number; __same?: number };
        const now = Number(v.currentTime.toFixed(3));
        w.__same = w.__last === now ? (w.__same ?? 0) + 1 : 0;
        w.__last = now;
        return (w.__same ?? 0) >= 2 && !v.seeking;
      },
      undefined,
      { timeout: 8000, polling: 120 },
    )
    .catch(() => {});
}

async function stage(page: Page) {
  await walkTo(page, 10_000_000);
  await page.waitForTimeout(300);
  await walkTo(page, 0);
  return page.evaluate(() => {
    const el = document.querySelector('.scrub');
    if (!el) return { top: 0, travel: 0 };
    const box = el.getBoundingClientRect();
    return { top: box.top + window.scrollY, travel: Math.max(1, box.height) };
  });
}

test.describe('the scrubbed take', () => {
  test('the scroll drives the video, and it keeps up', async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto('/wheelhouse');
    await page.evaluate(() => document.fonts.ready);
    const { top, travel } = await stage(page);

    const times: number[] = [];
    for (let i = 0; i <= 8; i += 1) {
      const target = top + (travel * i) / 8;
      await walkTo(page, target);
      await seekSettled(page);
      times.push(
        await page.evaluate(() => {
          const video = document.querySelector<HTMLVideoElement>('.scrub video');
          return video ? Number(video.currentTime.toFixed(2)) : -1;
        }),
      );
    }

    // Many distinct positions, not two: a scrub that only ever reads 0 and
    // `duration` is a video that failed to seek.
    expect(new Set(times).size, `the take never moved: ${times.join(', ')}`).toBeGreaterThan(5);
    // Forward only, and it reaches the end of the take.
    for (let i = 1; i < times.length; i += 1) {
      expect(times[i]!, `went backwards: ${times.join(', ')}`).toBeGreaterThanOrEqual(times[i - 1]! - 0.1);
    }
    expect(Math.max(...times)).toBeGreaterThan(8);
  });

  test('every frame is a keyframe, so a seek lands where it was asked', async ({ page }) => {
    await page.goto('/wheelhouse');
    await page.evaluate(() => document.fonts.ready);
    await stage(page);

    // Measured on a *fresh* element, not the page's own. The component
    // re-seeks on `seeked` to whatever the scroll last asked for, which is
    // correct behaviour and makes the page's video useless for measuring the
    // encode: the first version of this test read a 4.4s error that was the
    // component doing its job.
    const drift = await page.evaluate(async () => {
      const video = document.createElement('video');
      video.src = '/video/wheelhouse/throw.mp4';
      video.muted = true;
      video.preload = 'auto';
      document.body.append(video);
      await new Promise<void>((resolve) => {
        if (video.readyState >= 1) resolve();
        else video.addEventListener('loadedmetadata', () => resolve(), { once: true });
      });
      const seek = (to: number) =>
        new Promise<number>((resolve) => {
          const done = () => {
            video.removeEventListener('seeked', done);
            resolve(Math.abs(video.currentTime - to));
          };
          video.addEventListener('seeked', done);
          video.currentTime = to;
        });
      // Three arbitrary points, none of them on a second boundary.
      const errors = [await seek(1.37), await seek(7.91), await seek(4.06)];
      video.remove();
      return Math.max(...errors);
    });

    // One frame at twelve a second is 0.083s. A normal encode would land
    // seconds away, on the previous keyframe.
    expect(drift).toBeGreaterThanOrEqual(0);
    expect(drift, 'the seek did not land on the frame it was asked for').toBeLessThan(0.1);
  });

  test('no video is fetched under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const asked: string[] = [];
    page.on('request', (request) => {
      if (/wheelhouse\/throw\.mp4/.test(request.url())) asked.push(request.url());
    });
    await page.goto('/wheelhouse');
    await page.waitForTimeout(1200);

    await expect(page.locator('.scrub')).toHaveCount(0);
    expect(asked, 'a reader who asked for stillness downloaded the take').toEqual([]);
    // The stages are still there, as text.
    for (const item of wheelhouse.throwing!.stages) {
      await expect(page.getByText(item.label, { exact: true }).first()).toBeVisible();
    }
  });
});

test('the pot shrinks, and the figures agree with the drawing', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/wheelhouse');
  await page.evaluate(() => document.fonts.ready);
  await walkTo(page, 10_000_000);
  await page.waitForTimeout(300);

  // The live diameter readout, at two positions in the section's travel.
  // The live readout, by its own hook. The first version of this grepped for
  // `.tabular-nums` and read the *table* — which is correct data that never
  // moves, so the test reported that the pot had not shrunk.
  const read = async () =>
    page.evaluate(() => Number(document.querySelector('[data-shrink="width"]')?.textContent ?? -1));

  const top = await page.evaluate(() => {
    const el = document.querySelector('#shrink-heading');
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  });
  // No timeout after either walk: `walkTo` now waits until the page has
  // actually arrived. The flat 400ms that used to be here meant the first
  // read was the *end* of the shrink under load, and the test reported that
  // the pot had not moved.
  await walkTo(page, top);
  const early = await read();
  await walkTo(page, top + 1400);
  const late = await read();

  const first = wheelhouse.shrinkage!.stages[0]!;
  const last = wheelhouse.shrinkage!.stages[wheelhouse.shrinkage!.stages.length - 1]!;
  expect(early).toBeLessThanOrEqual(first.width);
  expect(late, `the pot did not shrink: ${early} then ${late}`).toBeLessThan(early);
  expect(late).toBeGreaterThanOrEqual(last.width - 1);
});

test('every glaze recipe is in the page, not only under a pointer', async ({ request }) => {
  const html = (await (await request.get('/wheelhouse')).text()).replaceAll('&amp;', '&');
  const missing = wheelhouse.glazes!.items.filter((glaze) => !html.includes(glaze.note));
  expect(missing.map((g) => g.name)).toEqual([]);
});
