# Halcyon — `/halcyon`

**Fictional brand:** Halcyon — a developer tool ("a calm layer over your CI").
**Positioning:** "Your pipeline, explained."
**Signature technique:** SVG storytelling — DrawSVG path drawing + MorphSVG.
**Secondary technique:** dotLottie micro-animations.
**Theme:** `.theme-halcyon` — technical, cool neutral, thin rules, precise. Funnel Display / Inter.

This is the page that looks most like a real product site, which makes it the
most *useful* one in the set for a hiring manager — it is the technique stack
they would actually hire for.

## Why this technique for this brand

A developer tool is an abstraction. It has no photographable object. The only way
to make it concrete is diagram — and a diagram that *draws itself* in the order
the system actually works is genuinely explanatory, not decorative. SVG path
animation is also the cheapest wow technique per byte in the entire set: vector,
compressible, resolution-independent, and animatable on the compositor.

The engineering claim: diagrammatic motion that carries meaning, plus correct
MorphSVG usage (matching point counts), plus Lottie done right (dotLottie, gated,
paused offscreen).

## Art direction

Cool near-black ground with a faint 8px grid, thin 1px rules in a desaturated
blue-grey, one cyan accent for active paths and states. Everything aligns to the
grid. Monospaced labels for anything technical. Deliberately restrained — it
should look like documentation that has been art-directed, not a SaaS landing
page with gradients.

## Scenes

### 1. Hero
Server-rendered `<h1>` (LCP), one paragraph, a single code-like line as the
product's "hello world". Behind it, a static SVG grid with three paths that draw
in on mount (450ms, not scroll-linked). No pinning.

### 2. The pipeline — the drawing scene
**The scene.** `StickyStage` pins for **280svh**. One large SVG diagram of a CI
pipeline: source → build → test → deploy, with branches.

Scroll progress drives a GSAP timeline:
- each segment draws in with `stroke-dashoffset` (DrawSVG), in execution order,
- nodes scale up and their labels fade in as their inbound edge completes,
- a travelling dot follows the active path (`motionPath`, or a simple
  offset-distance animation on a path),
- one node **morphs** shape as it changes state (queued → running → passed) using
  MorphSVG.

Spec:
- **MorphSVG requires matching point counts between source and target paths.**
  Author both in the same tool with the same node count. Mismatched counts force
  expensive interpolation and produce visible twisting.
- The whole diagram is a single inline SVG, optimised with SVGO, no inline
  `<style>`, no editor metadata.
- Every label is real `<text>` inside the SVG **and** duplicated as a visually
  hidden `<ol>` describing the pipeline in order, for screen readers. The SVG
  carries `role="img"` and an `aria-labelledby` pointing at a `<title>` and
  `<desc>`.
- `ease: 'none'`, `scrub: 0.5`, timeline with labels per stage.
- Target: the SVG under 40 KB after SVGO.

### 3. Feature triptych
Three features, each with a small dotLottie animation (≤ 120 KB each).
`autoplay={false}`, played on `whileInView` (`once: true`), paused offscreen,
first frame shown as a static poster under reduced motion.

### 4. Before / after
A split view: a messy log on the left, Halcyon's summary on the right. The divider
is draggable (pointer + keyboard, as a `<input type="range">` visually styled as a
handle). Transform-only.

### 5. Integrations
A grid of (invented) integration marks. Native CSS scroll-driven stagger behind
`@supports`. Hover lifts the tile 2px.

### 6. Pricing (concept)
Three tiers, real HTML table semantics. `Reveal` staggered.

### 7. Close
CTA to the concept-work modal, `ConceptBadge`.

## Assets

| Asset | Spec | Source |
|---|---|---|
| Pipeline SVG | < 40 KB after SVGO, matching point counts on morph pairs | Drawn (Figma → SVG → SVGO) |
| Morph pairs | 2–3 pairs, identical node counts | Drawn |
| 3 dotLottie | ≤ 120 KB each `.lottie` | LottieFiles free tier — **check each animation's individual licence** — or authored in After Effects via Bodymovin |
| Integration marks | Invented, SVG, ≤ 4 KB each | Drawn — **must not resemble any real company's mark** |
| Grid texture | CSS only, no asset | — |
| `poster.webp` | 1600px | Hub card |

Near-zero raster payload. Route should come in under 900 KB total.

## Fallbacks

| Condition | Behaviour |
|---|---|
| `prefers-reduced-motion: reduce` | Section un-pins. Diagram renders **fully drawn** at its final state with all labels visible. Morph nodes sit at their end shape. No travelling dot. Lottie shows first frame, `autoplay={false}`. |
| Viewport < 1024px | Diagram un-pins and renders fully drawn, scaled to fit, or as a vertical stack of the four stages if it becomes illegible below ~640px. Legibility wins over fidelity. |
| Low tier | Lottie replaced by static poster images. Diagram draws but without the travelling dot. |
| No JS | Fully drawn diagram (the SVG's default state is the final state; the animation *hides* segments on mount, it does not create them). |

That last point is a specific implementation requirement: **the SVG's static
markup must be the finished diagram.** JS removes stroke to animate it in. Never
the reverse.

## Acceptance criteria

- [ ] SVG's server-rendered state is the complete, final diagram; verified by
      disabling JS.
- [ ] SVG carries `role="img"`, `<title>`, `<desc>`, and a visually-hidden ordered
      list describing the pipeline stages in order.
- [ ] MorphSVG pairs have identical point counts; morph is visually clean with no
      twisting (checked at 0.25 speed).
- [ ] Pipeline SVG < 40 KB after SVGO; no editor metadata, no inline `<style>`.
- [ ] Lottie files are `.lottie` (dotLottie), not raw JSON; ≤ 120 KB each;
      `autoplay={false}`; paused when offscreen.
- [ ] Every Lottie's licence is recorded in `content/credits.ts`.
- [ ] Integration marks are original and resemble no real company's trademark.
- [ ] Before/after divider is operable by keyboard with a visible focus state.
- [ ] Reduced-motion pass: diagram fully drawn, no dot, Lottie static, nothing
      moves.
- [ ] Mobile pass at 390px: diagram legible (scaled or stacked), no horizontal
      page scroll.
- [ ] Route total payload < 900 KB; route JS < 280 KB gzip.
- [ ] Lighthouse mobile: LCP < 2.2s, TBT < 200ms, CLS < 0.05.
- [ ] `curl /halcyon` contains every stage label, feature heading and pricing row.
