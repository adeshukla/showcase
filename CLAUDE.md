# CLAUDE.md — DevStash Motion Lab

Agent contract for this repository. Read this file first, every session. It is the
short version; `docs/` holds the detail. When this file and a doc disagree, this
file wins and the doc gets fixed.

---

## 1. What this repo is

**DevStash Motion Lab** — one Next.js application that hosts a hub plus **five
self-contained, heavily-animated fictional-brand landing pages**. Each landing
page is a *different* animation discipline, deliberately. The product being sold
is Adesh Shukla's front-end / motion capability; the fictional brands are the
vehicle.

- Deploys to `showcase.devstash.me` (subdomain of the main DevStash portfolio). `lab.devstash.me` was the planned address and was never attached; `content/site.ts` must match the live host, because it feeds every canonical tag, the sitemap and robots.txt.
- Hub at `/`. Each experience at its own top-level route: `/aether`, `/monolith`,
  `/verso`, `/tidepool`, `/halcyon`.
- Purpose is **wow factor and demonstrated range**, not conversion.

| Route | Brand (fictional) | Signature technique |
|---|---|---|
| `/` | DevStash Motion Lab | Hub — Motion layout animation, View Transitions, hover video previews |
| `/aether` | Aether — running shoe drop | **Image-sequence → canvas scrub** (Apple-style, GSAP-pinned) |
| `/monolith` | Monolith — titanium desk clock | **WebGL / React Three Fiber** scroll-driven 3D |
| `/verso` | Verso — independent type foundry | **Kinetic typography** (GSAP SplitText) |
| `/tidepool` | Tidepool — coffee roaster | **Horizontal scroll + parallax + Motion reveals** |
| `/halcyon` | Halcyon — AI dev tool | **SVG storytelling** (DrawSVG / MorphSVG) + Lottie |

**Industry templates** are a second, different product (`content/verticals.ts`).
An experience demonstrates one discipline and is deliberately unlike the others;
a vertical exists to be *adopted*, so the five share one renderer and one
signature on purpose — five hand-built pages would not be templates. They live
at their own top-level routes and every brand is invented and labelled as such
at the top of the page, not just in the footer.

| Route | Trade | Business (fictional) |
|---|---|---|
| `/table` | Restaurant | Copper & Rye |
| `/keystone` | Estate agency | Keystone Row |
| `/cadence` | Gym and coaching | Cadence Club |
| `/ledgerly` | Software | Ledgerly |
| `/offcut` | Retail and e-commerce | Offcut |

Every brand is fictional and clearly labelled as concept work in the footer. Do
not use real company names, logos, wordmarks, or real people's likenesses
anywhere.

---

## 2. Non-negotiable rules

These are failure conditions, not preferences. A PR that breaks one does not ship.

1. **Content is server-rendered HTML.** Every heading, paragraph and project
   description exists in the server response. Animation *reveals* content; it
   never *contains* it. Nothing indexable lives inside a canvas or behind
   `ssr: false`.
2. **`prefers-reduced-motion: reduce` is a hard requirement** (WCAG 2.3.3). Under
   it: scrub scenes draw one static frame and stop, WebGL renders one frame and
   freezes, entrances collapse to their final state, Lenis is not instantiated,
   autoplaying loops are paused. The page must be fully usable and fully legible.
3. **Animate `transform` and `opacity` only.** Never animate width, height,
   top, left, margin, or padding. No preemptive `will-change`.
4. **Every heavy scene is gated**: dynamic import with `ssr: false` (called from
   a Client Component) + IntersectionObserver init + rAF cancelled when
   offscreen + fixed-dimension skeleton to prevent CLS.
5. **A phone gets the motion, not a poster of it.** Capability decides, not
   screen width: save-data, a slow connection or too few cores drop a device to
   `low` tier and it serves the static fallback. Everything else runs the
   scenes — the canvas sequence against a portrait frame set framed for the
   device, WebGL at a DPR capped to 1.5. This is decided at runtime from real
   signals, never by a media query. A 1024px floor was tried and it switched
   the site off for most of its visitors (docs/DECISIONS.md, 2026-09-23).
   `tests/mobile.spec.ts` is the gate: it asserts each heavy scene reaches
   `ready` at 390px **and** that the scrub draws more than ten distinct frames.
6. **Performance budget is enforced in CI** (see `docs/05-performance-and-accessibility.md`).
   LCP < 2.5s, INP < 200ms, CLS < 0.1 on a throttled mid-range Android profile.
7. **Two wow techniques per page, maximum.** If a page needs a third, cut one.
8. **Assets must be CC0 / MIT / explicitly-free-for-commercial-use**, recorded in
   `content/credits.ts` with source URL and licence at the moment they are added.
   No asset lands in `public/` without a credits entry in the same commit.

---

## 3. Stack (pinned — verified 2026-09-11)

```
next               16.3.5     App Router
react / react-dom  19.3.0
typescript         5.9.3      (7.0.2 breaks typescript-eslint -- see DECISIONS.md)
tailwindcss        4.3.3      CSS-first config, @theme
gsap               3.15.0     100% free incl. ScrollTrigger, SplitText, DrawSVG, MorphSVG
@gsap/react        2.1.2      useGSAP()
motion             13.2.0     import from "motion/react" (NOT "framer-motion")
lenis              1.3.26
three              0.186.0
@react-three/fiber 9.7.0      v9 is the React 19 pairing; v8 is React 18 only
@react-three/drei  10.7.8
@react-three/postprocessing 3.1.1
@lottiefiles/dotlottie-react 0.19.16
sharp              0.35.4     build-time image work only
```

Package manager: **pnpm**. Node 22 LTS or newer.

Explicitly **not** in this project: Framer Motion (renamed), Locomotive Scroll
(superseded by Lenis), Spline, Rive, Theatre.js, any animation library not listed
above. Adding a dependency requires a line in `docs/07-conventions.md` explaining
why nothing already present could do it.

---

## 4. Repository shape

```
app/
  layout.tsx                  root: fonts, metadata, theme, <MotionProvider>
  page.tsx                    hub (server component)
  (experiences)/
    aether/     page.tsx  + scenes/ + scene manifest
    monolith/   ...
    verso/      ...
    tidepool/   ...
    halcyon/    ...
  about/page.tsx
  colophon/page.tsx           credits + licences, generated from content/credits.ts
components/
  primitives/                 Reveal, Parallax, Pin, SplitLines, StickyStage…
  chrome/                     Nav, Footer, ExperienceShell, ProgressRail
  scenes/                     reusable scene machinery (CanvasSequence, R3FStage)
lib/
  motion/                     useGSAP wrappers, reduced-motion, ScrollTrigger setup
  perf/                       IntersectionObserver gate, rAF governor, device tier
  seo/
content/
  experiences/<slug>.ts       ALL copy for that experience, typed
  credits.ts                  every third-party asset + licence
public/
  sequences/<slug>/           WebP frame sets (desktop + mobile)
  models/ hdri/ lottie/ img/
scripts/
  frames.mjs                  ffmpeg extraction wrapper
  optimize-images.mjs         sharp batch
  check-credits.mjs           fails if public/ has an uncredited asset
docs/
```

Rule: **copy lives in `content/`, never inline in JSX.** A page component reads a
typed content object. This is what keeps the pages translatable, reviewable, and
server-rendered.

---

## 5. How to work in this repo

- **Read `docs/HANDOFF.md` after this file**: it says where the last session
  stopped and what is open. Update it when you stop.
- Work one **backlog ticket** at a time (`docs/08-backlog.md`). Tickets are
  ordered and carry dependencies; do not start a Phase 3 ticket while Phase 1 is
  red.
- Before writing a scene, read its brief in `docs/experiences/`. The brief's
  **Acceptance criteria** section is the definition of done.
- After each ticket: `pnpm lint && pnpm typecheck && pnpm build`, then
  `pnpm perf:local` on the changed route. Record the numbers in the PR body.
- Commit style: `feat(aether): pin canvas sequence to scroll`. One ticket per
  commit where practical.
- If a technique cannot hit the budget, **cut the technique, not the budget**,
  and write the decision into `docs/DECISIONS.md`.

### Common traps in this stack

- `dynamic(..., { ssr: false })` **errors inside a Server Component** in App
  Router. Put it in a `'use client'` wrapper.
- Register GSAP plugins once, inside the client component/hook, before use:
  `gsap.registerPlugin(ScrollTrigger, SplitText)`.
- `ScrollTrigger` end values that depend on viewport must be functions plus
  `invalidateOnRefresh: true`, or they break on resize and mobile URL-bar shifts.
- Lenis and ScrollTrigger must share a ticker — drive `lenis.raf` from
  `gsap.ticker` and call `ScrollTrigger.update()` on Lenis scroll.
- An `ImageBitmap` holds *uncompressed* pixels (~8MB for 1920×1080) regardless of
  the WebP file size. Decode to draw width with
  `createImageBitmap(blob, { resizeWidth, resizeQuality: 'high' })` and
  `.close()` on teardown.
- Cap DPR at 2 everywhere: `Math.min(window.devicePixelRatio || 1, 2)`.
- **Never import GSAP or Motion statically on a route.** Anything requested
  before first paint counts against simulated LCP. Use `loadGsap()`.
- With Lenis, `lagSmoothing(0)` is on: a tween created inside a long task jumps
  straight to its end. Defer it with `gsap.delayedCall(0, …)`.
- Motion server-renders `initial` — never use it for entrances; content ships
  as `opacity:0`. Use `<Reveal>`.
- next/font gives two instances of one family the same family name. Select
  between them with `font-weight`, not `font-variation-settings`.
- **Verify motion by sampling it, not by checking it exists.** Every animation
  bug so far passed a test that checked for a class or a style string.
- Native CSS scroll-driven animations are **not Baseline** (Firefox stable still
  flagged). Always wrap in `@supports (animation-timeline: view())` with a
  final-state fallback.

---

## 6. Docs index

| Doc | Read it when |
|---|---|
| `docs/01-prd.md` | Deciding whether something is in scope |
| `docs/02-architecture.md` | Adding a route, a provider, or a rendering boundary |
| `docs/03-design-system.md` | Touching colour, type, spacing, or a shared UI part |
| `docs/04-animation-system.md` | Writing any animation at all |
| `docs/05-performance-and-accessibility.md` | Before and after any heavy scene |
| `docs/06-asset-pipeline.md` | Adding video, frames, models, fonts, icons, Lottie |
| `docs/07-conventions.md` | Naming, structure, testing, dependency policy |
| `docs/08-backlog.md` | Picking up the next piece of work |
| `docs/10-deploy-runbook.md` | Setting up Vercel, the domain, or reading CI |
| `docs/11-asset-sourcing.md` | Sourcing any photo, clip, model or icon |
| `docs/experiences/*.md` | Building or changing a specific landing page |
| `docs/DECISIONS.md` | Recording or checking a trade-off already made |
