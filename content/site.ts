export const site = {
  name: 'DevStash Motion Lab',
  shortName: 'Motion Lab',
  /** The home page's <title>: 50-60 characters, brand first, says what the site is. */
  homeTitle: 'DevStash Motion Lab — Animated Landing Page Showcase',
  url: 'https://showcase.devstash.me',
  description:
    'Seventeen landing pages, each built around a different animation technique — five fictional brands and twelve industry templates — and every one of them holding a Core Web Vitals budget while it does it.',
  author: {
    name: 'Adesh Shukla',
    url: 'https://devstash.me',
  },
  locale: 'en_GB',
  conceptNotice: 'Concept work — fictional brand, built to demonstrate technique.',
  /** The hub's one slow paragraph (components/ui/Statement.tsx). */
  statement:
    'A page that scores well and a page that moves well are usually two different pages. Everything here had to be both: every technique on this site was kept only if it survived a throttled mid-range Android, which is why some of them were cut, and why the numbers are published rather than claimed.',
} as const;
