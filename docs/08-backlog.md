# 08 — Backlog

Ordered, ticketed, with dependencies. Work top to bottom. One ticket per commit
where practical. Definition of done for every ticket is in
`07-conventions.md` §11.

Estimates assume solo evening/weekend work (roughly 8–12 focused hours per week).

---

## Phase 0 — Foundation
**Goal:** an empty but correct application with every guard rail in place.
**Exit:** `pnpm verify` green, deployed skeleton on Vercel, budgets asserting in CI.
**Estimate:** 1–2 weeks.

| ID | Ticket | Depends on | Notes |
|---|---|---|---|
| **P0-01** | Scaffold Next.js 16 + React 19 + TS + Tailwind v4 + pnpm | — | Verify versions against npm at scaffold time; pin exact. `app/` router, `@/*` alias, strict TS. |
| **P0-02** | ESLint + Prettier + `pnpm verify` script | P0-01 | `next/core-web-vitals`. Blocking in CI. |
| **P0-03** | `globals.css` token layer + five theme blocks | P0-01 | From `03-design-system.md` §1–2. Fluid type scale, easings, durations. |
| **P0-04** | `next/font` setup for all six type pairings, scoped per layout | P0-03 | Two families per route max. Verify each Fontshare family's licence. |
| **P0-05** | `content/types.ts`, `content/index.ts`, `content/site.ts`, `credits.ts` + `scripts/check-credits.mjs` | P0-01 | The credits checker must fail on an uncredited file in `public/`. |
| **P0-06** | `MotionProvider`: reduced-motion hook, device tier, Lenis wiring, rAF governor | P0-01 | **The most important ticket in Phase 0.** Lenis driven from `gsap.ticker`, `ScrollTrigger.update` on scroll, no `autoRaf`. |
| **P0-07** | `SceneMount` primitive | P0-06 | Server children + skeleton + IntersectionObserver + `dynamic ssr:false` + dormant state. Every scene uses it. |
| **P0-08** | Chrome: `Nav`, `Footer`, `ExperienceShell`, `ProgressRail`, `ConceptBadge`, skip link | P0-03 | `ProgressRail` uses CSS scroll-timeline behind `@supports`. |
| **P0-09** | SEO plumbing: per-route metadata helper, `sitemap.ts`, `robots.ts`, JSON-LD, `opengraph-image` template | P0-05 | Verify the `(experiences)` group name never leaks into a URL. |
| **P0-10** | Vercel project + `lab.devstash.me` + preview deploys | P0-01 | Speed Insights on. |
| **P0-11** | CI: lint, typecheck, build, credits, Lighthouse CI with per-route budgets, axe via Playwright | P0-02, P0-10 | Budgets from `05-performance-and-accessibility.md` §1. **Breach fails the PR.** |
| **P0-12** | `scripts/frames.mjs`, `scripts/optimize-images.mjs`, `scripts/perf-local.mjs` | P0-01 | `frames.mjs` needs the `--measure` mode described in `06-asset-pipeline.md`. |
| **P0-13** | `DECISIONS.md` seeded with the decisions already taken in these docs | — | Restructure to hub+5, WebCodecs deferred, Spline/Rive/Theatre rejected. |

### Phase 0 status — 2026-09-12

Done: P0-01 … P0-09, P0-12, P0-13. `pnpm verify` green; axe green on all three
routes in both motion states; baseline Lighthouse numbers in `DECISIONS.md`.

Open:
- **P0-10 — Vercel project + `lab.devstash.me`.** Needs the account owner. See
  `docs/10-deploy-runbook.md`.
- **P0-11 — CI.** `.github/workflows/ci.yml`, `lighthouserc.json` and
  `tests/a11y.spec.ts` are written and the jobs run locally, but the workflow has
  not executed on a runner because there is no remote yet. Verify on the first PR.


---

## Phase 1 — Content baseline (v0.1, shippable)
**Goal:** all eight routes, fully server-rendered, zero animation.
**Exit:** every route green on CWV and accessibility **with no animation at all**.
If it fails here, it will never pass later.
**Estimate:** 1–2 weeks.

| ID | Ticket | Depends on |
|---|---|---|
| **P1-01** | Write all copy: six brands' full content into `content/experiences/*.ts` | P0-05 |
| **P1-02** | Hub page, static — cards with posters, no hover video | P0-08, P1-01 |
| **P1-03** | `/aether` static: all sections, poster images, no canvas | P1-01 |
| **P1-04** | `/monolith` static | P1-01 |
| **P1-05** | `/verso` static | P1-01 |
| **P1-06** | `/tidepool` static | P1-01 |
| **P1-07** | `/halcyon` static — includes the finished pipeline SVG in its final state | P1-01 |
| **P1-08** | `/about` and `/colophon` (generated from credits) | P1-01 |
| **P1-09** | Source, license, process and commit all Phase-1 imagery | P0-12 |
| **P1-10** | **Baseline audit**: Lighthouse + axe on all eight routes, numbers recorded in `DECISIONS.md` | P1-02…P1-08 |

> **Gate:** do not start Phase 2 until P1-10 is green on every route.

### Phase 1 status — 2026-09-12

Done: P1-01 … P1-08 and **P1-10 (green on all eight routes)**. All eight routes
are static, fully server-rendered, and carry zero animation. Numbers in
`DECISIONS.md`.

Open:
- **P1-09 — source, licence and commit Phase-1 imagery.** Needs per-asset licence
  decisions. `/verso` and `/halcyon` need no imagery at all; `/aether`,
  `/tidepool` and `/monolith` have their boxes reserved by
  `components/ui/Plate.tsx` with the intended `src`, `alt` and dimensions already
  in `content/`. Start at `docs/11-asset-sourcing.md`.

**Phase 2 is unblocked** — the gate was P1-10, not P1-09.

---

## Phase 2 — Shared motion layer
**Goal:** the five primitives, proven, with their reduced-motion paths.
**Exit:** each primitive works, degrades, and is documented in a Storybook-less
demo route (`/_dev/primitives`, excluded from sitemap and `noindex`).
**Estimate:** 1 week.

| ID | Ticket | Depends on |
|---|---|---|
| **P2-01** | `<Reveal>` with four variants + stagger + reduced-motion branch | P0-06 |
| **P2-02** | `<Parallax>` with clamp + speed cap | P0-06 |
| **P2-03** | `<StickyStage>` — the pin primitive, resize-safe | P0-06 |
| **P2-04** | `<SplitLines>` — fonts.ready, aria, revert, resize re-split | P0-04 |
| **P2-05** | `<Marquee>` — governor-driven, pauses offscreen/hover/focus | P0-06 |
| **P2-06** | `/_dev/primitives` demo route + reduced-motion toggle harness | P2-01…P2-05 |

### Phase 2 status — 2026-09-12

**Done: P2-01 … P2-06.** All five primitives built, both motion states asserted
by `pnpm test:motion` (11 checks), axe green on `/_dev/primitives` in both
states, and the eight real routes are unchanged at 190 KB — nothing leaked into
a route that does not use a primitive.

The whole motion layer costs **+49 KB** (189 → 238 KB) on a page that loads all
five at once. The experience budget is 320 KB, so a page using two or three has
room; a page using all five and a scene chunk does not.

Note: the demo route folder on disk is `app/%5Fdev/primitives`, not
`app/_dev/primitives`. Next treats an underscore-prefixed folder as private and
will not route it at all; `%5F` is the documented escape and the served URL is
still `/_dev/primitives`.

---

## Phase 3 — Verso (v0.5a)
**Goal:** the first complete experience, cheapest technique.
**Estimate:** 1.5–2 weeks. Brief: `experiences/03-verso.md`.

| ID | Ticket | Depends on |
|---|---|---|
| **P3-01** | Masthead kinetic type | P2-04 |
| **P3-02** | Pinned variable-weight specimen | P2-03 |
| **P3-03** | Line-break choreography (mask reveals, resize-safe) | P2-04 |
| **P3-04** | Glyph grid with native CSS scroll-driven reveal + `@supports` fallback | P0-03 |
| **P3-05** | Editorial spreads + catalogue + marquee | P2-05 |
| **P3-06** | Verso acceptance pass (all criteria in the brief) | P3-01…P3-05 |

### Phase 3 status — 2026-09-22

**Done: P3-01 … P3-06.** Verso moves: character masthead, pinned weight axis
(400–900, scroll-driven), line-by-line paragraph reveal, CSS scroll-timeline
glyph grid, mask-revealed spreads, and a marquee. `tests/verso.spec.ts` asserts
the brief, including frame-sampled proof that the entrance moves. LCP 2393 ms,
inside the site budget; the brief's stricter 2.0 s is not met locally — see
`DECISIONS.md`. The hero sub-line reveal was cut for LCP.

---

## Phase 4 — Tidepool (v0.5b)
**Goal:** horizontal track + parallax, and the first real payload.
**Estimate:** 2 weeks. Brief: `experiences/04-tidepool.md`.

| ID | Ticket | Depends on |
|---|---|---|
| **P4-01** | Hero with three parallax layers | P2-02 |
| **P4-02** | Horizontal track — single transform, resize-safe end function | P2-03 |
| **P4-03** | Track keyboard traversal + dot navigation | P4-02 |
| **P4-04** | Roast-curve SVG draw-in | — |
| **P4-05** | Product grid with Motion layout animation + filtering | P2-01 |
| **P4-06** | Mobile/reduced-motion vertical-stack path | P4-02 |
| **P4-07** | Tidepool acceptance pass | P4-01…P4-06 |

> **Ship v0.5**: hub + Verso + Tidepool live. Announce. Collect field data.

---

## Phase 5 — Aether (v1.0a)
**Goal:** the flagship scrub scene.
**Estimate:** 2–2.5 weeks. Brief: `experiences/01-aether.md`.

| ID | Ticket | Depends on |
|---|---|---|
| **P5-01** | Source clip, extract frames, **measure and record** desktop + mobile sets | P0-12 |
| **P5-02** | `<CanvasSequence>` — DPR-capped canvas, draw loop, resize | P0-07 |
| **P5-03** | Two-pass preload, `img.decode()`, `createImageBitmap` with `resizeWidth`, `nearestLoaded` fallback, yielding | P5-02 |
| **P5-04** | GSAP scrub driver via `StickyStage`, captions at progress beats | P2-03, P5-02 |
| **P5-05** | Teardown: close all bitmaps, kill triggers, heap returns to baseline | P5-03 |
| **P5-06** | Fallback paths: reduced motion, <1024px, low tier, no JS | P5-04 |
| **P5-07** | Spec grid, materials parallax, colourway switcher (keyboard-operable) | P2-01, P2-02 |
| **P5-08** | Aether acceptance pass — including the empty-cache fast-flick test | P5-01…P5-07 |

---

## Phase 6 — Halcyon (v1.0b)
**Goal:** SVG storytelling.
**Estimate:** 1.5–2 weeks. Brief: `experiences/05-halcyon.md`.

| ID | Ticket | Depends on |
|---|---|---|
| **P6-01** | Author the pipeline SVG (Figma → SVGO), matching point counts on morph pairs | — |
| **P6-02** | DrawSVG timeline driven by `StickyStage`, stage labels | P2-03 |
| **P6-03** | MorphSVG state node + travelling dot | P6-01 |
| **P6-04** | SVG accessibility: `role`, `title`, `desc`, hidden ordered list | P6-02 |
| **P6-05** | dotLottie triptych, gated and paused offscreen | P0-06 |
| **P6-06** | Before/after divider (pointer + keyboard) | — |
| **P6-07** | Integrations grid + pricing | P2-01 |
| **P6-08** | Halcyon acceptance pass | P6-01…P6-07 |

> **Ship v1.0**: four experiences live.

---

## Phase 7 — Monolith (v1.1)
**Goal:** the WebGL page. Deliberately last — it cannot block launch.
**Estimate:** 2–3 weeks. Brief: `experiences/02-monolith.md`.

| ID | Ticket | Depends on |
|---|---|---|
| **P7-01** | Model the clock in Blender (or source CC0), optimise with gltf-transform to < 3 MB | — |
| **P7-02** | Render the hero still and three detail crops from the same scene | P7-01 |
| **P7-03** | `<R3FStage>` — Canvas, `frameloop="demand"`, DPR cap, tier-aware settings | P0-07 |
| **P7-04** | Scroll-driven camera + light, `invalidate()` from the scrub | P2-03, P7-03 |
| **P7-05** | Full disposal + `webglcontextlost` handling | P7-03 |
| **P7-06** | Fallback paths: poster on reduced motion / mobile / low tier / no WebGL | P7-03 |
| **P7-07** | Exploded-view SVG draw-in | P6-02 |
| **P7-08** | Monolith acceptance pass — including the heap-snapshot test | P7-01…P7-07 |

---

## Phase 8 — Polish & launch
**Estimate:** 2 weeks.

| ID | Ticket | Depends on |
|---|---|---|
| **P8-01** | Hub hover previews + shared-element/View Transition navigation with 400ms abandon | Phase 7 |
| **P8-02** | Full reduced-motion audit: all eight routes, manual, documented | all |
| **P8-03** | Full keyboard + screen-reader pass, all eight routes | all |
| **P8-04** | Throttled-device pass on a real mid-range Android, not just emulation | all |
| **P8-05** | Write `/about` honestly: what was cut, what the numbers actually are | P8-04 |
| **P8-06** | OG images per route, share-card check | P0-09 |
| **P8-07** | Final budget reconciliation; update `DECISIONS.md` with every budget actually landed | all |
| **P8-08** | Launch: announce, enable Speed Insights alerts, **wait 28 days before judging field data** | P8-07 |

---

## Cut order

If time runs out, cut in this order and record it in `DECISIONS.md`:

1. Monolith (Phase 7) — WebGL entirely
2. Halcyon's MorphSVG state node (keep the draw-in)
3. Tidepool's layout-animation filtering (keep the grid, use a cross-fade)
4. Hub shared-element transition (plain navigation)
5. Aether's colourway switcher

Never cut: the reduced-motion paths, the server-rendered content, the credits
record, or the CI budgets. Those are the project's actual argument.
