import { test, expect } from '@playwright/test';
import { liveExperiences } from '../content';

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
const routes = ['/', '/about', '/colophon', ...liveExperiences.map((e) => `/${e.slug}`)];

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
