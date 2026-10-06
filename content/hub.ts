/**
 * Copy for the hub's sections that are not the index or the budget chart.
 * Every number here is measured, and says where it was measured.
 */

export interface Measured {
  readonly lcp: number;
  readonly tbt: number;
  readonly perf: number;
}

export const hub = {
  hero: {
    heading: 'Seventeen landing pages. Seventeen techniques. One performance budget.',
    byline: 'Every brand is invented; the engineering is not. Built by',
    primary: { label: 'Watch the film', href: '#film' },
    secondary: { label: 'Browse all seventeen', href: '#index' },
    nowPlaying: 'Now playing',
  },

  /** The three beats the film's scroll passes through. In the server HTML
   *  they are ordinary headings; with the film running, they are its titles. */
  film: {
    heading: 'The film',
    beats: [
      {
        heading: 'One reel. Seventeen pages.',
        body: 'The screen above is all seventeen pages, recorded running. Scroll, and it comes apart into the pages it was cut from.',
      },
      {
        heading: 'Every brand is invented. The engineering is not.',
        body: 'Five disciplines stand in the aisle. Twelve industry templates hang on the walls. Point at any of them to open it.',
      },
    ],
    hall: 'The hall',
    open: 'Open',
    hint: 'Click any screen or exhibit',
  },

  disciplines: {
    eyebrow: 'Five disciplines',
    heading: 'One brand for each thing a browser can be made to do',
    statement:
      'Each of the five does one thing the other four do not — frames, polygons, letters, layers, lines — and each had to keep doing it on a throttled mid-range Android before it was allowed to stay.',
    measuredNote: 'Lighthouse, mobile profile, median of three, first deployment, 22 September 2026.',
  },

  marquee: { label: 'Every technique on this site' },

  cta: {
    eyebrow: 'Concept work, real engineering',
    heading: 'Your launch, at this standard',
    body: 'Every brand on this site is invented. The scroll-driven film, the canvas scrubs, the WebGL and the budgets are not, and they are what is for hire.',
    primary: { label: 'Start at devstash.me', href: 'https://devstash.me' },
    links: [
      { label: 'How it is built', href: '/about' },
      { label: 'Credits and licences', href: '/colophon' },
    ],
  },

  /** docs/DECISIONS.md, 2026-09-22 — "First deployment: every route under 2.0 s".
   *  The templates were never measured alone; they are held under the
   *  site-wide worst case, and say so rather than borrowing a number. */
  measured: {
    aether: { lcp: 1980, tbt: 72, perf: 99 },
    verso: { lcp: 1832, tbt: 89, perf: 99 },
    tidepool: { lcp: 1945, tbt: 65, perf: 99 },
    halcyon: { lcp: 1980, tbt: 31, perf: 99 },
    monolith: { lcp: 1959, tbt: 76, perf: 99 },
  } as Readonly<Record<string, Measured>>,
} as const;
