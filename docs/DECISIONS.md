# Decisions

Append-only log of trade-offs. Never edit a past entry — supersede it with a new
one. Format is in `07-conventions.md` §12.

---

## 2026-09-11 — Restructure from one 8-scene site to a hub + five landing pages

**Context:** the research plan specified a single showcase site with eight scenes,
stacking an image sequence, a WebGL scene, SVG morphing, Lottie and kinetic type
onto one page. Its own caveats section flagged this as over-ambitious for both
the schedule and the Core Web Vitals budget.

**Options:** (a) build the single site as specified and cut scenes to fit the
budget; (b) split into a hub plus one page per technique.

**Decision:** (b). Hub at `/`, five experiences at `/aether`, `/monolith`,
`/verso`, `/tidepool`, `/halcyon`. Two wow techniques per page maximum.

**Why:** the performance cost is per-page, so splitting spreads it across routes
instead of stacking it. Each page becomes independently shippable, which matters
enormously for a solo evening/weekend build — a stalled project still has three
finished pages rather than one unfinished one. It also demonstrates *more* range,
because each page gets its own art direction rather than sharing one.

**Consequence:** more total pages to art-direct and write copy for. Navigation
between them becomes a design problem the hub has to solve. Accepted.

---

## 2026-09-11 — Fictional brands rather than real DevStash projects

**Context:** the experiences could be landing pages for real DevStash projects
(Praxis, BusinessOS Pro, Pare) or for invented brands.

**Decision:** five fictional brands, each clearly marked as concept work.

**Why:** real projects constrain the art direction to what the product actually
is, and three of them are pre-launch, so the copy would be speculative anyway.
Fictional brands let each page be chosen to suit the technique — a shoe for
rotation-scrub, a machined object for WebGL, a type foundry for kinetic type.
Real projects stay on devstash.me where they belong.

**Consequence:** every page needs a persistent "concept work — fictional brand"
marker so it is never mistakable for a real company's site. Invented names must
be checked against existing trademarks before use.

---

## 2026-09-11 — Image sequence, not `<video>` scrubbing, not WebCodecs (v1)

**Context:** three ways to build the Aether scrub scene.

**Decision:** image sequence drawn to canvas.

**Why:** `<video>` + `currentTime` stutters because seeking to a non-keyframe
forces the decoder back to the previous keyframe; forcing keyframes with ffmpeg
`-g` fixes it at ~5× the file size, Firefox needs a keyframe roughly every two
frames, and Android handles native-scroll video scrubbing poorly regardless.
WebCodecs is frame-perfect and hardware-accelerated but is still a W3C Working
Draft with uneven support and needs a demuxer.

**Consequence:** heavier hosting (3–5 MB of frames) and real memory management
work (ImageBitmaps hold uncompressed pixels). WebCodecs revisited in v2 as
progressive enhancement with the image sequence as fallback.

---

## 2026-09-11 — Rejected dependencies

**Decision:** Spline, Rive, Theatre.js, Locomotive Scroll and `framer-motion`
(the old package name) are not used.

**Why:** Spline's runtime is heavy and R3F gives more control at a smaller
payload. Rive costs ~200 KB of WASM, which only pays off with two or more
interactive state-machine pieces, and there are none. Theatre.js duplicates what
GSAP timelines already do. Locomotive Scroll is superseded by Lenis. Framer
Motion was renamed to Motion; the package is `motion`, imported from
`motion/react`.

**Consequence:** any future need for these requires a new entry here.

---

## 2026-09-11 — Monolith (WebGL) scheduled last, as v1.1

**Context:** WebGL is the highest-risk page for both schedule and CWV.

**Decision:** it ships after v1.0 and is first in the cut order.

**Why:** it must not be able to block the launch. Four finished pages plus an
honest note that the fifth is in progress beats five unfinished ones.

**Consequence:** the hub must degrade gracefully when an experience is not yet
live — a "coming soon" card state, not a broken link.

---

## 2026-09-11 — Package versions verified

Verified against the npm registry on 2026-09-11: next 16.3.5, react 19.3.0,
tailwindcss 4.3.3, gsap 3.15.0, @gsap/react 2.1.2, motion 13.2.0, three 0.186.0,
@react-three/fiber 9.7.0, @react-three/drei 10.7.8,
@react-three/postprocessing 3.1.1, lenis 1.3.26,
@lottiefiles/dotlottie-react 0.19.16, sharp 0.35.4, typescript 7.0.2.

Re-verify at scaffold time and pin exact versions. If TypeScript 7 causes
toolchain friction with Next or ESLint, fall back to 5.9.x and record it here.

---

## 2026-09-12 — TypeScript pinned to 5.9.3, not 7.0.2

**Context:** `CLAUDE.md` §3 pins TypeScript 7.0.2 with the caveat "if the
toolchain fights it, fall back to 5.9.x and note why". It fights it.

**Options:** (a) run TS 7 for `tsc --noEmit` and a second TS 6/5 install for
lint; (b) pin 5.9.3 everywhere.

**Decision:** (b).

**Why:** `typescript-eslint@8` refuses to load against the TS 7.0 API — every
`eslint` run aborts before linting a single file. Running two TypeScript copies
to satisfy one linter is more moving parts than the native compiler is worth on
a project this size.

**Consequence:** slower `tsc` than the native port would give (5.6s on a full
build — irrelevant here). Revisit when `typescript-eslint` ships TS ≥ 7.1
support (tracked at typescript-eslint#10940).

---

## 2026-09-12 — ESLint pinned to 9.x, not 10.x

**Context:** ESLint 10 is current; `eslint-config-next@16.3.5` declares
`eslint >= 9`.

**Decision:** `eslint@^9.39.5`.

**Why:** `eslint-config-next` depends on `eslint-plugin-react@^7.37`, whose
newest release (7.37.5) still uses the pre-ESLint-10 rule context API and throws
`contextOrFilename.getFilename is not a function` on every JSX file. This is a
transitive constraint, not a preference.

**Consequence:** revisit when `eslint-plugin-react` ships ESLint 10 support.
Also: `eslint-config-next` v16 exports flat configs directly, so no `FlatCompat`
shim is needed — `eslint.config.mjs` imports them natively.

---

## 2026-09-12 — Hub chrome moved into an `(hub)` route group

**Context:** `docs/02-architecture.md` §10 put `layout.tsx`, `page.tsx`,
`about/` and `colophon/` directly under `app/`, with the root layout loading
fonts. That breaks the two-families-per-route budget: fonts imported in the root
layout are preloaded on *every* route, so an experience route would carry its
own pairing plus the hub's.

**Decision:** `app/(hub)/` holds the hub, `/about` and `/colophon` with its own
layout, which is the only place the Unbounded + Inter pairing is imported. The
root layout loads no fonts at all.

**Why:** it makes the font budget structural rather than a thing to remember.
Each route group can only load what its own layout imports.

**Consequence:** two route groups instead of one. Neither appears in a URL —
verified: `/`, `/about`, `/colophon`, `/sitemap.xml`, `/robots.txt` and
`/opengraph-image` all resolve at the top level. `docs/02-architecture.md` §10
updated to match.

---

## 2026-09-12 — Verso ships on an interim Google Fonts pairing

**Context:** `docs/03-design-system.md` §2 specifies Boska + Gambetta from
Fontshare for Verso. Fontshare's ITF Free License is fine for this use, but a
few families on the site are demo/personal-use listings, and which is which can
only be confirmed by reading the specific family's licence page.

**Decision:** Verso runs on Playfair Display + Newsreader (both OFL, Google
Fonts) until a human has verified the Boska and Gambetta listings and
self-hosted them via `next/font/local`.

**Why:** an unverified font licence is exactly the kind of thing this project's
credits discipline exists to prevent, and Phase 1 does not need the final face
to prove the layout.

**Consequence:** `app/fonts/verso.ts` carries a pointer to this entry. Swapping
the pairing later is a one-file change plus two `content/credits.ts` entries.

---

## 2026-09-12 — Hide-on-scroll nav cut; the chrome ships with zero JavaScript

**Context:** `docs/03-design-system.md` §6 specified a nav that hides on
scroll-down and returns on scroll-up. Built with Motion's `useScroll`, which is
the sanctioned tool for it (`04-animation-system.md` §1).

**Measured:** the Nav is in the shared layout, so `motion/react` landed in the
initial bundle of *every* route. On the mobile profile, with no scenes built at
all:

| | with Motion nav | without |
|---|---|---|
| JS transfer | 230 KB | 189 KB |
| LCP `/` | 2556 ms | 2420 ms |
| LCP `/about` | 2567 ms | 2405 ms |
| LCP `/colophon` | 2593 ms | 2404 ms |

**Decision:** cut the behaviour. `Nav` is now a Server Component with no client
JavaScript; the header is always visible.

**Why:** three routes were over the 2.5s LCP budget on pages containing nothing
but text, and the escalation rule is to cut the technique rather than the budget.
A nav that hides is chrome, not one of the two wow techniques the page exists
for. Motion stays in the stack for per-scene use, where it is scoped to the one
route that imports it.

**Consequence:** `docs/03-design-system.md` §6 updated. If the behaviour is ever
wanted back, it has to come from a technique that does not tax every route —
CSS `scroll-state()` when it is Baseline, not a library in the shared bundle.

---

## 2026-09-12 — Chrome links in the shared chrome do not prefetch

**Context:** `next/link` prefetches by default. The Nav and Footer together
produce six RSC prefetch requests on every page load.

**Decision:** `prefetch={false}` on every `Link` in `components/chrome/`.

**Why:** on the throttled mobile profile those requests contend with the
critical path for links most visitors never click. Worth 100–150 ms of LCP on
`/colophon`. Prefetching stays on for the hub cards, where a click is the
expected next action.

---

## 2026-09-12 — Phase 0 baseline numbers

Recorded so Phase 1 has something to regress against. Lighthouse 12.6.1, mobile
profile, 4× CPU, Fast 3G, median of 3 runs, against `next start` on a local
Windows machine (Vercel TTFB will be materially better than the 475 ms measured
here).

| Route | LCP | TBT | CLS | Perf | A11y | SEO | JS | Total |
|---|---|---|---|---|---|---|---|---|
| `/` | 2420 ms | 136 ms | 0.000 | 97 | 100 | 100 | 189 KB | 251 KB |
| `/about` | 2405 ms | 87 ms | 0.000 | 97 | 100 | 100 | 189 KB | 250 KB |
| `/colophon` | 2404 ms | 74 ms | 0.000 | 97 | 100 | 100 | 189 KB | 251 KB |

**Inside budget, but not comfortably.** LCP is above the 2000 ms alert threshold
on all three routes with no imagery and no scenes. The breakdown is TTFB 475 ms
plus ~1.9 s of render delay, which under Lighthouse's simulated throttling is
React hydration on the critical path — the floor for a React app at this profile,
not something a specific file is doing wrong.

The implication for Phase 1: **there is roughly 100 ms of LCP headroom per
route, not a second.** Any hero image has to be the server-rendered LCP element
with explicit dimensions, and P1-10 is a real gate, not a formality.

---

## 2026-09-12 — axe caught the first real defect: dimmed cards

The "in progress" hub cards were rendered at `opacity-70`. That composites the
muted text down to **3.2:1** against the page background, below the 4.5:1 AA
minimum — while the token itself measures 5.47:1 and looks fine in isolation.

Fixed by removing the opacity; the dashed border and the label carry the state.
Recorded because it is the general trap: **contrast must be checked on the
composited result, not the token.** The same applies to text over a scrubbing
canvas, where the worst frame is the one that counts.

---

## 2026-09-12 — P1-10 baseline audit: all eight routes, zero animation

Lighthouse 12.6.1, mobile profile, 4× CPU, Fast 3G, median of 3 runs, against
`next start` locally. axe-core via Playwright, every route in **both** motion
states. This is the Phase-1 gate: if a route cannot pass here with no animation
at all, it will never pass with it.

| Route | LCP | TBT | CLS | Perf | A11y | SEO | JS | Total |
|---|---|---|---|---|---|---|---|---|
| `/` | 2389 ms | 88 ms | 0.000 | 97 | 100 | 100 | 189 KB | 260 KB |
| `/about` | 2397 ms | 83 ms | 0.000 | 97 | 100 | 100 | 189 KB | 253 KB |
| `/colophon` | 2484 ms | 84 ms | 0.000 | 97 | 100 | 100 | 189 KB | 252 KB |
| `/aether` | 2393 ms | 77 ms | 0.000 | 98 | 100 | 100 | 189 KB | 254 KB |
| `/verso` | 2250 ms | 85 ms | 0.000 | 98 | 100 | 100 | 189 KB | 244 KB |
| `/tidepool` | 2391 ms | 89 ms | 0.000 | 98 | 100 | 100 | 189 KB | 243 KB |
| `/halcyon` | 2128 ms | 78 ms | 0.000 | 99 | 100 | 100 | 189 KB | 224 KB |
| `/monolith` | 2238 ms | 77 ms | 0.000 | 98 | 100 | 100 | 189 KB | 219 KB |

**Every route inside every budget. axe: 17/17 green** (8 routes × 2 motion
states, plus the skip-link order test).

Notes that matter for later phases:

- **Route JS is identical at 189 KB on all eight routes**, because no route
  imports a client component of its own yet. That number is the floor, and it is
  already 86% of the hub's 220 KB budget. Every scene chunk from Phase 3 onward
  has to be lazily imported through `SceneMount` — there is no room to import a
  scene eagerly, on any route.
- **LCP still has only ~100 ms of headroom** and the shape has not changed since
  Phase 0: ~475 ms TTFB plus render delay that is React hydration under
  simulated throttling. Adding copy moved it by tens of milliseconds, not
  hundreds, which is the good news: content is not the problem, and hero imagery
  will be the next real test.
- **The LCP element is a server-rendered `<h1>` or `<p>` on all eight routes.**
  Never a plate, never a dynamically imported component. Confirmed in Lighthouse
  LCP attribution per route.
- Font payload per route is 15–38 KB, two families each, display face preloaded.

---

## 2026-09-12 — Tidepool's accent darkened, and a second composited-contrast miss

`--accent: oklch(0.52 0.12 220)` measured **4.16:1** against the Tidepool ground.
Fine as a rule or a border, a failure the moment it carried small text — which
it does, on the panel labels and the roast tags. Lowered to `oklch(0.49 …)`,
which measures 4.69:1.

Also fixed: the hub's metric strip put a `<p>` inside a `<dl>`'s wrapper `<div>`,
which is invalid — only `dt` and `dd` may appear there — and had `dd` before
`dt`. Both are now correct in the DOM, with `flex-col-reverse` keeping the number
above the label visually.

This is the second time in two phases that the contrast miss was in a
*composited* or *contextual* result rather than in the token. The token table
is not the check. axe is the check.

---

## 2026-09-12 — Phase 1 ships without imagery; `Plate` reserves the boxes

**Context:** P1-09 (source, licence and process all Phase-1 imagery) needs
per-asset licence decisions that are not mine to make. The other nine Phase-1
tickets do not depend on it.

**Decision:** ship Phase 1 with `components/ui/Plate.tsx` — a themed box at the
image's declared aspect ratio, `aria-hidden`, carrying the intended `src`, `alt`,
dimensions and a sourcing note in `content/`.

**Why:** the dimensions are declared *now*, so the layout box is already the
right size. When the files land, `Plate` swaps to `next/image` with the same
width and height and nothing moves — CLS stays at 0.000 across the change, which
is the number that would otherwise regress hardest when imagery arrives.

**Consequence:** three routes (`/aether`, `/tidepool`, `/monolith`) currently
show empty plates. `/verso` and `/halcyon` need no imagery at all by design and
are visually complete. The alt text is deliberately *not* in the HTML yet — a
`curl` check confirms it — because there is no image to describe.

---

## 2026-09-12 — StickyStage delivers progress by callback, not by render prop

**Context:** `04-animation-system.md` §3 specified
`{(progress) => <YourScene progress={progress} />}`.

**Decision:** `children` is a plain `ReactNode`; progress arrives through
`onProgress(p)`.

**Why:** the render prop re-renders React on every scroll frame. A scrubbed
scene updates 60 times a second, so that is 60 renders a second of a subtree
during the exact interaction INP measures. The callback writes to a canvas, a
ref or a custom property and React never renders at all while scrolling.

**Consequence:** the doc is corrected, and `StageDemo` in the dev route is the
reference: it writes the progress number straight into a DOM node's
`textContent` and a bar's `transform`.

---

## 2026-09-12 — Two accessibility defects in the primitives, found by Lighthouse and not by axe

Both would have propagated to all five experience pages from Phase 3 onward.

**1. `aria-label` on a `<p>`.** `SplitLines` first used SplitText's own
`aria: "auto"`, which puts `aria-label` carrying the original string on the
split element. That is correct-looking and wrong: `aria-label` is *prohibited*
on elements with no implicit role, which includes `<p>` and `<div>`. Now the
element holds a visually-hidden copy of the string plus an `aria-hidden` span of
fragments — a structure that works for any tag.

Before that, an even worse version shipped for ten minutes: `aria: "hidden"`,
which hides the whole element from assistive technology. A Playwright assertion
that the accessible name survives the split caught it.

**2. A `div` between `<ul>` and `<li>`.** `Reveal`'s stagger wraps each child so
it can be offset. When the container was a list, that wrapper destroyed the list
semantics. Fixed with an `itemAs` prop: the wrapper *is* the `<li>`, and the
caller passes content rather than list items. The reduced-motion branch wraps
too, so the static path does not have worse semantics than the animated one.

**The lesson worth keeping:** `pnpm test:a11y` (axe, WCAG 2.1 A/AA tags) passed
both of these. Lighthouse's accessibility category caught both. They are
different rulesets and this project needs both in CI — which it now has.

---

## 2026-09-12 — The reduced-motion contract is asserted, not eyeballed

`tests/primitives.spec.ts` runs every primitive in both motion states and checks
what the contract actually promises: SplitText does not run under `reduce`, the
stage does not pin, the marquee's transform does not change, Reveal's content
has `opacity: 1` without scrolling, and the accessible name survives a split.

**Why bother:** a primitive that animates under `reduce` looks completely fine to
whoever wrote it. It is the one class of regression that manual review reliably
misses, and it is the project's headline claim.

One implementation note for anyone extending these: read computed styles only
after hydration. Playwright resolves an element handle, React replaces the
server DOM while hydrating, and `getComputedStyle` on the now-detached node
returns empty strings — which reads as a passing test if you are comparing two
of them. `gotoReady()` waits for `[data-motion-ready]` first.

---

## 2026-09-22 — The brand fonts were never rendering; the Phase 1 audit was flattering

**Found by:** looking at screenshots, not at numbers. Every route was rendering
in the system sans. Verso — a type foundry — was in Segoe UI.

**Cause:** `@theme` declares `--font-display: var(--font-display-face), …` on
`:root`. Custom properties resolve `var()` where they are *declared*, so it was
resolved on `:root`, where no layout had set `--font-display-face` yet, and
every descendant inherited the already-broken value. The layouts set the face
variable correctly one level down, where nothing re-read it. The font files were
still preloaded and downloaded on every route — 14–49 KB of bytes that were
never used.

**Fix:** a `.font-scope` class re-declares `--font-display` and `--font-body` on
the same element that carries the next/font variable classes. Applied to all six
route-group layouts.

**The uncomfortable part:** the P1-10 audit recorded above was taken with no
webfont applied, so it never measured a font swap. Re-measured with fonts
working, three routes went over the LCP budget:

| Route | Display font | LCP, fonts working |
|---|---|---|
| `/` | Unbounded, variable, 49 KB | 2700 ms ✗ |
| `/verso` | Playfair Display, variable, 37 KB | 2867 ms ✗ |
| `/tidepool` | Fraunces, variable, 35 KB | 2872 ms ✗ |
| `/halcyon` | Funnel Display, 17 KB | 2400 ms ✓ |
| `/monolith` | Instrument Serif, one weight, 14 KB | ✓ |

Swapping a metrically different webfont into the LCP heading enlarges its box,
which makes the swapped paint a new, later LCP candidate — so the size of that
one file lands directly on LCP.

**Decision:** every display face is pinned to `weight: '400'` — the only weight
any heading uses — instead of loading the whole variable axis. Files fell to
17–21 KB.

**Result, all eight routes, fonts working** (mobile profile, median of 3):

| Route | LCP | TBT | CLS | Perf | A11y |
|---|---|---|---|---|---|
| `/` | 2405 ms | 91 ms | 0.000 | 97 | 100 |
| `/about` | 2408 ms | 94 ms | 0.000 | 97 | 100 |
| `/colophon` | 2399 ms | 87 ms | 0.000 | 97 | 100 |
| `/aether` | 2392 ms | 79 ms | 0.000 | 97 | 100 |
| `/verso` | 2472 ms | 106 ms | 0.000 | 96 | 100 |
| `/tidepool` | 2390 ms | 81 ms | 0.000 | 97 | 100 |
| `/halcyon` | 2291 ms | 82 ms | 0.000 | 98 | 100 |
| `/monolith` | 2403 ms | 92 ms | 0.000 | 97 | 100 |

**Consequences:**

- **These numbers supersede the P1-10 table.** That one stays in the log because
  this file is append-only, but it is not a baseline anyone should regress
  against.
- **Verso has 28 ms of headroom.** It is the tightest route on the site, and it is
  the next one to be built.
- **Phase 3 conflict, flagged now:** Verso's pinned specimen (P3-02) animates the
  weight *axis*, which needs the variable file this entry just removed. The
  specimen must load its own variable instance lazily, below the fold and through
  `SceneMount`, so the LCP heading keeps the small static file. Not solved yet —
  it is the first design question of Phase 3.
- **Process:** screenshots are now part of verifying a phase. Every automated
  gate here was green while the site looked wrong.

---

## 2026-09-22 — Phase 3 (Verso): what shipped, what was cut, what broke on the way

Verso is the first page that moves. Five things went wrong while building it,
and every one of them was invisible to the automated gates at the time. They
are recorded because each is a trap the next four pages will walk into.

### 1. No animation library loads before first paint — ever

Adding GSAP, SplitText and Motion to Verso took Lighthouse's simulated LCP from
2.47 s to **3.16 s**, over budget. The *observed* LCP in the same run was
**291 ms**: Lighthouse's mobile simulation counts every byte requested before
first paint against LCP, and the animation chunks were requested at ~140 ms.

**Decision:** nothing imports GSAP statically. `lib/motion/load-gsap.ts` loads
it from an effect, after hydration. StickyStage and SplitLines use
`gsap.context()` + `revert()` directly instead of `useGSAP`, because
`@gsap/react` imports GSAP at module level. The pages are already complete from
the server, so the wait is invisible — the motion joins a finished page.

### 2. Reveal no longer uses Motion — it was shipping hidden content

Motion server-renders `initial`, so the first Reveal shipped **13 elements on
/verso as `style="opacity:0"`**: invisible without JavaScript, invisible while
it loaded, invisible to LCP. That breaks CLAUDE.md §2.1 in spirit, and it was in
every page that would use Reveal.

**Decision:** Reveal is now an IntersectionObserver plus CSS transitions. The
server HTML is always visible; after hydration only items *below the fold* are
armed (hidden with no transition), then revealed as they enter. A new test fails
any route whose server HTML contains `opacity:0` or `visibility:hidden`.

### 3. The entrance never actually played

The masthead characters were hidden, then back at rest **one frame later**.
Lenis needs `gsap.ticker.lagSmoothing(0)`, so GSAP does not paper over a stalled
main thread; the tween was created at the end of the long task that loads GSAP,
waits for fonts and splits, so it was stamped with the pre-stall clock and found
~1 s already elapsed on its first tick. Every test passed — they checked that a
split *existed*, not that anything *moved*.

**Decision:** entrance tweens are created on the next GSAP tick
(`gsap.delayedCall(0, …)`). Measured afterwards: 31 frames of motion, 187 px →
0 over ~550 ms. A test now samples the real transform frame by frame.

### 4. The weight axis did not change weight

Two failures stacked. The specimen word was a `<span>`, so it inherited the
*body* face (Newsreader, also a serif, so screenshots looked plausible). And
both Playfair instances — the static 400 used by headings and the variable
400–900 — share one family name under next/font, so the browser picks a face by
`font-weight`; `font-variation-settings` never changes which face is chosen, so
on the static file it did nothing. The test read the inline style and passed.

**Decision:** the scene drives `font-weight`, on an explicit display-face span.
Weights above 400 can only come from the variable file, which is fetched with
`document.fonts.load()` when the section is near — never preloaded, never before
LCP. The test now checks the computed weight and that the variable face loaded.

This is a **scoped exception to "transform and opacity only"**: there is no
transform that changes a letter's weight, and the axis *is* the product. It is
one word in a `contain: layout paint` box of fixed size, so a weight change
re-lays-out six glyphs and nothing else. Everything around it is transform-only.

### 5. The hero sub-line is not split

The brief asks for the positioning line under the masthead to reveal by lines.
It is the largest text block above the fold, so it is the LCP element, and
hiding its lines in masks until the reveal finishes moved LCP to 3.1 s+. Cut;
the masthead keeps its character reveal.

### Also changed

- **Body faces pinned to weight 400**, like the display faces — Newsreader was
  57 KB on the LCP paragraph. Every route's LCP improved by ~20–90 ms.
- **Experience pages theme the document root** (`:root:has(.experience-shell…)`),
  so a light page never shows the dark hub ground through a gap, and
  scrollbars/overscroll match. A one-frame offset is still visible during an
  *instant* programmatic 3,000 px jump past the pin — not during real scrolling.
  Worth checking on a real device with anchor links.
- **Marquee wraps under reduced motion.** A frozen single-line strip hid every
  sample past the screen edge, which is not "fully legible".
- **SplitLines re-splits without replaying**, and kills its previous tween.
- **The masthead skips its entrance if GSAP lands after 1.5 s**, rather than
  making text the reader has been looking at vanish.
- **Specimen copy matches the real font**: Playfair's axis is 400–900, not the
  100–900 the fictional brief described.

### Result — all routes, mobile profile, median of 3

| Route | LCP | TBT | CLS | Perf | A11y | JS | Total |
|---|---|---|---|---|---|---|---|
| `/verso` | **2393 ms** | 96 ms | 0.000 | 97 | 100 | 196 KB | 299 KB |
| `/` | 2392 ms | 82 ms | 0.000 | 98 | 100 | 189 KB | 254 KB |
| `/about` | 2383 ms | 72 ms | 0.000 | 98 | 100 | 189 KB | 247 KB |
| `/colophon` | 2384 ms | 74 ms | 0.000 | 98 | 100 | 189 KB | 246 KB |
| `/aether` | 2383 ms | 80 ms | 0.000 | 98 | 100 | 189 KB | 248 KB |
| `/tidepool` | 2304 ms | 75 ms | 0.000 | 98 | 100 | 189 KB | 249 KB |
| `/halcyon` | 2397 ms | 75 ms | 0.000 | 97 | 100 | 189 KB | 249 KB |
| `/monolith` | 2245 ms | 84 ms | 0.000 | 98 | 100 | 189 KB | 231 KB |

Verso *animated* is faster than Verso *static* was (2472 ms).

### Brief acceptance criteria not met

- **LCP < 2.0 s** (the brief's own, stricter than the site's 2.5 s). 2.39 s
  locally; the floor is ~475 ms TTFB plus React hydration under simulated
  throttling. Re-measure on Vercel before treating it as a miss.
- **Resize re-split** is tested at 1440 → 390, not also at 768.
- **Glyph grid without `animation-timeline`** is tested via reduced motion, not
  in Firefox itself.
- **Boska / Gambetta** are still the interim Playfair / Newsreader pairing.

---

## 2026-09-22 — Phases 4–7: every experience animates

**Tidepool.** Hero is three SVG parallax layers in the theme's colours (the brief
allows layered gradients instead of a photograph; it costs bytes, not 540 KB of
WebP). The journey is a pinned horizontal track moved by one transform on one
element, with dot navigation and focus traversal; below 1024px, reduced motion
or low tier it stays the server-rendered vertical stack. The roast curve draws
itself (`<Reveal variant="draw">`). **Filtering uses a native FLIP with the Web
Animations API instead of Motion `layout`** — same effect, no library on the
critical path.

**Halcyon.** The server diagram is the finished diagram; a scrubbed GSAP
timeline hides and redraws it in execution order, with a MotionPath dot and a
MorphSVG state node (three shapes with identical command structure, so the morph
interpolates matching points). **The three dotLottie pieces are replaced by
drawn SVG icons** — ~400 bytes each instead of 120 KB plus a WASM renderer, no
licence. The before/after divider is a native range input driving two
transforms.

**Aether.** The canvas-scrub engine is complete: two-pass preload,
`createImageBitmap` with `resizeWidth`, `nearestLoaded`, DPR cap, bitmaps closed
on unmount, mounted only through SceneMount. Phones request **zero** frames. The
90 frames are a **generated, labelled placeholder** until real product frames
land at the same paths. Counters count up once; the colourway picker is **pure
CSS** (`:has(:checked)`, zero JS).

**Monolith.** The clock is **built from primitives in code and lit by in-scene
light panels** — no .glb, no HDRI file. `frameloop="demand"`, `"never"` when
offscreen, falls back on no WebGL or context loss. Its hero still and three
detail crops are **rendered from the same scene** by
`scripts/render-monolith-stills.mjs`, so still and live match.

**Infrastructure fixed on the way:**
- Parallax moved off Motion onto lazily loaded GSAP. Motion is now imported by
  nothing.
- SceneMount swaps in-flow instead of overlaying (pinned scenes need to own
  their scroll distance), and preloads with `visibility:hidden`, not
  `display:none` — a WebGL canvas never creates its renderer without a size, so
  the Monolith scene deadlocked in "loading" until this changed.
- Plate renders `next/image` automatically when its file exists.
- SplitLines' `as` is a closed set of text tags: R3F adds `mesh`, `line`… to
  JSX's intrinsic elements, and an open `ElementType` then resolves to `never`.

**Numbers (mobile profile, local):** Tidepool 2313 ms, Halcyon 2412 ms, Monolith
2370 ms. **Aether 2535 ms — 35 ms over locally.** Observed LCP is 134 ms; the
simulated figure is the shared fonts and framework JS plus ~12 KB of scene glue,
against a ~475 ms local TTFB. Re-measure on the Vercel deployment before cutting
anything; if it is still over there, the colourway swatch SVGs and the counters
are the first to go.

**Not done:** hub hover-preview videos and the card → page shared-element
transition (Phase 8).

---

## 2026-09-22 — First deployment: every route under 2.0 s

Deployed to Vercel (project `showcase`, `https://showcase-pink-delta.vercel.app`).
Vercel assigned the project's first deployment to production automatically;
`lab.devstash.me` is not attached yet (docs/10-deploy-runbook.md).

Lighthouse, mobile profile, median of 3, against the deployment:

| Route | LCP | TBT | CLS | Perf | A11y |
|---|---|---|---|---|---|
| `/` | 1939 ms | 59 ms | 0.000 | 99 | 100 |
| `/verso` | 1832 ms | 89 ms | 0.000 | 99 | 100 |
| `/tidepool` | 1945 ms | 65 ms | 0.000 | 99 | 100 |
| `/halcyon` | 1980 ms | 31 ms | 0.000 | 99 | 100 |
| `/aether` | 1980 ms | 72 ms | 0.000 | 99 | 100 |
| `/monolith` | 1959 ms | 76 ms | 0.000 | 99 | 100 |

**These supersede every local table above as the baseline.** The local figures
carried ~475 ms of `next start` TTFB on Windows. Aether's 35 ms local overshoot
is resolved — nothing was cut. Verso now meets its brief's stricter 2.0 s.

---

## 2026-09-22 — Real media, starting with Tidepool

Feedback: the pages look alike, there is too little animation, and the
"video scroll" is a generated blob rather than real footage. All fair.

**Real footage is now on the site.** A Pexels-licensed clip of beans turning in
a roasting drum (Diego Castro Calderon, machinery only, no people) is used two
ways on /tidepool:

- **Scroll-scrubbed frames** — the signature technique, now with real video.
  1280×720 at 100fps, cut to **60 frames at 1000px**: 90 frames came to 9.92 MB
  against a 5 MB cap, so frame count went first, as the escalation rule says.
  4.38 MB desktop / 2.05 MB mobile, 30px of scroll per frame at a 200svh pin.
- **A real `<video>`** — a 3s silent loop, webm 376 KB + mp4 311 KB, both inside
  the 400 KB budget. `preload="none"`, poster first, paused offscreen, and
  under reduced motion the sources are never even attached.

**Seven photographs** replace seven empty plates, graded to one look by
`scripts/process-tidepool-photos.mjs` (desaturate, warm wash, matched crops).
Two otherwise-good candidates were rejected on inspection: one showed a real
brand's packaging, one a person with branded bags — a real trademark on a
fictional brand is the one thing this project must not ship.

**ffmpeg** is now a dev dependency (`ffmpeg-static`), so `pnpm frames` works
with no system install; it was written against a PATH ffmpeg that did not exist
on this machine.

**Fixed on the way:** `Parallax` had no way to size its moving layer, so a
`fill` image inside it rendered at zero height — the hero photo was invisible
until `layerClassName` was added. And the hero eyebrow in muted tone over
photography fails contrast, so it takes the foreground colour there.

**Still open from the same feedback:** the five pages still share one structural
skeleton, animation density is still low outside Verso and Tidepool, and
/aether's sequence is still a generated stand-in — free stock has no locked-off
product turntable (every sneaker clip has a person in it), so that one needs
either a rendered 3D product or licensed footage.

---

## 2026-09-22 — Aether's product film is a real render, and the copy now matches it

**Two attempts at modelling the shoe procedurally failed.** Extruded bezier
profiles with heavy bevels produced a blob, then a better-proportioned blob.
An organic object like a shoe is a modelling job, not a scripting one, and
iterating blind was going to cost hours for a poor result.

**What shipped instead:** a CC-BY mesh (Sneakers, Poly by Google via Poly
Pizza, 28k triangles) lit in a studio environment generated in code, recoloured
per part to Aether's palette — near-black canvas, bone laces, accent eyelets —
and rendered offline to 90 frames. **The .glb never reaches a visitor**;
`scripts/render-aether-sequence.mjs` renders it and writes the same paths the
placeholder used, so no app code changed. 90 frames, 1.01 MB, 30px of scroll
per frame at a 300svh pin. CC-BY attribution is in `content/credits.ts` and
shows on `/colophon`, which is what the licence requires.

The script re-downloads the mesh if `raw/` is empty, so a clean clone can
reproduce the sequence.

**The copy was rewritten to describe the shoe that is actually on screen.** The
page claimed a 142g carbon-plated racer with a knit upper; the render is a
canvas high-top. Describing a product the visitor cannot see is exactly the
"feels fake" problem, so the mass, drop, captions, materials, spec table and
colourways are now a canvas high-top with a vulcanised sole.

**Also fixed from the same round of feedback:**
- The Tidepool scrub raced a fast flick. Scrub smoothing is now 1.4s over a
  260svh pin — 39px of scroll per frame, the slow end of the band — so the
  footage glides behind the scroll instead of chasing it.
- The ambient loop reused the scrubbed clip at a smaller size, which read as
  filler. It is now different footage (a brew dripping into a carafe, 25/35 KB)
  placed with the cup content rather than under the roaster.
- `SplitLines` measured `maxDelay` from navigation start, so after a
  client-side navigation back to a page the masthead never animated again.

---

## 2026-09-23 — `content-visibility: auto` is removed. It broke every scroll scene.

Reported as "all the animation sliders and everything has broken, not a single
page is working as expected". It was one cause, and it was ours.

`Section` defaulted to a `defer-paint` utility:

```css
@utility defer-paint {
  content-visibility: auto;
  contain-intrinsic-size: auto 60svh;
}
```

A skipped section is sized by `contain-intrinsic-size` until the browser
decides to render it. Every section that is not 60svh tall therefore *changes
size* the first time the reader reaches it. Measured across a single pass down
each route at 1440×900 and 390×844, counting distinct `scrollHeight` values:

| Route | Height changes, with | Swing | Height changes, without |
|---|---|---|---|
| `/aether` | 6 | 6666 → 9314 px | 1 |
| `/monolith` | 4 | 8018 → 8641 px | 1 |
| `/verso` | 6 | 9055 → 9374 px | 1 |
| `/tidepool` | 6 | 13941 → 14970 px | 1 |
| `/halcyon` | 6 | 9447 → 10006 px | 1 |

Every ScrollTrigger `start` and `end` is a scroll offset resolved at refresh
time. A document that grows by 2,648 px underneath them means the pin for a
scene now starts and ends somewhere the reader has already scrolled past: pins
release early, scrubs jump or sit on one frame, and the page bottom retreats as
you approach it. With `defer-paint` on, a scripted pass down every route could
not reach the bottom of any of them; with it off, every desktop route reaches
the bottom.

This is the failure mode CLAUDE.md §5 warns about — a technique that cannot
hold the budget gets cut, not worked around. `content-visibility: auto` is a
paint optimisation for *static* documents. On a site whose entire premise is
scroll-driven pinning, it is incompatible with correctness, and correctness is
not negotiable against a paint saving we never measured a need for.

`Section`'s `defer` prop and the `defer-paint` utility are both gone, along
with the thirteen `defer={false}` opt-outs that had accumulated — which were
themselves the signal that the default was wrong.

**Regression test**: `tests/layout.spec.ts` — "keeps one document height all
the way down" scrolls each experience and asserts `scrollHeight` takes exactly
one value. A heavy scene replacing its fallback is the one sanctioned height
change and happens two viewports ahead of the reader, so the test settles first.

### What this did not fix

Two things the same feedback is about, still open and honestly still bad:

- **`/monolith` renders a featureless black box.** It is sold as a titanium
  desk clock and has no dial, no hands, no markers legible at any scroll
  position. The scene technically works; the object is not a product.
- **`/aether`'s shoe reads as a low-poly toy**, because it is one — the CC-BY
  archive mesh is a game asset, and no lighting rig fixes topology. The
  turntable is smooth and the scrub is correct; the subject is not convincing.

Both are asset problems, not motion problems, and neither is solved by more
animation.

---

## 2026-09-23 — The 1024px floor is gone. A phone runs the scenes.

Reported, after the `content-visibility` fix, as "nothing is fixed… they all
now static pages". Two separate causes, and I had only shipped a fix for
neither — the first was committed but never deployed, and the second I had
described in prose instead of fixing.

**The deploy.** The `content-visibility` fix was committed and then reported as
done without being pushed to Vercel. The live site was still the broken build.
There is no clever lesson here: verify against the URL the reader is actually
looking at, not against localhost.

**The floor.** `allowsHeavyScene` refused any viewport under 1024px:

```ts
if (viewportWidth < HEAVY_SCENE_MIN_WIDTH) return false;
```

`JourneyTrack` and `PipelineScene` carried the same test independently. So on a
phone: no canvas scrub on /aether, no WebGL on /monolith, no scrub and no
horizontal track on /tidepool, no pipeline on /halcyon. Five pages whose entire
purpose is motion, serving five static posters, to the devices most people use.

The whole desktop-only test suite stayed green throughout, because every test
ran at desktop width. That is the actual failure — not the constant, the fact
that nothing looked at a phone.

Capability now decides. `low` tier still serves the fallback and still fetches
nothing, and it is still a runtime decision from real signals — save-data, a
2G connection, fewer than four cores — but a modern phone is `mid` and runs the
scenes. `computeTier` no longer demotes on a coarse pointer under 768px either;
that was width again, wearing a different hat.

### Portrait frame sets

Enabling the scrub on a phone immediately showed why the floor had felt
reasonable. A 16:9 frame in a 9:19.5 viewport has no good fit:

- **cover** throws away two thirds of the frame and magnifies the rest past its
  own resolution — the shoe arrived cropped in half and visibly soft;
- **contain** is sharp and leaves the subject a postage stamp in a field of
  background.

Both were rendered and looked at on a phone viewport. The answer is a second
sequence framed for the device, which is what Apple ships:

- `scripts/portrait-frames.mjs` centre-crops **from the original video**, not
  from the desktop frames, so it is a crop of full-resolution source rather
  than an upscale of a downscale. Tidepool: 60 frames, 540×960, 2.44 MB.
- `scripts/render-aether-sequence.mjs --portrait` re-renders with a portrait
  camera. Aether: 90 frames, 560×1120, **684 KB**.

`CanvasSequence` picks the set from the *viewport's shape*, not the device
class — a phone held sideways is a landscape viewport and wants the landscape
shot.

**The camera took three attempts, for a reason worth writing down.** three.js
`fov` is the **vertical** angle, so a 1:2 frame sees barely 15° across, and a
shoe is a wide object. Framing by eye moved the camera *closer* each time and
kept clipping the toe. Solving it instead —
`distance = (width / 2) / tan(atan(tan(fov / 2) × aspect))` — gives 12 units,
double what looked right. The formula is in the scene file.

`CanvasSequence.draw` also letterboxes rather than cover-fitting once cover
would magnify the frame more than 1.45× what fitting it whole would, so a
viewport shape with no matching set degrades to sharp-and-small instead of
cropped-and-soft.

### Also

`ScrollTrigger.config({ ignoreMobileResize: true })`, in `loadGsap`. A mobile
URL bar collapsing changes the viewport height on nearly every change of scroll
direction; untreated, ScrollTrigger reads each as a resize, refreshes, and every
pin on the page jumps under the thumb.

### Gate

`tests/mobile.spec.ts`, at 390×844:
- each heavy scene reaches `data-scene-state="ready"`;
- the scrub draws **more than ten distinct frames**, sampled as real pixels from
  the middle of the canvas — a scene that mounts and then paints one frame
  forever passes everything else;
- the portrait set is the one fetched, and the landscape sets are not.

---

## 2026-09-23 — Five industry templates, sharing one renderer on purpose

Asked for as "more different verticals, probably 5 more", against the earlier
direction: industry templates a business could adopt, showing a customer their
own trade rather than another fictional brand.

`/table` (restaurant), `/keystone` (estate agency), `/cadence` (gym),
`/ledgerly` (software), `/offcut` (furniture retail).

**They share `components/verticals/VerticalPage.tsx`, and that is the design.**
The five brand experiences are each bespoke because each exists to demonstrate a
different animation discipline. A template's value is the opposite: a business
drops six photographs and six paragraphs into a slot and gets a pinned,
scroll-driven sequence out. Five hand-built pages would not be templates. What
differs per vertical is the theme, the photography treatment, the copy and the
list — which is exactly what a business adopting one would change.

### The signature

`StickyGallery` — a pinned cross-fade through six frames, driven by the scrub,
writing only `opacity` and `transform`. Unpinned (reduced motion, low tier, no
JS) it is a plain stack of the same figures and captions, which is also the
server HTML, so there is no second markup path to keep in step.

Cross-fade rather than a canvas sequence: these are six *photographs*, not sixty
frames of one motion. A canvas would buy nothing, cost a decode pipeline, and
take the images out of the document where `next/image` and the accessibility
tree can see them.

### Photography

24 direct Pexels downloads (not the API — the API licence asks for attribution),
graded by `scripts/source-verticals.mjs`. Every id was checked by eye for the
two things the licence does not cover: no identifiable faces and no third-party
brand marks. One good gym frame (4164515) was rejected for a manufacturer's mark
on a weight plate.

**One treatment per vertical**, which is §0 of `docs/11-asset-sourcing.md` and
matters more than the search did. `sharp.tint()` is not the way to get there —
it maps the image onto the tint colour, and the first pass came back four sets
of effectively greyscale photographs. Warmth and coolness come from
`modulate({ hue })` plus a small `linear()` move, which leave the subject its
own colour.

### Ledgerly has no photography

A SaaS page's screens *are* the product, and a photograph of somebody at a
laptop is what a company reaches for when it does not want to show one.
`scripts/render-ledgerly-ui.mjs` generates five interface screens — consistent
by construction, no licence, and they restyle with the palette.

Two things had to change for them, both found by looking at the rendered page:

- **The hero.** Setting the headline over a screenshot is unreadable at every
  scrim strength. `hero.layout: 'split'` puts the type beside the screen in a
  frame instead. A photograph is atmosphere and takes type on top of it; a
  screenshot is the subject.
- **The gallery.** `object-cover` on a dashboard crops away the sidebar and the
  numbers, which are the thing being shown. `fit: 'contain'` for screenshot-led
  verticals.

### Every brand says it is invented, at the top

`VerticalShell` carries a panel naming the business as fictional and the page as
a template, before any price or telephone number. A brand experience is
self-evidently a showpiece; a page dressed convincingly as a working restaurant
or estate agency is not, and a footer note is too late.

### Gates

The verticals are in `tests/a11y.spec.ts` (axe, both motion states),
`tests/layout.spec.ts` (no clipped text at 360/390px, nothing hidden in the
server HTML, one document height for the whole scroll) and the sitemap.

**A note on the scrub test.** `tests/mobile.spec.ts` sampling took three
attempts to make deterministic. A fixed tick count under-scrolled on the longest
page under parallel load; stopping at the document bottom stopped on a transient
one; over-scrolling failed too, and that one was the informative failure — the
scrub carries over a second of catch-up smoothing, so crossing a pin *fast*
draws only a handful of frames however far the page scrolls. The fix is to cross
it slowly: a step sized to the page, a real beat between ticks, 2.5× the page
length so it cannot under-run.

---

## 2026-09-24 — The type scale's minimum was a desktop size

Reported as "very very big text which is not properly aligned", plus pages not
being mobile-responsive. Both were one cause.

The fluid scale was written as `clamp(min, A + B·vw, max)` with the *minimum*
chosen for a desktop:

```css
--text-3xl: clamp(3.2rem, 1.9rem + 6vw, 8rem);   /* 51px floor */
--text-4xl: clamp(4rem,   1.6rem + 11vw, 14rem); /* 64px floor */
```

On a 390px screen the slope never gets a chance — the clamp floors at 51px and
64px. Every headline on every page was set at roughly a sixth of the viewport
width per line, which is what made them read as broken rather than as large.

Each step is now solved for a real pair of endpoints — the size at 390px and
the size at 1400px, with the slope connecting them:

| token | 390px | 768px | 1440px |
|---|---|---|---|
| `--text-lg` | 18 | 20 | 24 |
| `--text-xl` | 22 | 30 | 44 |
| `--text-2xl` | 28 | 45 | 72 |
| `--text-3xl` | 34 | 63 | 112 |
| `--text-4xl` | 42 | 86 | 160 |

Gate: `tests/layout.spec.ts` fails if any visible heading exceeds 48px at 390px.

### Horizontal scroll on three routes

`overflow-x: clip` was on `body`. The document element is what scrolls, so an
overflowing child still dragged the page sideways. The guard is now on `html`
as well — `clip` rather than `hidden`, because `hidden` would make `html` a
scroll container and break every pin on the site.

The actual overflow was `Marquee`, whose viewport had no `overflow-hidden`: its
track is deliberately wider than the page, so a viewport that does not clip
pushes the document. Fixed in the primitive rather than at each call site.

Gate: every route is checked for sideways scroll at 360, 390, 768 and 1440.

### Two of five kitchen clips were portrait

`/table` plays its clips full-bleed in a landscape stage, and two sources were
9:16 — so roughly 70% of each frame was cropped away and the subject left the
picture. That is the "images cut off" report. Both replaced with landscape
sources, and `scripts/source-clips.mjs` now refuses anything under 1.6:1 before
it spends a minute encoding it.

### The chair

`StackCards` gave its figure a *minimum* height and then let it stretch to match
the text column beside it, so the taller the copy the more of the chair was cut
off. It is a fixed 3:2 box now — close to the source's own 16:9, so the crop is
about 19% and always the same.

### The coffee sequence: quality and pace

Both complaints about `/tidepool` were fair.

**Quality.** The frames were 1000×562 from a 1280×720 source, and the mobile set
was 500×282 — a soft upscale on every device. `scripts/sequence-frames.mjs`
replaces the ad-hoc extraction and never asks for more pixels than the source
has: desktop is now native 1280×720 (5.16 MB), mobile 960×540, portrait 540×960
cropped from the original rather than from the downscaled frames.

**Pace.** "If I scroll fast it runs very very fast." Scrub smoothing cannot fix
this — a flick moves the scroll a long way at once and the scrub then races to
catch up, so the footage plays at whatever speed the gesture implied. The fix is
to cap the *rate*: `CanvasSequence` now chases the scroll position at no more
than `MAX_FPS` (24) frames per second. One hard flick draws 12 frames over
550 ms and keeps playing after the scroll has stopped, instead of jumping.

With the rate cap doing the work, the smoothing dropped from 1.4s to 0.6s and
the pin from 260svh to 200svh — about five wheel gestures end to end, which is
what was asked for.

### The test suite was green against the wrong application

Worth recording because it nearly shipped. Playwright's `reuseExistingServer`
attaches to whatever is on the port, and something else was serving 3000. The
whole suite ran against a different app: every route 404'd, so the generic
checks — no clipped text, nothing hidden, no sideways scroll — passed
*vacuously* against an empty page, and only the tests that look for real
elements failed. 104 passed, 60 failed, and the passing half proved nothing. I
read a truncated tail and reported the pass.

Two changes: the port is configurable (`PORT=3100 pnpm exec playwright test`),
and `tests/smoke.spec.ts` asserts the server under test is this application and
that every route it will check returns 200. A misconfigured run now looks
misconfigured instead of green.

Two tests then failed for real, both consequences of the type change rather than
regressions, and both were fixed by making their preconditions explicit rather
than by loosening them:
- the Verso lazy-font test assumed a 400px viewport put the specimen outside the
  prefetch margin. Shorter headings moved it inside. It now asserts that
  precondition before relying on it.
- the mobile scrub test sized its scroll step to the whole page, so a shorter pin
  meant most of the run happened outside the sequence. It now crawls until the
  canvas is actually pinned and only then samples.

---

## 2026-09-25 — The five verticals stop sharing a skeleton

Reported as: the pages "have almost similar length and similar section", with a
request for five more verticals if the existing ones could not be made unique.

Adding five more built from the same parts would have produced fifteen samey
pages instead of ten, so the skeleton went instead. Measured before:

| route | height | sections | last two headings |
|---|---|---|---|
| `/offcut` | 9147 | 6 | *What you would change* · close |
| `/cadence` | 9069 | 8 | *What you would change* · close |
| `/keystone` | 9455 | 7 | *What you would change* · close |
| `/ledgerly` | 11304 | 8 | *What you would change* · close |
| `/table` | 13513 | 8 | *What you would change* · close |

Seven of the ten routes sat between 8.4k and 11.3k tall, and all five verticals
ended with the same two sections. The cause was
`components/verticals/parts.tsx` — a shared stat grid, a shared row table and a
shared adopt/close — plus `VerticalPage.tsx`, the single renderer every vertical
was built from. **All three files are deleted.** Each vertical is now its own
composition with its own section vocabulary:

- **`/table`** — a menu card. The numbers run as one line of type under the
  film, the plates are an asymmetric spread, and the page ends on the menu
  itself set as a centred card, because a restaurant's last word is what you
  will eat.
- **`/keystone`** — a printed particulars sheet, and the longest of the five.
  The headline figures are a strip directly under the hero the way they are on
  the front of a brochure; the rooms are a numbered index; the measurements are
  a leader-dotted schedule; it closes on viewing arrangements.
- **`/cadence`** — the shortest page on the site, deliberately. A gym whose
  pitch is "no machines, no contract, eight people" cannot make you scroll
  through nine sections to find the timetable. Facts run inline as a sentence,
  the floor is a four-up contact strip, and the page stops after the timetable.
- **`/ledgerly`** — a bento grid rather than a stack: one dense asymmetric grid
  of uneven tiles carrying the numbers, the capabilities, the pricing and the
  adoption notes that used to be four stacked sections.
- **`/offcut`** — a catalogue back page. Three blocks. The facts sit in the
  margin beside the hero; the price list is leader-dotted and ends the page.

After:

| route | height | sections |
|---|---|---|
| `/cadence` | 4658 | 5 |
| `/aether` | 6566 | 8 |
| `/offcut` | 6787 | 3 |
| `/keystone` | 7311 | 6 |
| `/ledgerly` | 8304 | 4 |
| `/monolith` | 8466 | 7 |
| `/verso` | 8936 | 9 |
| `/halcyon` | 9339 | 8 |
| `/table` | 11453 | 6 |
| `/tidepool` | 12426 | 9 |

Heights now span 4,658 to 12,426 — a 2.7× range against the old 1.35× band —
and section counts run 3 to 9. No two pages end the same way.

**One bug this surfaced.** The Ledgerly bento grew 92px mid-scroll: the counting
stat used `--text-2xl`, which is 72px at 1440, inside a quarter-width tile of
about 290px. The moment the count passed four digits "£37,305" wrapped to a
second line and took the whole grid row with it — under ScrollTrigger's cached
offsets. Caught by the document-height test, fixed by sizing the number to the
tile rather than by loosening the test.

---

## 2026-09-25 — Two broken sections, and the test that should have caught them

Reported with a screenshot of `/ledgerly`: the pricing panel rendered as
"£12 £34 £89 Free" drawn on top of itself, plan names overlapping prices, body
text crushed one word per line.

**Cause.** `Reveal` with `stagger > 0` wraps every child in its own element, and
*that wrapper is the grid item*. The bento's `col-span-2 lg:col-span-4` and
`row-span-2` were on the inner `<div>`, where they do nothing. Every tile
rendered one column wide, so the pricing tile's inner four-column grid got about
290px and collapsed. Reveal's own doc comment warns about this — I wrote the
warning and then walked into it.

`Reveal` now takes `itemClassName`, which lands on the wrapper. It is a
`string | readonly string[]`, not a function: Reveal is a Client Component and
its callers are Server Components, and a function prop cannot cross that
boundary — the first attempt failed the build with exactly that error.

**The second bug, found by the new test.** `/halcyon`'s before/after was a
drag-wipe: a window translated to the divider with its content counter-
translated back. That is the standard trick and it is right for two
photographs, where every pixel of the revealed strip has image in it. Text is
left-aligned, so revealing the strip from the divider rightwards revealed the
*empty right half* of the second panel — the comparison shipped as a CI log next
to a blank box. `/keystone` uses the drag-wipe on photographs, where it works.

Halcyon is a toggle now: two real buttons, one panel, cross-faded, both halves
always in the DOM. Legible at any width, and a different interaction from the
one Keystone owns.

### The gap in the suite

Every existing check passed on the broken bento. No sideways scroll, no clipped
text, no oversized heading, one stable document height — because *overlap* is
none of those things.

`tests/layout.spec.ts` now compares the boxes of leaf text nodes and fails if
two of them share space. Getting it right took two corrections, both the same
mistake in different clothes: the filter has to walk **ancestors**, not the leaf.
Position, opacity, visibility and `inert` are all inherited in effect but not in
computed style — a caption inside an `opacity: 0` parent reports `opacity: 1`
itself, and text inside an absolutely positioned layer reports
`position: static`. Checking only the leaf reported every deliberately stacked
panel on the site as a defect.

---

## 2026-09-25 — A motion vocabulary, because most pages had none

"Improve all the pages" — and an inventory made the problem obvious rather than
subjective. Counting animated primitives per page:

| page | Reveal | SplitLines | CountUp |
|---|---|---|---|
| `/` hub | **0** | 0 | 0 |
| `/aether` | **0** | 0 | 2 |
| `/offcut` | **0** | 0 | 0 |
| `/monolith` | 1 | 0 | 0 |
| `/cadence` | 1 | 0 | 0 |
| `/keystone` | 1 | 0 | 0 |
| `/ledgerly` | 1 | 0 | 2 |
| `/tidepool` | 2 | 0 | 0 |
| `/table` | 2 | 0 | 0 |
| `/halcyon` | 3 | 0 | 0 |
| `/verso` | 4 | **5** | 0 |

The hub — the first thing anyone sees — had nothing moving but the shader.
Two more pages had nothing at all. Verso was the only page with real density,
and `variant="mask"` and `variant="fade"` were each used exactly once across the
whole site: almost everything was one default fade.

Three primitives added, none of which existed:

- **`Magnetic`** — an element that leans towards the cursor and springs back.
  Window-level `pointermove` so it reacts *before* the cursor arrives, a CSS
  transition for the return, and no rAF at all. It lives inside `ConceptCta`
  rather than being wrapped around it by each page: the pull is normalised
  against the element's own size, and around the 576px paragraph the travel came
  out at half a pixel. Around the 152px pill it is the few pixels it should be.
- **`TiltCard`** — six degrees of rotation towards the pointer with a radial
  highlight that rotates with the surface. Six, not fifteen: the common version
  keystones the text and reads as a gimmick. The content is deliberately *not*
  counter-rotated, which is what keeps the card feeling like a solid object.
- **`rule-draw` / `rule-draw-top`** — hairlines that draw across as they enter,
  used where a page's language is already rules.

### Two traps, both the same trap

`Reveal` with `stagger` wraps every child, and that wrapper is the layout item.
That single fact caused both failures in this change:

1. `col-span` on the child does nothing — the bento bug from earlier the same
   day. Fixed by `itemClassName`, which lands on the wrapper. It is a
   `string | readonly string[]` and not a function, because Reveal is a Client
   Component and its callers are Server Components.
2. Reveal's wrapper plus a hand-written wrapper puts `<dt>`/`<dd>` two levels
   below the `<dl>`, which axe rejects (`only-dlitems`, `dlitem`). Six
   accessibility failures across three pages. Fixed by dropping the inner
   wrapper, passing its classes through `itemClassName`, and making the rule a
   `::before` pseudo-element so no decorative `<span>` is needed inside a `<dl>`
   at all.

Also: `Magnetic` needed an `as` prop. Its default `<span>` cannot legally
contain the `<p>` that `ConceptCta` renders, so the browser reparented the
paragraph out of the transformed element and the effect silently did nothing.

### Verifying it

Screenshots cannot show whether a hover effect works, so each primitive was
driven and sampled: the tilt's `matrix3d` changes when the pointer enters,
`rule-draw`'s `::before` goes from `scaleX(0)` while armed to none when shown,
and the CTA pill moves to `translate3d(0.95px, 0.87px)` near the cursor and back
to zero when it leaves. Worth recording that Playwright's `mouse.move` does not
emit `pointermove` in this harness — the effect looked broken for three rounds
until the event was dispatched from inside the page instead.

---

## 2026-09-26 — The subject passes in front of its own wordmark

Taken from the two references that had not been examined yet:
`moneyincheck.org` (8 video loops, 21 inline SVGs, no canvas) and
`mindrobotics.com` (two canvases, isometric illustration). Screenshotting both
while scrolling showed the technique they share and this site did not have
anywhere: **a word set very large with an object crossing in front of it**, the
two travelling at different speeds. The overlap is what does the work — the
moment a photograph crosses a letter, a page stops being a flat document and
acquires a foreground and a background.

`components/primitives/OcclusionHero.tsx`, first used on `/monolith`: the word
MONOLITH behind, the clock still in front of it, drifting −60px and +120px
across the hero. Verified by sampling both transforms — they move in opposite
directions at different rates.

The object is composited with `screen` rather than cut to a transparent PNG. On
a dark ground `screen` drops black to nothing, so a render on a dark backdrop
becomes a cutout for free. It only erases *pure* black though, and the still is
rendered on the theme's near-black, so the frame showed as a visible rectangle;
a radial mask feathers the edge away and works for any backdrop rather than for
this page's one.

### The suite was flaky, and that mattered more

Three tests failed intermittently — the document-height check, the text-overlap
check and the phone scrub. A re-run passed. That is the worst possible result:
a suite that sometimes lies is a suite you stop reading, which is exactly how
the "green against the wrong application" incident got as far as it did.

All three had the same shape: `waitForTimeout(400)` and a hope that the fonts
had swapped, the scene had mounted and the reveals had finished. On a quiet
machine that was plenty; with another project's dev server and a file sync
competing for the same twelve cores, sometimes not.

`tests/settle.ts` replaces the guesses with conditions: fonts ready, no
`[data-scene]` still reporting `loading`, and the document height identical for
two consecutive frames.

**The first attempt at that made things worse, consistently** — `/monolith`,
`/aether` and `/tidepool` began failing every run. Height stability is not
enough on its own, because the height is stable *before* a lazily-mounted scene
swaps in as well as after; the old 2.5s sleep had been covering the mount by
luck. The fix is in the test rather than the helper: walk the whole page once so
every scene mounts, return to the top, settle, and only then start sampling. A
measuring pass that is also the first pass measures the mount.

Three consecutive full runs green afterwards.

---

## 2026-09-26 — Site chrome: a curtain, a cursor and grain, on every route

**Context:** after two rounds of per-page work the feedback was still "I do not
see any new animation". It was accurate. Every technique built so far lives
part-way down a single route — the occlusion hero is on `/monolith`, the cupping
wheel is four sections into `/tidepool` — so someone who lands, looks and leaves
sees a hero and a scrollbar, exactly as before. What the five reference sites
(moneyincheck, mindrobotics, silviamalavasi, tryclico, numa.uprock) have in
common is not a technique, it is that all three of the following happen before
anyone scrolls: a transition on arrival, a pointer that responds, and a texture
over the whole page.

**Options:** (a) keep adding per-page techniques; (b) add the three site-wide
pieces of chrome.

**Decision:** (b), as `components/chrome/SiteChrome.tsx` plus CSS. The curtain
is keyed on the pathname so it replays on navigation, not only on load. The
cursor is a ring that trails the pointer and opens over anything actionable.
The grain is `body::after`.

**Consequences and the three things this got wrong first:**

1. **The curtain must clear itself without JavaScript.** It is a CSS animation
   with `forwards`, and its *resting* transform is already off-screen. A curtain
   that needs a bundle to leave is a blank page for anyone whose bundle fails.

2. **`ease-in-out-quint` was the wrong curve.** It reads better as a gesture, but
   an in-out curve holds the panel over the content for its first third. Measured
   from first paint that is ~270ms of a page the reader cannot see, on top of a
   first paint that already waits on hydration (~1s on this machine). Switched to
   `ease-out-expo`, which clears 70% of the screen in the first 200ms.

3. **The native cursor is kept.** Hiding it is the convention on sites of this
   kind and it costs a reader their pointer for the sake of a ring. The ring
   reads just as well beside it. Mounted only under `(hover: hover) and
   (pointer: fine)`, never under reduced motion, never on a low-tier device.

**Measured** (412×915, 4× CPU, 1.6Mbps, `scripts/lcp.mjs`): LCP 972–1300ms and
CLS 0 across `/`, `/table`, `/nocturne`, `/aether`, `/keystone`. The curtain does
not move LCP: it carries no text and no image, so it is never a contentful
candidate, and Chrome's LCP does not count occlusion by a later element.

**Also:** `scripts/perf-local.mjs` still cannot run on this machine —
chrome-launcher fails to delete its own temp profile and takes the run down with
an EPERM. `scripts/lcp.mjs` is the same measurement from Playwright, which is
already installed.

---

## 2026-09-26 — /nocturne, and a vertical with no photography in it

**Context:** a sixth industry template. The five that exist are all built on
graded stock photography, which is most of what makes them read as siblings
however different their sections are.

**Decision:** a live music venue, with **no image anywhere on the page**. The
hero is type on flat colour, the gallery is nine posters that are themselves
type, and the running order is a time spine. `hero.plate` and `gallery` became
optional on `Vertical` to allow it.

**Why it is the right brief rather than a shortcut:** a venue's own visual
language *is* the poster, a poster is type, and a gig listing site that leans on
stock crowd photography looks like a chain — the one thing a four-hundred-capacity
room cannot afford to look like. Building the posters as live DOM also means
every act name is indexable text rather than a picture of a word, costs nothing
to licence, and stays sharp at any zoom.

**Signature:** `poster-wall` — each poster drifts at its own rate, signs mixed.
The rate is **per poster, not per column**. A column-based version is the usual
way to build this and it collapses on a phone, where there is one column and
therefore one speed; CLAUDE.md §2.5 asks for the motion on a phone, not a poster
of it.

**Second technique:** the lineup list, CSS only. Hovering a row brings it forward
and dims its *siblings*. Nothing is revealed by the hover — every date, room and
price is at full opacity in the server HTML and a test asserts it, because a list
that reveals its content on hover is a list whose content does not exist for
anyone reading it another way.

---

## 2026-09-26 — /meridian, and leading with the figures instead of the view

**Context:** a seventh industry template, and the one trade where the product is
neither a photograph nor a thing on a shelf. What someone wants before booking a
walking holiday is the line on the map: where it goes, how far each day is, how
much of it is up. Almost every operator buries that behind a gallery, because a
gallery is easy and a map is not.

**Decision:** the map is the page. `signature: 'route-draw'` — an SVG route the
scroll inks in, and that the pointer scrubs: hovering any day runs the line out
to exactly that stop, which answers "how far in is that?" without a figure
having to be read. The hero carries **no photograph at all**; it is type, then
the four figures, then a wide photographic band. Leading with a mountain says
what every competitor's page says.

**Details worth keeping:**

- **Two paths, not one.** A pale one carrying the whole route and an accent one
  clipped by `stroke-dashoffset`. A single growing path leaves the reader unable
  to see where the route is going.
- **`pathLength="1"`**, so the dash arithmetic is independent of the route's real
  length and changing the stops cannot break the drawing.
- **The stops are numbered, not named, on the plan.** Place names at a legible
  size are wider than the gaps between stops — the first pass had "Refuge de la
  Croix" lying across two legs of its own route. Same failure as /keystone's
  floor plan, same fix: the plan carries the short token, the list beside it
  carries the name.
- **Do not paint the finished route before the motion state is known.** The
  first version drew it in full while `ready` was false and then reset it to
  zero when the loop started, which is a visible flicker on every load. While
  `ready` is false the server's undrawn state is left alone.

**Contrast:** the theme's clay accent started at `oklch(0.55 0.15 40)` and
measured 4.42:1 against the paper — under AA by a whisker. Axe caught it on the
*hub card* before the page, because the hub renders each vertical's card in that
vertical's theme. Now `oklch(0.5 0.15 40)`.

**Counts:** the site said "ten landing pages" in four places. It is twelve.

---

## 2026-09-26 — Refinements to the pages that already existed

**Context:** the other half of the same note — the new work was invisible *and*
the existing pages had not visibly changed. Three things, all of them native
scroll-driven or plain CSS, so none of them competes with the scrub scenes for
the main thread.

**1. Every section heading wipes up.** One rule on `.section-rhythm > h2`,
which `Section` now carries, rather than a class on forty headings and
remembering it on the forty-first. `clip-path` rather than a wrapper with
`overflow: hidden`: the wrapper needs a second element around every heading and
then padding for the descenders, which throws off the vertical rhythm. The end
state overshoots to `-25%` so a `g` or a `y` is never shaved. Measured on
`/nocturne`: 108% → 56% → −18% → final over roughly 300px of scroll.

**2. `/cadence`'s timetable has capacity bars.** `scaleX` from a left origin,
never `width` — the width version animates layout, which §2.3 forbids outright.
The figure ("9/12") is written beside every bar, and a test asserts the bar's
computed `scaleX` matches it, because a chart that disagrees with its own number
is worse than no chart.

**3. `/ledgerly`'s bento tiles have sparklines,** and the assembly frame has
graph paper behind it. The sparkline is a Server Component with no JavaScript in
it at all; it is `aria-hidden` because the figure and its label are already text
beside it and eight unlabelled numbers read aloud is worse than one that matters.
The graph paper exists because the frame's honest first state — genuinely
empty — reads as a broken image; a dot grid says "nothing has been drawn here
yet" where blank says "this failed to load".

**All three share one contract** with `.scroll-in` and the glyph grid: inside
`@supports (animation-timeline: view())`, `no-preference` only, and the
*finished* state is what the markup ships. A browser without the timeline, a
reader who asked for stillness and a page whose JavaScript never arrives all get
the final drawing rather than an empty box.

**Two tests were measuring the machine, not the feature,** and both were caught
by running the suite rather than by reading it:

- The cursor sampled for 400ms and asserted more than two distinct transforms.
  Under six parallel workers that window sometimes held a single frame, and one
  sample can never be more than one value. It now counts *frames*.
- "No heading is left clipped" walked the page with `window.scrollTo` and then
  asserted about every heading. Lenis animates `scrollTo`, so the walk does not
  necessarily finish at the foot of the page, and a heading still below the fold
  is *meant* to be at its start state. It now asserts only about headings the
  reader has actually reached.

**Measured** (412×915, 4× CPU, 1.6Mbps): LCP 1000–1300ms and CLS 0 on `/`,
`/ledgerly`, `/meridian`, `/nocturne`. `/cadence` is 2164ms, which is its hero
photograph and unchanged by any of this. Budget is 2500ms.

**Postscript, same day — the sparklines shipped looking like a scratch.**
`pathLength="1"` is the tidy way to normalise a dash to a path and it does not
survive `vector-effect: non-scaling-stroke`: Chrome then resolves the dash in
*screen* space while the geometry stays in user space. Under
`preserveAspectRatio="none"` the screen path is more than twice the user-space
path, so a `stroke-dasharray` of 1 drew one unit on and one unit off across a
hundred-unit path, and the first fix — an exact length, still with the
vector-effect — left every chart ending in a detached stub. The vector-effect is
gone, the length is summed in the component with one percent of slack, and
`tests/chrome.spec.ts` now asserts the dash is at least as long as the path.
Caught by looking at a screenshot; no test in the suite would have.

---

## 2026-09-26 — Measuring the lag, and building what the references actually do

**Context:** "broken pages, lagging website, no new animations in existing
pages, and you have not properly checked the examples." Three of those four
were correct, and the fourth was my own tooling. I had never opened the
reference sites; I had been working from a description of what sites like them
do. This entry is what looking at them changed.

### 1. The lag was real and nobody was measuring it

Every performance number recorded on this project so far has been LCP and CLS.
Both say how fast the page *arrives*. Neither says anything about whether
scrolling it is smooth, which is the entire content of the complaint.
`scripts/jank.mjs` now records frame timing through a real scroll at 4x CPU.
The first run, against production:

| route | frames over 50ms (of 225) | worst frame | longest task |
|---|---|---|---|
| `/` | **62** | **1325ms** | **1140ms** |
| `/tidepool` | 21 | 150ms | 116ms |
| `/aether` | 21 | 144ms | 80ms |
| `/nocturne`, `/meridian`, `/table` | 0 | ~22ms | 0 |

Removing the hub's canvas took 62 to 0, so the cause was not in doubt.

**The hub's shader was sized by a ratio instead of a budget.** DPR 1.5 of a
full-viewport hero is 3.6 megapixels, and the shader evaluates fbm twenty times
per pixel — ninety million noise samples a frame, scaling *up* with the size of
the reader's window. It now has a fixed pixel budget of 460k, a 30fps cap and
four octaves instead of five, and CSS stretches the result; at this softness
the upscale is invisible.

**The frame decoder was yielding at the wrong moments.** `CanvasSequence`'s
second preload pass used `scheduler.yield()`, which returns control at the next
opportunity — and during a scroll there is an opportunity every frame, so the
decode ran flat out through the one moment it must not. `requestIdleCallback`
has exactly the right semantics: no idle time during an active scroll, so the
pass pauses itself. With a `medium` resize quality and a 1280px cap instead of
`high` at 1600px.

After: `/` 0 frames over 50ms, `/tidepool` 0, `/keystone` 0, `/table` 0,
`/nocturne` 0, `/meridian` 0. `/aether` still has ~17, which predates all of
this and is GSAP pinning rather than the canvas — removing its canvases changes
nothing. `/monolith` has a single 2.4s task when the WebGL scene compiles.
Both are open.

### 2. What the reference sites actually do

- **moneyincheck.org** — the page is one long editorial paragraph in a serif,
  centred, and the words *resolve as you scroll through them*. Not an entrance:
  the reader's scroll is what develops the sentence. Plus small illustrated
  glyphs set inline between words, and collage objects scattered in the margins.
- **mindrobotics.com** — headlines where individual phrases sit in coloured
  pills, alternating through the brand palette; a large flat illustration
  crossing the wordmark; a pinned isometric scene that changes state.
- **tryclico.com** — density. Every viewport carries a substantial floating
  object with a soft shadow. There is no screen that is a heading, a paragraph
  and some air.

**What this site had instead:** a heading, a paragraph and some air, on every
section of every page, in one weight and one colour. That is the whole of "they
all feel the same", and no amount of per-page technique fixes it, because the
problem is the rhythm rather than the repertoire.

### 3. Three devices, on all thirteen pages

- **`ScrubText`** — the moneyincheck device. One rAF through the governor,
  writing one opacity and one transform per word, and only when the value has
  actually moved. Continuous rather than an entrance, which is the point: the
  motion lasts as long as the reader is reading.
- **`Statement`** — one paragraph per page, set large and centred in a narrow
  measure with a lot of air, built on ScrubText. The references alternate dense
  passages with a single sentence and nothing near it; the emptiness is what
  makes the sentence land.
- **`Marked`** — headline phrases in coloured pills. No JavaScript at all. The
  phrases are marked in the content string with double brackets, so a copy
  change and an emphasis change are the same edit.

**Four things this got wrong, all caught by measuring or looking:**

1. **An unresolved opacity of 0.2 failed WCAG.** Axe failed every page carrying
   a statement on `color-contrast`, and it was right — a reader whose scroll
   happens to rest mid-paragraph is looking at text below AA. The floor is 0.56
   and a per-word lift carries the effect instead. Accessibility is not a thing
   this project trades against a look.
2. **The markers leaked.** Within an hour they were rendering as literal
   brackets on the hub's cards and going into the JSON-LD headline.
   `stripMarks()` and a test. The *first* version of that test grepped the raw
   HTML and failed all thirteen routes, because React's Flight payload is full
   of double brackets.
3. **A word span must not wrap.** "low-resolution" broke at its hyphen, and an
   inline box that breaks across two lines reports a bounding rect covering
   both — so it genuinely overlapped its neighbours and the layout suite was
   right to fail. `white-space: nowrap` per word; lines break between words.
4. **`page.screenshot({ fullPage: true })` cannot audit this site.** It resizes
   the viewport to the height of the document, which makes every
   `animation-timeline: view()` inactive and renders it at its *start*
   keyframe. A whole audit was spent on a hub that appeared to have three blank
   sections and did not. `scripts/sweep.mjs` scrolls and shoots instead.

---

## 2026-09-26 — Why two pages worked and eleven did not

**Context:** "apart from the restaurant and the chair page nothing attracts me."
That is a precise piece of feedback and it has a single structural answer.

`/table` and `/offcut` carry a substantial photograph on nearly every screen,
run to both edges, and put large type over it. Every other page put a small
element in the middle of a large flat field. A flat field with something small
in it does not read as restraint, it reads as unfinished — and no amount of
per-page technique fixes it, because the problem is the proportion of the page
that is doing something, not the repertoire.

`/halcyon` was the clearest case: three consecutive screens of black with a
diagram in them that was 12% of the width of its own canvas.

### Aurora

Three very large soft radial gradients drifting behind the content of the dark
themes. A Server Component, no JavaScript, and no `filter: blur()` — a blurred
full-viewport element is re-rasterised every frame it moves, which is the
category of thing that made the hub drop frames in the first place. A radial
gradient is soft already and paints once.

`--aura` is transparent by default and set per theme, so a theme opts in. The
light themes are untouched: on paper this reads as a stain. `/cadence`'s first
attempt used its lime accent as the dominant wash and turned the whole page
olive; the wash there is the cold blue and the lime only glances one corner.

### Scale

- `/halcyon`'s pipeline canvas went from 900×340 to 820×420 with nodes at 166px
  instead of 110. A 2.6:1 canvas at container width is a third of a
  viewport-tall pinned stage, so the stage was mostly air.
- `/cadence`'s four plates left the centred container and run to both edges.

### A new section, and it is the page's own argument

`/halcyon` now has **WaitChart**: the median pipeline's nineteen minutes drawn
as six bars, with the queue — the longest bar, and the only one that is not
work — in the accent. The page's entire argument was "which single edge in
that diagram is the reason your deploys take nineteen minutes", and it made
that argument only in prose. A proportion is not something anyone can picture
from a number.

`scaleX` from a left origin, native scroll-driven, no JavaScript. The first
version tinted the blocking row at 22% and axe failed the page: the muted
detail text over that tint measured 3.76:1. The tint is 14% and the blocking
row's detail is full foreground, which it should have been anyway.

### The rest of the lag, and one trade-off that took four attempts

`scripts/jank.mjs` again, at 4× CPU, frames over 50ms out of 225:

| route | before | after |
|---|---|---|
| `/` | 62 (worst 1325ms) | 0 |
| `/tidepool` | 21–53 | 0 |
| `/monolith` | worst **4104ms** | worst 150–470ms |
| `/aether` | 21 | 12–16 |

**`/monolith`'s four-second freeze** is a WebGL scene compiling its shaders and
uploading its geometry on the frame it first renders. Nothing makes that cheap;
what can be chosen is *when*. `SceneMount` already starts loading two viewports
early, so there is nearly always a pause before the reader arrives — it now
waits for one. A freeze during a pause is invisible where the same freeze
mid-scroll is the entire complaint. The ceiling means a reader who never stops
still gets the scene.

**The decode politeness fought the scrub quality, and I got it wrong twice.**
Making `CanvasSequence`'s fill-in pass wait for a quiet moment took `/aether`
from 51 dropped frames to 4 — and starved it enough that a phone scrubbing the
whole scene in one gesture saw seven distinct frames where the gate demands
ten. Relaxing the politeness put `/aether` straight back to 22.

They were only in tension because the scrub was depending on the *fill-in* pass
to look continuous. The greedy first pass is now every fifth frame rather than
every eighth, with concurrency bounded at six — `Promise.all` over thirty
fetch-and-decodes is its own stall, on the phone this is meant to help — and
the fill-in can then be as unhurried as it likes. Mobile passes; `/aether` sits
at 12–16, which is not zero and is honest: it has more frames than `/tidepool`
and there is simply more to decode.

### Two test traps, both the same shape

A scroll-driven animation sampled from a scroll position that was measured
*before* the page finished settling reads as an animation that does not exist.
Both the wait chart and the sparklines failed that way, and Lenis compounds it
by animating `window.scrollTo`, so a single five-thousand-pixel jump is a
request rather than a move. `walkTo()` in `tests/settle.ts` steps there in
viewport-sized hops and clamps to the foot of a document that is still growing.

---

## 2026-09-26 — Stop stamping devices on thirteen pages; finish one

**Context:** "I see this effect everywhere. From the very start I am asking to
build unique pages with different sections." That is exactly what happened, and
it is a failure mode worth naming, because I did it three times in a row.

Each round I found a device — a curtain, a cursor, grain, the aurora, a scrub
paragraph, a headline pill — and applied it to *all thirteen pages*. Each one
made the site more coherent and less various, which is precisely backwards for
a portfolio whose argument is range. A global device is cheap to ship and it
converges the site; a page-specific idea is expensive and it is the product.

**The pill is now on three pages**, not thirteen: `/table`, `/offcut` and
`/nocturne`, the pages where a coloured phrase is doing something. Elsewhere
the headline is plain and `stripMarks()` carries the content through.

### The second half of the note is the real brief

> animations and interactions are helping users experience the whole page
> scroll and convey the idea and value we offer

Every animation on this site had *decorated* content. A heading wipes, a card
tilts, a paragraph resolves — none of it told a reader anything the text had
not already said, which is why a page could carry six of them and still read as
a document with effects on it.

### /meridian: the scroll is the walk

The page is a six-day walking route. A route is a **shape** — where it climbs,
where it drops, which day is the hard one, how long you are above two and a
half thousand metres — and a shape is the one thing six paragraphs cannot
convey.

So the middle of the page is one pinned scene in which scrolling advances you
along the route at a constant speed **in kilometres**. Everything on screen is
driven by that single number:

- the altitude readout climbs and falls with the ground;
- the day counter follows the distance, so the long flat second day genuinely
  takes longer to get through than the short steep third;
- the photograph changes when you arrive somewhere new;
- the elevation profile fills in behind you.

One number driving five things is what makes it read as one event rather than
five animations firing. By the bottom a reader knows which day is the hard one
without having read that it is — which is the test of whether motion is
carrying the argument or sitting on top of it.

`RouteMap` is deleted. The schedule it carried lives on as an ordinary list
under the scene, which is where the content belongs: the scene is the
experience, the list is the text.

**It runs dark inside a paper-coloured page.** Scrimming a photograph with
cream to make white text legible turns the photograph into milk — the first
version washed all six mountains to a pale grey. The scene overrides the theme
tokens locally instead. A light page that goes dark for one long section also
has the tonal contrast the two pages people liked got from their photography.

**Reduced motion, low tier and no JS** get the same six days as a stacked list —
photograph, day, place, detail, figures — with the profile drawn complete. Not
a degradation: the same content, read rather than walked.

### Three performance findings on the way

1. **A scene must not unmount when the reader passes it.** `near` is a 200%
   margin, so a scene unmounted two viewports away and mounted again on the way
   back — paying a WebGL compile a second time and moving the document height
   every time. The mount latches now, and `visible` (not mounting) is what
   pauses the work.

2. **Mounting heavy scenes on page life rather than proximity is worse.** It
   took `/aether` from eighteen dropped frames to one and put `/monolith`'s CLS
   from 0 to **0.114**, over budget: the fallback and the scene are not the same
   height, and swapping them while the reader is looking is a visible jump.
   Mounting three viewports away keeps the swap off screen where it costs
   nothing. Gated on near *and* still, with the margin widened to 300% to give
   the pause somewhere to happen.

3. **`max-w-[30ch]` was a layout shift.** A `ch` is the width of a zero *in the
   current font*, so a 30ch column is a different width before and after the
   webfont lands: the container resizes, the text re-wraps, and everything
   below moves. `/monolith` measured CLS 0.114 and the blame landed on the
   giant hero word, which had only been pushed. In `rem` it is 0.0009.

**Still open:** `/aether` sits at 12–17 dropped frames out of 225 — it has more
sequence frames than any other route and there is simply more to decode.
`/monolith`'s WebGL compile is 3–4 seconds under headless Chromium, which has
no GPU and compiles shaders on the CPU through SwiftShader; on real hardware
this is a fraction of that, and it is measured here as a worst case rather than
as what a visitor sees.

---

## 2026-09-26 — Two more instruments: the roast, and the quarter

Following the /meridian entry above. Same question asked of each page: **what
does this business sell that only motion can explain?** Same engine —
`StickyStage`, one scalar from the scroll, several outputs written by one
callback — and deliberately no shared *appearance*, because a shared appearance
is how the site converged in the first place.

### /tidepool — the scroll is the roast

A roast log is five rows in a table, and the rows are not the point: the shape
between them is. Coffee gets *colder* for ninety seconds before it starts
getting hotter. It is green for a third of the time and only turns in the last
two minutes. First crack is an event that happens to you, not a row in a list.
A roaster knows this from standing in front of a drum for twelve minutes; this
is those twelve minutes at the speed of a scroll.

Driven by seconds-into-the-roast: the bean's colour interpolates through six
sampled stops, it swells as first crack approaches, the temperature and clock
count, the phase and its explanation change, and the curve fills in behind.

### /ledgerly — the scroll is a quarter of trading

Ledgerly's pitch is one sentence: *it tells you which week you run short,
before you get there*. Every invoicing tool charts what already happened; a
forecast is a different thing and the difference is temporal, so the argument
is made by putting the reader inside ninety days and letting them watch the
balance fall while one client sits on four thousand pounds.

**The curve is derived from the invoice list**, not authored beside it — a
chart that can disagree with the table under it is worse than no chart. Move a
payment date in `content/` and the trough moves with it. The shortfall day, the
lowest balance and the invoice everyone is waiting on are all computed, and a
test asserts the data still produces a shortfall at all, so a copy edit that
quietly removes the argument fails in CI rather than on the page.

The warning line reads as a **forecast** before the day arrives and as a fact
after it. Showing it only once the balance has already gone negative is
precisely the thing this page exists to argue against, and both phrasings are
in the HTML so a reader with no JavaScript gets the forecast — the useful half.

### The same two mistakes, again

1. **Dimming to show state failed contrast.** The "not yet sent" chips were
   `opacity: 0.38` and measured 1.78:1. That is the third time on this project
   that opacity has been reached for as a state and axe has caught it. Pending
   now looks pending with a *dashed border* and a readable colour. Opacity is
   not a state; it is a way of making text unreadable.
2. **Two inline spans that wrap overlap each other.** An inline box broken
   across two lines reports a bounding rect covering both, so the alert's
   forecast and its blocker line genuinely overlapped at 390px. Each is a
   block now. Same failure as the hyphenated word in `ScrubText`, and the
   layout suite caught both.

**Measured:** `/ledgerly` 0 frames over 50ms, LCP 1120ms, CLS 0. `/tidepool` 1
frame over 50ms, LCP 1376ms, CLS 0.0001. 219 tests green, twice.

### What is left, and the shape of it

Five of thirteen pages now carry an argument rather than an effect: `/table`
and `/offcut` through photography, `/meridian`, `/tidepool` and `/ledgerly`
through an instrument. The remaining eight each need the same question answered
before any code is written:

- `/halcyon` — the pipeline actually running, not a diagram of one
- `/cadence` — a week of the timetable filling up
- `/keystone` — walking the house room by room, area accumulating
- `/nocturne` — one night, doors to curfew
- `/aether`, `/monolith`, `/verso` — the scrub, the clock and the specimen are
  already the argument; their *supporting* sections are the static ones
- `/` — the hub is a list of the twelve, and should probably behave like one

---

## 2026-09-27 — A type scale per page, and the last shared section removed

**Context:** "Why does almost every page have very big text and a similar
header? Not a single section should be used in another page."

Both halves are accurate and they have one cause. Thirteen pages inherited a
single fluid scale — the same 40-to-160px display range, the same weight, the
same tracking — and the same section skeleton: eyebrow, heading at `--text-2xl`,
a paragraph in the prose measure. Arrange those differently all you like and
they still read as thirteen instances of a template, because **the scale is the
voice** and every page was speaking in the same one.

### The scale moves per theme

A real foundry sets its own name at 190px. A real invoicing product does not
set anything at 160px. So `--text-2xl`, `--text-3xl`, `--text-4xl`, plus a
display weight and tracking, are now declared per theme:

| | display max | weight | character |
|---|---|---|---|
| `/verso` | 186px | 400 | the largest — the product is the letterform |
| `/nocturne` | 170px | 600 | a flyposted wall; the tightest tracking |
| `/cadence` | 136px | 700 | the heaviest |
| `/aether` | 128px | 400 | a drop poster |
| `/table` | 118px | 400 | editorial and warm |
| `/tidepool` | 100px | 400 | magazine |
| `/meridian` | 90px | 400 | a reference document |
| `/keystone` | 78px | 400 | a printed brochure; never shouts at a buyer |
| `/offcut` | 78px | 400 | modest by conviction |
| `/monolith` | 70px | 400 | the smallest: an object machined to a micron does not shout |
| `/halcyon` | 62px | 500 | developer tools do not use 160px headlines |
| `/ledgerly` | 56px | 500 | small, dense, businesslike |

Every phone minimum stays under 48px, which `tests/layout.spec.ts` enforces.
`tests/chrome.spec.ts` now also asserts **no two pages resolve to the same
scale**, on the computed pixel values rather than the clamp expressions — two
themes could write different clamps that land on the same number, and that
would still be two pages that look alike.

### Two things the weight change broke, and a gate for both

1. **`/verso` pulled its variable font onto the critical path.** Asking for
   weight 500 made every heading request a weight only the 400–900 variable
   file can supply, so it downloaded immediately — precisely what the static
   400 face exists to prevent (2026-09-22). Verso's voice is size, not weight.
2. **Unthemed pages got a synthetic bold.** The fallback was 500 and most
   routes load their display face at one weight, so the hub, `/about` and
   `/colophon` asked for a weight they did not have and the browser smeared
   the outline to make one. The fallback is 400; a theme raises it only when
   its font actually ships the weight.

There is now a test that resolves each themed route's `h1` weight against the
faces that route actually loaded, so neither can come back quietly.

### The shared statement block is gone

`components/ui/Statement.tsx` is deleted. It was the clearest example of the
thing being complained about: one centred paragraph, identical, on all
thirteen. What replaced it:

- **`/halcyon` — `Readout`.** The paragraph prints as terminal output, line by
  line, left to right, with a block cursor that only blinks once the output has
  finished. The only device of its kind here, on the only page about a
  command-line tool.
- **`/monolith` — `Tighten`.** One line that begins impossibly loose and closes
  to exactly its resting fit as you scroll. On a page about a tolerance no hand
  can feel, the type doing the same thing is the argument in the only register
  that page has. Deliberately *one* element: `letter-spacing` is not
  compositable, and one re-layout of one line per frame is affordable where
  forty words would not be — which is exactly why `ScrubText` animates opacity.
- **`/verso` — `SizeRamp`.** Seven sizes of one face, each showing the amount
  of text that size is *for*: a paragraph at 12pt, one word at 120. The
  tracking printed beside each line is the value it is actually set with, and
  it goes negative by the bottom because large type needs it to. It also
  restored the page length the deleted block had been providing.
- **`/table`** a full-bleed band, type large and ranged left; **`/keystone`** a
  brochure pull-quote with a hanging mark; **`/` the hub** keeps the centred
  form it started as. Seven other pages lost it outright — the ones whose
  argument is now carried by an instrument, and the two that were already
  working.

`ScrubText` survives as a *mechanism* in four of those, which is the
distinction worth keeping: sharing an engine is fine, shipping the same section
is not.

**Also:** `ScrubText`'s unresolved floor went from 0.56 to 0.68. 0.56 held only
while every statement was set at `--text-xl`, where WCAG's large-text 3:1
threshold applies; the moment one was set smaller — Keystone's pull-quote — the
4.5:1 rule applied and it failed again. The floor is set for the small case,
because that is the one that has to hold.

221 tests green.

---

## 2026-09-27 — The hub becomes an index, and the curtain goes

**1. The line that swept up the screen on every load was the curtain.** Its
panel was `var(--bg)` translating up over a page that is also `var(--bg)`, so
the only thing it ever rendered was the accent hairline on its own bottom edge.
A transition whose sole visible output is its own artefact is not a transition.
Deleted, with its three tests.

**2. The blurry card.** `will-change: transform` and `transform-style:
preserve-3d` both promote an element to its own compositor layer, and a
promoted layer is rasterised **once** at its untransformed size and then
resampled by the GPU for every frame of the rotation. That is why text and
one-pixel borders go soft on every tilt card on the internet, and it was why
they went soft here. Both removed: the browser re-rasterises as the transform
changes, which costs a little paint on a handful of cards under a pointer and
is worth it. The tilt is 4° rather than 6° for the same reason — the softness a
3D rotation cannot avoid scales with the angle. `TiltCard` now lives on
`/ledgerly`'s bento, the one grid of cards still worth tilting.

**3. The hub.** It had a grid of five and a grid of seven, both the same card:
two thirds of the repetition on the one page whose entire job is to show range.
Both are gone, replaced by a single index of twelve set large, where pointing
at a line brings that page's own work up beside the cursor and takes the others
back. It is a shape that appears nowhere else on the site.

The previews are screenshots of each page's **signature**, not of its hero.
Twelve pictures of twelve headings would tell a visitor nothing; a picture of
the roast, the clock, the cash-flow curve and the poster wall is the argument
the hub is trying to make. `scripts/hub-previews.mjs` regenerates them from the
running site — so they can go stale, and the credits entry says to re-run it.

A touch device has no cursor for a preview to follow, so it gets the same
twelve pictures **inline**. That is the default state; hiding them is what the
hover query does. `tests/hub-touch.spec.ts` exists as its own file because a
device profile cannot be `test.use`d inside a `describe` — it forces a new
worker — and building the context by hand inside a test launches a whole extra
browser, which timed out under six parallel workers while passing alone.

**A fourth guard on opacity-as-state.** The dimmed sibling names are now
checked for AA contrast at their display size. Of the first four times I
reached for opacity to express state on this project, three shipped below the
threshold and axe caught them: `ScrubText` at 0.2, the cash-flow chips at 0.38,
and the statement floor again at 0.56 once it was set below large-text size.

---

## 2026-09-27 — The hub's first two sections

**1. The hero asserted the site's thesis; now it demonstrates it.**

"Twelve landing pages. Twelve techniques." was a sentence. Under it there is
now a now-showing board that names each page in turn — and **every change uses
a different transition**, one per page: a rise, a wipe right, a split, a fall,
a type-on, a scale, a skew, a wipe left, a flip, a flicker, a slide, and one
that closes its tracking. A reader has seen twelve distinct pieces of motion
before they have scrolled once, which is the only honest way for a page about
range to open, and a test asserts all twelve fire and all twelve rows show.

**The first version put the cycling word inside the `h1` and it was wrong
twice over.** It broke the sentence's grammar the moment a technique was not a
plural noun — "Twelve a walk." — and it set the headline's line width to the
longest name in the list, so "Image-sequence canvas scrub" at display size
pushed the rest of the headline off the screen. The heading is the LCP element
and has no business changing; the board is its sibling.

All twelve rows share one grid cell, so the block is as tall as the tallest and
nothing below it moves. It is `aria-hidden` and governed like every other scene
here — it does not run while it is off screen, which is also why its test has
to scroll to it first.

**2. The statement paragraph became the page measuring itself.**

The section was one centred sentence saying that everything here holds a
performance budget. Anyone can write that sentence. It now draws the reader's
own last four seconds of **real frame times**, on their device, with the shader
above still running, and prints the worst of them next to the figures CI
enforces. A claim and its check in the same place.

It is also the one number on this site that can embarrass me, which is rather
the point of publishing it. Under reduced motion or on a low-tier device the
canvas is not drawn and the CI figures stand alone — the same claim without the
demonstration.

Two details: the governor's first delta after a pause is the pause itself and
charting it would be a lie, so anything over a second is dropped; and the bar
width scales to what has actually been recorded, or the strip sits a third
empty for four seconds while the buffer fills.

**Cost:** the hub went from 0 to 4 frames over 50ms out of 225 at 4× CPU, which
is the canvas, and LCP is unchanged at 1244ms with CLS 0. Worth it for the only
section on the site that proves something instead of saying it.

**Also:** the old "Measured, not claimed" strip is gone. Its four figures now
sit inside the live chart, beside the reader's own, which is the only place a
claim and its check belong; what is left is the two links it also carried.

---

## 2026-09-27 — The hub's first two sections, again: footage and a trace

Two rounds of clever-but-plain. A cycling monospace line and a bar chart are
both *ideas*; neither is a thing anyone would call attractive. The note was
"use some nice footage", and the footage was sitting right there.

**1. The hero is the work, running.** `scripts/hub-reel.mjs` drives each of the
twelve pages, records its signature section scrolling at a steady rate, and
concatenates twelve two-and-a-half-second takes into one file. Thirty seconds
of the actual scenes — the shoe turning, the roast darkening, the cash-flow
line falling — with a caption naming whichever one is on screen. No stock, no
third-party footage: the site filmed itself. 1.6MB webm, 2.3MB mp4.

- **One file, not twelve.** Twelve clips swapped into a `<video>` is twelve
  chances to stall on a cut. Which page is showing is `currentTime` divided by
  the segment length, read from the video's own `duration` rather than
  hard-coded, so re-encoding at a different length cannot desynchronise the
  caption from the picture.
- **`preload="none"`, and it does not start until the hero is on screen.** A
  reader who lands and leaves pays nothing. LCP is the poster frame.
- **Under reduced motion no video is requested at all** — the poster, and a
  test that asserts the request never happens, because shipping two megabytes
  of film to someone who asked for stillness is worse than the animation.
- **It is beside the type, not behind it.** The full-bleed version needed a
  scrim strong enough to keep the headline legible, which made the film a grey
  smudge: a hero built on footage nobody can see is the shader problem again
  with a bigger download.
- The takes are cropped 60px off the top, because every one of them had this
  site's own back-to-hub chip in the corner and a showreel should not be
  twelve shots of its own navigation.
- `/monolith`'s first take was three seconds of caption text: its WebGL scene
  had not finished compiling when the take began. The retake waits for every
  `[data-scene]` to report `ready` rather than for a timer.

**2. The frame chart is a trace, not two hundred bars.** Same measurement,
drawn as a smoothed line with a gradient under it and a lit head at the newest
sample. Frame times are noisy by nature and a bar chart of the noise reads as a
devtools panel; a three-sample mean reads as an instrument. The shader field
moved here from the hero, which is the right pairing — a generative field
behind a live measurement, both being computed while you look at them.

**Cost:** the hub is back to **0 frames over 50ms** out of 225 at 4× CPU (the
shader is no longer in the hero, and a `<video>` is cheaper than a fragment
shader), LCP 1316ms, CLS 0. 226 tests green.

**Removed:** the cycling word-board. Twelve ways of swapping a line of
monospace is a worse argument than twelve seconds of the scenes themselves.

## 2026-09-29 — Two more verticals, and two different ways to put a video on a scroll

**Context.** The ask was more verticals, with scroll-driven *video* and no
section reused from an existing page. Nine templates already shared one
renderer by design — a vertical exists to be adopted, so a common shape is the
point. That argument does not extend to the *technique*: two new pages that
both scrubbed a clip would be one page twice.

**Decision.** `/wheelhouse` (studio pottery) and `/quoin` (letterpress) take
opposite ends of the same idea.

- **Wheelhouse seeks.** Scroll position maps to an absolute `currentTime`:
  halfway down the section is the frame from halfway through the take. A
  potter centring clay is a process with a beginning and an end, and the
  reader is scrubbing a recording of it.
- **Quoin plays.** Scroll *velocity* maps to `playbackRate`. The film runs
  forward the whole time and the reader controls the speed; stop scrolling and
  the machine stops mid-cycle. A press has no "halfway" — it has a speed, and
  standing at one and working the treadle is the thing the page is selling.

A scrub cannot stop mid-cycle, because a scrub has no notion of speed. That is
the distinction, and it is why both exist.

**What the encodes cost.** Seeking needs every frame to be a keyframe
(`-g 1 -keyint_min 1 -sc_threshold 0`, `scripts/scrub-video.mjs`), which is
roughly 3× the bitrate of a normal encode — 1.2MB for eleven seconds at 12fps.
Quoin needs no such thing: `playbackRate` is a hint to the decoder and a normal
GOP is fine, so `/quoin` ships a 533KB mp4 and a 693KB webm at full frame rate.
The technique chose the encode, not the other way round.

**Three bugs worth keeping.**

1. *The governor skips; it does not stop.* `register(…, { element })` skips an
   offscreen callback — correct for a canvas, which stops drawing. A `<video>`
   left playing keeps decoding off the bottom of the screen with nothing left
   to pause it, because the frame that would have paused it never runs. Scroll
   past `/quoin`'s press quickly and it ran forever. Fixed with an
   IntersectionObserver in the component that pauses on exit. Any future
   `<video>`, `<audio>` or Web Animation driven through the governor needs the
   same: the gate is a skip, not a teardown.
2. *A scrub's own correctness makes it unmeasurable.* `tests/wheelhouse.spec.ts`
   first read 4.37s of seek drift, which was the component re-seeking to the
   scroll's latest position on `seeked` — doing its job. The encode has to be
   measured on a detached `<video>` the page is not driving.
3. *Contrast is a ratio between two colours; you cannot decide it by looking at
   one.* The label on each paper stock was picked first by **weight**
   (`gsm === 540`) — not a colour — giving 4.41:1 on the terracotta board. The
   obvious repair, a luminance threshold, is also wrong: that stock sits at
   0.22, below any sensible line, so it gets white at 3.48:1 — worse than the
   bug. Mid-tone grounds are exactly where a threshold has to guess and exactly
   where guessing fails. `inkFor()` now computes both ratios and takes the
   larger, and `tests/quoin.spec.ts` measures the computed style of every
   sheet rather than trusting the rule. Fifth opacity-or-guess contrast
   incident; the pattern is always the same, which is assuming a colour
   relationship instead of computing it.

**Measured** (4× CPU throttle, 1440×900): `/quoin` LCP 1212ms, CLS 0, 0 frames
over 50ms, 0 long tasks. `/wheelhouse` LCP 1340ms, CLS 0, 0 frames over 50ms.

## 2026-09-30 — Three WebGL pages, and three different things to put on a GPU

**Context.** The ask was three more verticals built on three.js, with
"trending" motion graphics and no section repeated from an existing page.
/monolith already demonstrates React Three Fiber, so three more pages of
WebGL had an obvious failure mode: four pages that are all *a lit object
turning*, which is one page shown four times.

**Decision.** The three are separated by **what they ask the GPU to
rasterise**, which is the deepest axis available and the one a reader can see
without being told.

| Page | Primitive | Loop | Cost centre |
|---|---|---|---|
| /monolith (existing) | Lit meshes, PBR, environment | `demand` | Shader compile |
| **/murmur** | 40,000 additive **points** | `always` while visible | Fill rate |
| **/sillage** | **Nothing** — a raymarched distance field | `always` while visible | Fill rate × steps |
| **/cairn** | One displaced plane, drawn as **lines** | `demand` | Vertex count |

Each trade was chosen for its technique rather than the other way round. A
drone show *is* a point cloud, so /murmur renders its product rather than a
picture of it. A fragrance is three materials that merge into something with
no seam, which is a smooth union of three spheres — at k = 0.3 you can see
three objects touching and at k = 1.55 there is one surface, and the scroll
moves k. A survey's deliverable is a contour drawing, so /cairn draws
contours and not a shaded render, which is also the honest argument: contour
spacing tells you slope and a shaded render hides it.

**Morphing happens in the shader, never on the CPU.** /murmur bakes its three
formations as three attributes and mixes between them in the vertex shader.
Morphing forty thousand points on the CPU means rewriting a 480 KB buffer and
re-uploading it every frame; in the shader it is one float. The positions are
computed once, at mount, and never touched again. The per-aircraft `aSeed`
stagger is what makes the fleet read as a fleet — without it forty thousand
points move as one rigid body and it looks like a rotating mesh.

**Five bugs worth keeping.**

1. *`String.replace` replaces one occurrence.* /cairn substitutes its contour
   interval into the fragment shader from the scene's own constants. The
   first occurrence of the token was in a **comment**, so the comment got the
   value and the code kept the token: `ERROR: 'CONTOUR_UNITS' : undeclared
   identifier`. The page was black for three builds.
2. *A backtick in a GLSL comment ends the template literal.* Writing
   ``every integer of `g` `` inside a `/* glsl */` template closed the string
   and the build failed with "Expected a semicolon" pointing at a comment.
3. *A failed shader is indistinguishable from a working one, from the DOM.*
   The host still reads `data-scene-state="ready"`, the canvas is still
   1440×900, `onCreated` still fires. Only the pixels differ. `tests/webgl-pages.spec.ts`
   therefore counts **distinct colours in a real screenshot** — and it has to
   be a screenshot, because a WebGL canvas without `preserveDrawingBuffer`
   reads back pure black through `drawImage`, which cost an hour of chasing a
   bug that was not there.
4. *Raymarch the pixels that could hit something.* /sillage marched every
   pixel on the screen and measured 77 long tasks and a 217 ms worst frame at
   4× CPU. One ray/bounding-sphere test before the loop — one dot product —
   took that to **zero**, because roughly three quarters of the frame is
   empty paper.
5. *Antialiasing twice is antialiasing once, at four times the price.* Every
   line in /cairn is already antialiased analytically by the `fwidth` divide,
   and MSAA on top of that bought nothing visible and cost eleven long
   frames. Also: `fwidth` must be floored before dividing, or flat ground
   gives 0 → NaN → black.

**Sections.** Twelve new ones, none with a counterpart elsewhere: a scale
site plan with a north mark and a bar scale; a cue stack **spaced by its own
timecode**, with a draughtsman's broken-axis zig-zag where an eighteen-minute
wait would otherwise be four times the height of everything else; vertical
instrument gauges where one of the four is a floor and is hatched the other
way; prices as points on one axis instead of a table; a fragrance pyramid
drawn at its **true** proportions rather than the three equal bands every
perfume house prints; a multi-series decay chart whose x axis is real time,
so the unevenly-spaced samples land where they fall; a book index with leader
dots; an error budget set as a **displayed equation** — the only one on the
site — whose total is computed from the terms rather than typed beside them;
and an isometric layer stack.

**Measured** (4× CPU throttle, 1440×900): LCP 1260 ms / 1384 ms / 1440 ms and
CLS 0 on /murmur, /sillage and /cairn. Scroll is clean on all three apart
from the single shader-compile frame each scene pays on first approach
(~170–280 ms), which `useQuietOnce` already places inside a pause. /monolith's
equivalent was 4104 ms before that mechanism existed.

**Test-suite flakes this surfaced.** Three more WebGL pages made the suite
heavy enough to expose two latent `waitForTimeout` waits in
`tests/wheelhouse.spec.ts` — both were waiting a flat 300–400 ms for Lenis to
finish animating `window.scrollTo`, and both read the *end* of an animation
as its start under load. Replaced with a wait on the actual scroll position.
This is the same lesson as 2026-09-26 and the reason `tests/settle.ts`
exists: wait for the condition, never for a number of milliseconds.

## 2026-09-30 — /sillage deleted; /coldset, and one drawing with four control panels

**Context.** /sillage was rejected, and the note that came with it identified
three things that were true of all three new pages, not just that one:

1. **The heroes were the same hero.** Eyebrow chip → huge headline → sub →
   pill CTA, three times. Individually defensible, together a template.
2. **Nothing breathed.** `--spacing-section` is already generous, but all
   three pages hand-rolled tight padding (`pb-10`, `pt-[clamp(3rem,…)]`)
   around their hero and scene blocks and never used it, so one section ended
   and the next began.
3. **One interactive element per page, and the rest is a poster.** Every
   "interaction" was the scroll. Nothing could be touched.

The third is the real one. A scroll-driven scene is a film you can rewind; it
is not the reader doing anything.

**Decision.** /sillage is deleted rather than patched — a distance field of
three merging spheres is a nice object and a thin page — and replaced with
**/coldset**, a steel bicycle frame builder, chosen because a bespoke frame
is the clearest trade on the site where *the product does not exist until it
is configured*. There is no photograph to take. There are seven numbers.

**The structural idea: one drawing, four control panels.** `frame.ts` turns a
geometry into points — bottom bracket at the origin, x forward, y up, which
is how every geometry table on earth is quoted — and `FrameDrawing.tsx`
renders it as a pure function with no state. Four sections then drive the
same component:

| Section | Control | What it changes |
|---|---|---|
| Fit | two sliders (height, inside leg) | the frame's **size** |
| Geometry | three sliders + four presets | the frame's **shape**, and a trail readout and handling plot |
| Tube set | four buttons | the **wall**, in section, drawn to scale |
| Paint | six swatches + a toggle | the **finish** |

The reader meets the same object four times and is taught to read it a
different way each time. That is cheaper than four bespoke sections *and*
better, because it is what a builder's own drawing does.

**Every control is a native input.** `input[type=range]` and `button`, themed
with `accent-color` — one line. That buys keyboard stepping, focus rings,
touch, 200% zoom, screen-reader value announcement and correct behaviour
before hydration, none of which a div with a pointer listener has.
`tests/coldset.spec.ts` asserts the keyboard path and renders the whole page
with JavaScript disabled.

**The WebGL scene is the mitre, and it is a formula rather than a model.** A
tube of radius r meeting a cylinder of radius R at angle θ ends on a saddle
curve with a closed form, so the geometry uploaded to the GPU is a **flat
plane** whose uv is (φ, distance along the tube) and the vertex shader puts
every vertex where the equation says. The brazed fillet is one more term in
the same expression — a multiplier on r decaying with distance from the cut —
so it sits exactly on the joint at any angle instead of being a second object
placed on top of one. Fourth WebGL technique on the site and the first where
the geometry is the subject rather than the medium.

**Bugs worth keeping.**

1. *The fit formula produced bicycles nobody could ride.* Reach came out at
   498–543 mm across the slider's range where a road frame is 360–410. The
   coefficient was unanchored: `330 + torso × 2.05`. It is now anchored on a
   real frame — 385 mm at a 94 cm torso — and moves 1.6 mm per centimetre.
   The drawing had been showing this the whole time and I had been reading
   the readouts. `tests/coldset.spec.ts` now walks the whole slider range and
   asserts every frame it can produce is one a builder would make.
2. *Open tubes need `DoubleSide`.* Both tubes are open at the ends, because
   tubes are. With back faces culled you saw the background through them and
   each read as a bent sheet. Drawn double-sided, the inside wall needs
   `gl_FrontFacing` to turn its normal round or it lights as if it were the
   outside.
3. *`getByLabel` matched the control and the picture it drives.* The frame's
   accessible name says "a 73 degree head angle, 388 millimetre reach…" —
   correctly — so six tests resolved two elements. Addressed by role.
4. *A regex that deleted more than it was asked to.* Removing the /sillage
   blocks from `content/types.ts` with a non-greedy match up to the
   /wheelhouse anchor also ate /cairn's three blocks, which sat between them.
   Caught by `tsc`, but a reminder that a lookahead anchor is not a fence.

**Breathing space** is fixed at the token: `.theme-coldset` sets
`--spacing-section: clamp(7rem, 17vh, 13rem)`, and the page uses `<Section>`
everywhere instead of hand-rolling padding.

**Measured** (4× CPU throttle, 1440×900): /coldset LCP 1388 ms, CLS 0, zero
frames over 50 ms, zero long tasks. 311 tests pass.

## 2026-09-30 — Motion on /coldset, and a recording instead of a contact sheet

**Context.** The note back on /coldset was that there were no interactions,
no animations, no motion graphics and no scroll animation, and that it was
worse than what came before. Two separate things were true at once.

**The first is that I had made the work impossible to judge.** Three rounds
of review were conducted on **contact sheets of static screenshots**, which
cannot show a single frame of motion by construction. A scrubbed WebGL
scene, a morph and a counter all look identical to a still of a finished
page. `scripts/walkthrough.mjs` now records a real browser scrolling a real
build and clicking the page's own controls, and encodes it to MP4. Any
review of an animated page gets the recording; the contact sheet is for
layout only.

**The second is that the criticism was substantially right anyway.** What
/coldset actually had was five *controls* and one scrubbed scene. Controls
are interaction, but they are not motion design: every value snapped, the
hero did one CSS stroke-in on load that a reader misses by scrolling in the
first second, and between the benches the page did not move at all.

**Decision — the hero is now the mechanism.** `HeroBuild.tsx` pins the hero
and assembles the frame from the scroll: seven tubes arrive from seven
directions and draw themselves in, in the order a frame goes together in a
jig (rear triangle, then main triangle), the wheels fade up and rotate, the
seat post and saddle land, and the shop's four figures count from zero. It
runs backwards when you scroll up. It cannot be missed, because it is the
first thing on the page and it is tied to the thing every reader does first.

**Presets morph rather than snap.** Pressing "Touring" now tweens the head
angle, reach and chainstay with GSAP over 0.7 s, and because the drawing,
the trail, the wheelbase, the handling dot and the sentence under it are all
pure functions of those three numbers, one tween animates all of them with
no second source of truth. Dragging a slider stays instant — direct
manipulation must never lag the thumb — so the tween is only where the
reader asked for a jump rather than made one.

**Wheels needed spokes.** They were plain circles, and a circle cannot be
seen to rotate. This is the whole reason the rotation reads at all, and it
is the kind of thing that is obvious in a recording and invisible in a
still.

**Two bugs worth keeping.**

1. *A motion feature that breaks the page for the readers it is supposed to
   protect.* `useReducedMotionPref` is false on the first render and becomes
   true once the preference is read, so the build painted one frame before
   the component learned it should not have — leaving a reduced-motion
   reader a permanently half-assembled bicycle with the counters stopped at
   zero. The effect now has a `reset()` that puts every node back exactly as
   the server sent it, and `tests/coldset.spec.ts` asserts that nothing in
   the hero is faded under `prefers-reduced-motion: reduce`. This is the
   worst class of motion bug: invisible unless you test with the preference
   set, and it degrades the page for exactly the people the rule exists for.
2. *Fifteen `querySelector` calls per scroll frame.* The first version of
   `paint()` looked up every node it touched, every frame, for nodes that
   never change — four frames over 50 ms at 4× CPU for nothing. Resolved
   once into a `Nodes` record at mount. Same class as the `getBBox()` call
   that was in the wheel rotation before it: asking the DOM a question whose
   answer cannot change.

**Measured after the motion pass** (4× CPU throttle, 1440×900): /coldset LCP
1456 ms, CLS 0.0002, zero frames over 50 ms, zero long tasks — the pinned
hero costs nothing once the node lookups are hoisted. 313 tests pass, twice.

---

## 2026-10-07 — The hub becomes a film

The framed showreel, the shader field behind the budget, and the plain links
section are gone. In their place, one WebGL scene (`components/scenes/hub/`)
sits fixed behind the hub's first three sections and reads their scroll: the
hero is its opening shot, two beat titles carry it through the reel coming
apart into seventeen screens, the screens swoop into a lit hall with the five
brand experiences on plinths in the aisle, and it ends on the reader's own
frame times beside the budget. Three new sections follow it: the five
disciplines with their measured numbers, a marquee of every technique, and a
closing call to action. All copy is in `content/hub.ts`.

It was prototyped as standalone HTML first (raw/design-demo, gitignored)
after two rounds of CSS direction sketches were rejected as not the standard
the hub exists to show.

**The brief said the hub should be the least animated page.** That stopped
being true when the reel replaced the heading (2026-09-27); this finishes the
argument. The film is the hub's one heavy technique and the new sections use
only the existing primitives (Reveal, SplitLines, ScrubText, Marquee,
Magnetic), so the two-technique rule holds: film, and kinetic type.

**What it took to make it playable.** The prototype ran at 100% CPU on an
integrated Radeon driving a 1440p monitor. Every one of these was measured:

1. *Render to a pixel budget, not the screen.* 2.3M pixels on a high tier,
   0.95M on mid, with a contrast-adaptive sharpen for what is upscaled, and
   the scale walks down (then the mirror's rate, then the mirror, then bloom)
   on measured frame times.
2. *Instance everything repeated.* Seventeen screens with a six-group box
   material were ~100 draw calls per pass, three passes a frame. Now two.
3. *No depth-of-field pass.* BokehPass re-renders the scene for depth. The
   screens sample their own mip chain with a bias instead, which is free.
4. *Never toggle a light's `visible`.* It changes the light count and every
   lit material recompiles — 79 ms and 29 ms stalls, measured. Intensity
   only. And every shader compiles before the first frame (`compileAsync`),
   because a material that first appears mid-scroll compiles on that frame.
5. *60fps while anything moves, 30 at rest.* The H.264 reel (hardware
   decoded where VP9 often is not) pauses once it is off every screen.

**It starts on intent, not on load.** Started after `load` + idle, the
mobile profile measured TBT 1021 ms and LCP 2559 ms — three.js parsing,
image decodes and texture uploads landing inside the measured window. The
film now loads on the first pointer move, scroll, touch or key, and its setup
yields between steps (images decoded off-thread, each texture uploaded in its
own task) so the input that starts it is not queued behind it. On a desktop
the pointer moves within a second of arriving; on a phone, the first scroll
starts it. The page is complete without it.

**Measured** (`pnpm perf:local`, mobile, 4× CPU, median of 3): `/` LCP
2381 ms, TBT 81 ms, CLS 0.000, Performance 97, Accessibility 100, SEO 100.
`tests/hub-film.spec.ts` samples the film rather than checking it exists:
nothing heavy before intent, frames advancing and differing, the caption
following the reel's clock, a hovered screen in the hall that navigates when
clicked, and no canvas or film bytes under reduced motion.

---

## 2026-10-13 — The scroll answered late, three times over

Reported as "not smooth" and "my scroll is not controlling it". Profiled on
the reporter's own machine (Ryzen 5 5500U, integrated Radeon, 2560 px wide
window) in real Chrome: the hub held 60 fps and the renderer's main thread was
16% busy, so it was not jank. It was **latency**, stacked:

1. **Lenis at its default lerp of 0.1.** One 100 px wheel notch reached 90% of
   its travel after 380 ms and settled after ~700 ms. Now `lerp: 0.2`
   (`lib/motion/provider.tsx`): 90% at ~200 ms, settled at ~350 ms.
2. **A scrub on top of Lenis.** Every pinned scene set its own ScrollTrigger
   catch-up of 0.25–0.9 s, applied to a scroll Lenis had already smoothed.
   `StickyStage` now caps it at 0.2 s wherever Lenis runs; on a low-tier
   device with no Lenis the authored value stays, because there it is the
   only smoothing.
3. **The hub film's camera damping** (`1 - exp(-dt * 5)`, ~460 ms to 90%) was
   a third smoothing. Now `dt * 13`; the pointer parallax that shifted the
   view mid-scroll is roughly halved.

And **the film was too long**: 124 wheel notches to cross it, 216 for the hub.
The beats and hall now take 640 svh instead of 1,120 svh — 65 notches across
the film, 158 for the page, the same 3D journey.

Two per-frame costs went with it: `backdrop-filter` on the fixed nav and on
the film's lower third. A blur over a canvas that changes every frame is
recomputed every frame; both are near-opaque backgrounds now.

Measured after: 60 fps (p95 17 ms) while wheeling continuously through the
film; `/` LCP 2038 ms, TBT 112 ms, CLS 0, Performance 98 (mobile, 4× CPU,
median of 3, nothing else running — with the film open in another tab the
same run read LCP 2568 ms, which is the machine, not the page). 316 e2e
tests pass, every pinned scene on every route included.

---

## 2026-10-19 — Every page opened on its last section

Reported as "when I click on any page I land at the very end of it". Reproduced
on production: from the hub's index (scrollY 14,000), clicking Aether arrived
at scrollY 4,677 of 5,804 and then rewound to the top over ~1.3 s, running the
page's pinned scenes backwards on the way.

**Two causes, both shared.**

1. `html { scroll-behavior: smooth }` was in force whenever Lenis was idle
   (Lenis only overrides it while *it* is scrolling). Next.js moves a new page
   to its top on navigation; with native smooth scrolling on, that jump became
   a scroll *animation* from the old position, clamped to the new page's
   bottom. Fixed where Next.js documents it: `data-scroll-behavior="smooth"` on
   `<html>`, which has Next switch the smoothing off while it changes route —
   this also covers visitors with no Lenis. And `html.lenis` is now
   `scroll-behavior: auto` outright: where Lenis runs, it owns all smoothing.
   Lenis `anchors: true` keeps in-page links ("Watch the film") gliding.
2. **Lenis outlives the route.** It lives in the root layout, so a click made
   while it was still gliding carried that glide — towards the old page's
   target — onto the new page. `MotionProvider` now resets it on every route
   change: a new page starts at its top immediately; a back/forward traversal
   adopts the position history restored instead of gliding to it.

`tests/navigation.spec.ts` drives this with real wheel input (so Lenis is the
thing scrolling) and samples scrollY on every frame after arrival — the final
position was always 0, the bug was every frame on the way there. Against the
old production build it fails exactly as reported ("opened at 5031px and
rewound"; "the previous page's glide continued on the new one"); against the
fix it passes, including clicking mid-glide, the experience back-pill to the
hub, and back returning to where the reader left the hub. 320 e2e pass.

Load cost: none. A/B on the same machine, same session, mobile profile, 4×
CPU, median of 3 — production's commit (b71281b) LCP 2567 ms / TBT 99 ms;
with this fix LCP 2490 ms / TBT 95 ms. Both read ~2.5 s locally that day
(production's own code included); the same code measured 1972 ms on Vercel.
Nothing in the fix runs before first paint.

---

## 2026-10-31 — /monolith: link every shader before the first frame

Production audit (GPU Chromium, desktop): /monolith INP 856 ms, one click taking
1560 ms. A CPU profile put it all in `getProgramInfoLog` — the first render
linked ten shader programs synchronously (2.2 s, one of them 1.06 s) and
`compileAsync` was never called, so `KHR_parallel_shader_compile` sat unused.

`ClockTurnScene` now calls `gl.compileAsync(scene, camera)` from inside the
Canvas at mount, keeps `frameloop="never"` until it resolves, and only then
calls `onReady`. The compile happens in SceneMount's quiet window, not on the
reader's first arrival at the stage.

Measured against the same build served locally, GPU, desktop, 4 runs: INP
856 ms -> 64 ms (worst run 128 ms); worst single interaction 1560 ms -> 72 ms.
The render is pixel-identical to production. One ~1.2 s task remains at about
1.4 s after load (the first link, before any scroll); mobile profile not
re-measured. Hub has the same class of problem and is not fixed by this.

---

## 2026-11-04 — Hub: compile against the targets the film draws to

Follow-on to 2026-10-31. Production hub, GPU Chromium, desktop: INP 728 ms, first
click 592-1500 ms. Profile: all of it `getProgramInfoLog` — 20 synchronous shader
links, 2.4 s, the longest 861 ms. The film already called `compileAsync`, so the
programs were being compiled; they were being compiled **wrong**.

A program's cache key records the output colour space, tone mapping and which
attributes the geometry has. Three mismatches, found by diffing
`renderer.info.programs` cache keys before and after the first frame:

1. `compileAsync` ran against the canvas (tone-mapped sRGB); the composer draws
   into a linear render target. Every scene program (27) was built a second time
   on the first real frame, and the bloom, grade and output passes were never
   compiled ahead at all. Now compiled with the composer's target set, and the
   pass materials compiled from a scene built from `composer.passes`.
2. PMREM's two prefilter shaders (GGX convolution 0.7-0.9 s, Gaussian blur) link
   inside `fromScene`. Now allocated early via PMREMGenerator's private
   `_allocateTargets` and compiled in parallel against its own target. Pinned to
   three 0.186; if the internals move it does nothing and fromScene compiles as
   before.
3. Warm-up geometry must match what three draws with: position only, no normals
   (`vertexNormals` is a cache-key bit; `PlaneGeometry` has them, PMREM's planes
   and `FullScreenQuad` do not). A bare `BufferGeometry` fails the other way
   (`hasPositionAttribute`). `warmGeometry()` in film-engine.ts.

Measured on the same production build served locally, GPU, desktop: slow links
20 / 2444 ms / longest 861 ms -> 4 / 134 ms / longest 38 ms, none in a render
frame. INP (5 runs) 728 ms -> 96 ms median, worst run 272 ms; first-click
diagnostic 592 ms -> 128-152 ms. Screenshot of the film mid-scroll matches
production. Mobile profile and low-end GPUs not re-measured.
