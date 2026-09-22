# 05 — Performance & Accessibility

The premise of this project is that heavy animation and good Core Web Vitals are
not mutually exclusive. That claim only holds if the budget is enforced
mechanically.

## 1. Budgets

### Core Web Vitals — per route, mobile profile

Measured with Lighthouse CI: Moto G Power-class emulation, **4× CPU slowdown,
Fast 3G**. Lab numbers, but consistent lab numbers are what a CI gate needs.

| Metric | Threshold | Alert at | Why this is the risk |
|---|---|---|---|
| **LCP** | < 2.5s | 2.0s | Heavy hero media. Mitigated by server-rendering the LCP element as text or a plain `<img>`. |
| **INP** | < 200ms | 160ms | **The metric heavy animation breaks.** Continuous scroll-linked JS, WebGL render loops and layout thrash all inflate it. Mobile is where it fails — field data has mobile passing ~77% vs desktop ~97%. |
| **CLS** | < 0.1 | 0.08 | Pop-in from dynamic imports. Mitigated by fixed-dimension skeletons everywhere. |
| **TBT** | < 200ms | 150ms | Lab proxy for INP; catches regressions LCP/CLS miss. |
| Lighthouse Performance | ≥ 90 | — | Hub must be ≥ 95. |
| Lighthouse Accessibility | ≥ 95 | — | Blocking. |
| Lighthouse SEO | 100 | — | Blocking. |

### Payload — per route

| Item | Budget | Notes |
|---|---|---|
| Initial HTML + CSS + JS (before below-fold assets) | **< 2 MB**, target 1.5 MB | The number a recruiter sees in the Network tab on first paint. |
| Route JS (first-load, gzipped) | **< 220 KB** hub, **< 320 KB** experience | Excludes lazily-imported scene chunks. |
| Any single lazy scene chunk (JS) | < 180 KB gzip | R3F scene is the one allowed exception at < 350 KB. |
| Image-sequence scene (frames, total) | **3–5 MB hard cap**, desktop set | Over cap → **cut frame count before quality**. |
| Per frame | 40–80 KB at 1600px | Content-dependent. Export 10 representative frames, measure, extrapolate — do not trust the rule of thumb. |
| Mobile frame set | ≤ 1.5 MB | Or skip the sequence entirely, which is the default. |
| GLTF model | < 3 MB | Draco-compressed. |
| HDRI | < 1.5 MB | 1k resolution is enough for a lit product; 2k only if visibly needed. |
| Hub preview video, each | ≤ 400 KB | Muted, `playsInline`, `preload="none"`, both `.webm` and `.mp4`. |
| Fonts | 2 families per route | `next/font`, `latin` subset, `display: swap`, preload display face only. |
| Lottie | ≤ 120 KB per `.lottie` | dotLottie container, not raw JSON. |

### Enforcement
Budgets live in `lighthouserc.json` as per-route assertions and in
`next.config.ts` as a `performance.maxAssetSize` warning. **A breach fails CI.**
Raising a budget requires a `DECISIONS.md` entry explaining why the technique is
worth it — which is usually the moment you discover it is not.

## 2. The accessibility contract

### Reduced motion
The full behaviour table is in `04-animation-system.md` §2. Summarised: under
`prefers-reduced-motion: reduce`, every route must present its complete, final,
readable content with **no scroll-linked and no automatic movement**. Not a
degraded page — an equivalent page.

This is WCAG 2.3.3 (Animation from Interactions, AAA) treated as a hard
requirement, plus 2.2.2 (Pause, Stop, Hide) which is AA and non-negotiable for
the marquees and looping video.

### Keyboard
- Skip link first on every page.
- Every interactive element reachable and operable; visible `:focus-visible` ring
  at ≥ 3:1 contrast.
- **Pinned sections must not trap keyboard focus.** Tabbing into content inside a
  pinned stage must scroll it into view. Test this on Aether and Tidepool
  specifically.
- The horizontal track on Tidepool must be traversable with Tab and with
  arrow keys, and must reach its end.
- No key handler swallows Space / PageDown / Home / End.

### Screen readers
- `SplitText`-generated spans are `aria-hidden`; the container carries
  `aria-label` with the original string.
- `<canvas>` has an `aria-label` and the equivalent content exists as real text.
- Scroll-driven scene changes are visual only — no content appears *only* at a
  scroll position. Every caption exists in the DOM from the start; animation
  changes its opacity/transform, never its presence.
- Live regions: none needed. If one is ever added, it is `polite`, never
  `assertive`.

### Vestibular safety
- No parallax layer moves more than 40% of scroll delta.
- No full-screen zoom/rotation transitions.
- Nothing flashes more than 3×/second.
- No large-area motion in the user's reading focus while they read.

### Contrast
Body ≥ 4.5:1, large display ≥ 3:1, against the **actual rendered background**
including overlays, video frames and canvas content. For a scrubbing sequence,
check the worst frame, not the first.

## 3. Techniques that make the budget achievable

Ordered by how much they actually buy.

1. **IntersectionObserver-gated rAF.** A canvas outside the viewport still renders
   every frame unless you stop it. Cancelling rAF when offscreen is the single
   biggest practical win. Guaranteed by the rAF governor
   (`04-animation-system.md` §6), not by discipline.
2. **Per-scene code splitting with `ssr: false` + conditional render.**
   `{near && <Scene/>}` so the chunk downloads when needed, not on navigation.
3. **Server-rendered LCP.** The LCP element on every route is server-rendered text
   or a plain `<img>` with `priority`. Never a dynamic-imported component.
4. **Fixed-dimension skeletons.** Every `SceneMount` reserves its height before
   the scene arrives. CLS goes to near zero.
5. **Transform/opacity only.** Compositor-threaded. Everything else thrashes
   layout during scroll, which is exactly when you cannot afford it.
6. **DPR cap at 2.** `Math.min(window.devicePixelRatio || 1, 2)` for canvas and
   R3F. A 3× phone otherwise allocates ~2.25× the pixels for no visible gain and
   drops frames.
7. **Yield to the main thread.** Preload loops, frame-decode loops and any
   `for` loop over more than ~50 items must break with
   `await scheduler.yield?.() ?? new Promise(r => setTimeout(r, 0))` every ~8ms.
   Long tasks are what INP measures.
8. **Never `content-visibility: auto`.** It was tried and removed. A skipped
   section is sized by `contain-intrinsic-size` until it renders, so the
   document height changes three to six times on one pass down a route. Every
   ScrollTrigger `start`/`end` is a scroll offset, so a moving height is a pin
   that releases early and a scrub that sticks on one frame. It is a paint
   optimisation for static documents; this site is not one.
   `tests/layout.spec.ts` asserts each route keeps a single document height.
   docs/DECISIONS.md, 2026-09-23.

## 4. Device tiers

`lib/perf/deviceTier.ts` computes once, on first client render, and holds for the
session.

```ts
type Tier = 'high' | 'mid' | 'low';

// Signals (all optional-chained; missing signals are treated neutrally)
//   navigator.hardwareConcurrency
//   navigator.deviceMemory
//   window.devicePixelRatio
//   matchMedia('(pointer: coarse)')
//   navigator.connection?.effectiveType / .saveData
//   window.innerWidth
```

| Tier | Rough definition | What it gets |
|---|---|---|
| **high** | ≥ 8 cores, ≥ 8 GB, fine pointer, ≥ 1024px, not save-data | Everything. Full frame sets, WebGL, all parallax. |
| **mid** | ≥ 4 cores, ≥ 4 GB, or coarse pointer at ≥ 768px | Mobile frame set, WebGL at reduced DPR and simplified lighting, parallax at half speed. |
| **low** | Below mid, or `saveData`, or `effectiveType` of `2g`/`slow-2g` | Poster images only. No canvas sequence, no WebGL, no parallax. Entrance reveals only. |

Additional hard rules:
- `saveData: true` → **always** low tier, regardless of hardware.
- Viewport < 1024px → the canvas sequence and WebGL scenes serve fallbacks even
  at high tier. Width alone never *promotes*, only *demotes*.
- A first-frame budget check: if the first 20 rendered frames average < 30 fps,
  demote one tier and reload the scene's fallback. Log it.

## 5. Per-technique mitigations

### Image-sequence scrub (Aether)
- Two-pass preload: every 8th frame first (scrubbable almost immediately), then
  the rest in the background at low priority.
- `img.decoding = 'async'` and `await img.decode()` before first draw, so
  `drawImage` never stalls the main thread mid-scroll.
- `nearestLoaded(index)` fallback so playback never gaps while frames stream.
- `createImageBitmap(blob, { resizeWidth: drawWidth, resizeQuality: 'high' })` —
  decodes off the main thread straight down to draw size. **An ImageBitmap holds
  uncompressed pixels (~8 MB for 1920×1080) regardless of WebP file size**; 90 of
  them is over half a gigabyte, which a phone will kill.
- `bitmap.close()` on teardown, every one.
- Escalate to `OffscreenCanvas` in a worker only if profiling shows main-thread
  decode is still the bottleneck.
- Mobile / low tier / reduced motion: poster `<img>`, canvas never mounted.

### WebGL (Monolith)
- `dpr={[1, 2]}`, `frameloop="demand"` — render on change, not continuously.
- `frameloop="never"` when offscreen; `invalidate()` on scroll progress change.
- One HDRI, reused. No postprocessing on mid tier; at most one pass on high.
- Dispose geometries, materials and textures on unmount. `useGLTF.preload` only
  when the scene is near.
- Mid tier: DPR 1, no postprocessing, simplified lighting.
- Low tier / mobile / reduced motion: pre-rendered poster image. The canvas is
  never mounted.
- Continuous WebGL drains battery and causes thermal throttling — this is why
  `frameloop="demand"` is mandatory, not optional.

### Kinetic type (Verso)
- Split on `lines` for anything over 30 characters; `chars` only for short
  display headlines. Char-splitting a paragraph creates hundreds of nodes.
- Split after `document.fonts.ready`, then `ScrollTrigger.refresh()`.
- `SplitText.revert()` on cleanup — leaked splits accumulate DOM nodes across
  navigations.

### Horizontal scroll (Tidepool)
- Drive with a single ScrollTrigger pinning the section and translating the track
  on `x` — one transform on one element, not per-card transforms.
- Track width computed in a function + `invalidateOnRefresh: true`.
- Below `lg` or on low tier: vertical stack, or a native `overflow-x: auto` track
  the user drives.

### SVG + Lottie (Halcyon)
- Optimise every SVG through SVGO; strip editor metadata; no inline `<style>`.
- `stroke-dasharray`/`stroke-dashoffset` drawing is cheap; MorphSVG between paths
  with **matching point counts** — mismatched counts force expensive
  interpolation.
- dotLottie (`.lottie`), not raw JSON — ZIP-compressed, 40–80% smaller, and the
  WASM renderer parses 2–3× faster.
- `autoplay={false}` + play on `whileInView`; pause offscreen.

## 6. Measurement workflow

**Local, per ticket:**
```bash
pnpm build && pnpm start
pnpm perf:local -- --route=/aether          # Lighthouse, mobile profile, 3 runs, median
```
Record LCP / INP proxy (TBT) / CLS / route JS in the PR body.

**Manual, per scene, both required:**
- DevTools → Performance, 4× CPU throttle, record a full scroll through the
  scene. Look for long tasks > 50ms and dropped frames.
- DevTools → Rendering → Emulate `prefers-reduced-motion: reduce`, scroll the
  whole page, confirm it is complete and static.

**CI, per PR:** `lhci autorun` against the built site with per-route assertions.
Fails the PR on breach.

**Field, after launch:** Vercel Speed Insights. CrUX uses a **28-day window** —
do not conclude a fix worked before four weeks of data.

## 7. Escalation thresholds

Pre-agreed decisions, so they are not re-litigated at 1am:

| Trigger | Action |
|---|---|
| Frame set exceeds 5 MB | Cut frame count (keeping ≥ 25px scroll/frame) before cutting quality. Viewers notice stepping less than softness. |
| Route INP fails after all mitigations | Drop the *secondary* technique on that page. |
| Mobile CWV still red at Phase 6 | Disable WebGL on mobile entirely; serve posters. Stated in `/about` as a deliberate choice. |
| Route JS over budget | Split the scene further, or drop a dependency. Never raise the budget silently. |
| Build time overruns the schedule | Cut Monolith (WebGL) first, then Halcyon (SVG). Aether + Verso carry the wow alone. |
