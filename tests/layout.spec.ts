import { test, expect } from '@playwright/test';
import { liveExperiences } from '../content';
import { verticals } from '../content/verticals';

/**
 * No text may overflow its own box at phone width.
 *
 * `body { overflow-x: clip }` stops the page scrolling sideways, which is right,
 * but it also means an over-long word is silently *cut off* rather than causing
 * a visible scrollbar — so no other gate catches it. This one does, by asking
 * every text element whether its content is wider than it is.
 *
 * Elements inside an `overflow-x: auto` container are exempt: tables, code and
 * diagrams are allowed to scroll there (docs/03-design-system.md §4).
 */
const routes = [
  '/',
  '/about',
  '/colophon',
  ...liveExperiences.map((e) => `/${e.slug}`),
  ...verticals.map((v) => `/${v.slug}`),
];

for (const width of [360, 390]) {
  for (const route of routes) {
    test(`${route} has no clipped text at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);

      const clipped = await page.evaluate(() => {
        const scrollsItself = (el: Element) => {
          for (let n: Element | null = el.parentElement; n; n = n.parentElement) {
            const ox = getComputedStyle(n).overflowX;
            if (ox === 'auto' || ox === 'scroll') return true;
          }
          return false;
        };

        return [...document.querySelectorAll('h1, h2, h3, p, li, dt, dd, a, span')]
          .filter((el) => el instanceof HTMLElement && el.offsetParent !== null)
          .filter((el) => !scrollsItself(el))
          // sr-only elements are a deliberate 1px box.
          .filter((el) => !el.closest('.sr-only'))
          .filter((el) => (el as HTMLElement).scrollWidth > (el as HTMLElement).clientWidth + 1)
          .map((el) => `<${el.tagName.toLowerCase()}> ${(el.textContent ?? '').trim().slice(0, 60)}`);
      });

      expect(clipped).toEqual([]);
    });
  }
}

/**
 * Nothing may ship hidden in the server HTML. Animation reveals content; it
 * never withholds it (CLAUDE.md §2.1). The first Reveal shipped thirteen
 * elements on /verso as `opacity:0` — invisible without JavaScript, invisible
 * while it loaded, invisible to LCP — and every other gate stayed green.
 */
for (const route of [...routes, '/_dev/primitives']) {
  test(`${route} ships no content hidden in its server HTML`, async ({ request }) => {
    const html = await (await request.get(route)).text();
    expect(html).not.toMatch(/style="[^"]*opacity:\s*0[;"]/);
    expect(html).not.toMatch(/style="[^"]*visibility:\s*hidden/);
  });
}

/**
 * The document height must not move while the reader scrolls.
 *
 * Every ScrollTrigger start and end is a scroll offset cached at refresh time.
 * If the page grows or shrinks underneath them, pins release in the wrong
 * place, scrubs jump, and the reader cannot reach the bottom because the
 * bottom keeps moving. `content-visibility: auto` did exactly this: each
 * skipped section was sized by `contain-intrinsic-size` until it rendered, so
 * the height changed three to six times on a single pass down every route —
 * 2,648 px of swing on /aether. docs/DECISIONS.md, 2026-09-23.
 *
 * A heavy scene taking the place of its fallback is the one sanctioned change,
 * and it happens two viewports ahead of the reader; this test starts sampling
 * after that has settled.
 */
for (const route of [...liveExperiences.map((e) => `/${e.slug}`), ...verticals.map((v) => `/${v.slug}`)]) {
  test(`${route} keeps one document height all the way down`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    // Let any scene below the fold mount and take its place in the flow.
    await page.waitForTimeout(2500);

    const heights: number[] = [];
    const step = Math.ceil((await page.evaluate(() => document.documentElement.scrollHeight)) / 40);
    for (let i = 0; i < 50; i++) {
      await page.mouse.wheel(0, step);
      await page.waitForTimeout(70);
      heights.push(await page.evaluate(() => document.documentElement.scrollHeight));
    }

    // A tolerance, not equality. A pinned stage can round a sub-pixel height
    // differently once it is created, and a 1px difference is not what this
    // test is about — it is about the page growing by hundreds of pixels
    // underneath ScrollTrigger's cached offsets.
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(2);
  });
}
