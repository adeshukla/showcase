# Tidepool — `/tidepool`

**Fictional brand:** Tidepool — a speciality coffee roaster.
**Positioning:** "Coffee from the edge of the map."
**Signature technique:** Horizontal scroll section + multi-layer parallax.
**Secondary technique:** Motion `whileInView` reveals + layout animation.
**Theme:** `.theme-tidepool` — warm ceramic, tidal blues and clay, soft and tactile. Fraunces (variable) / Inter.

Build this second, after Verso. It exercises `StickyStage`, `Parallax` and
`SceneMount` at moderate cost, which de-risks Aether and Monolith.

## Why this technique for this brand

A roaster's story is a journey — origin, altitude, process, roast, cup. A
horizontal track is the literal form of that story: the visitor scrolls down, the
world moves sideways, and the sequence of places passes like a landscape from a
train window. Parallax depth sells the landscape.

The engineering claim: a horizontal track that is **one transform on one
element**, keyboard-traversable, correct on resize, and that becomes a sane
vertical list on mobile. Most horizontal-scroll sections on the web fail at least
two of those.

## Art direction

Warm off-white ceramic ground, clay and terracotta mid-tones, a deep tidal blue
for depth and accent. Photography is warm daylight, shallow depth of field,
ceramic and paper textures. Fraunces at a soft optical size for headings; Inter
for everything functional. Rounded corners, soft shadows, nothing hard-edged.
It should feel like a well-made paper bag.

## Scenes

### 1. Hero
Server-rendered `<h1>` (LCP) over a warm still. Three parallax layers at
`speed={-0.18}`, `{-0.08}` and `{0.06}` — sky/haze, headland, foreground rocks.
Depth without movement sickness: nothing exceeds 0.2.

### 2. The journey — horizontal track
**The scene.** `StickyStage` pins for a height computed from the track width, and
translates the track on `x`.

Spec:
- Five panels: Origin → Altitude → Process → Roast → Cup. Each has a heading,
  ~50 words, and one image.
- **One `gsap.to(track, { x: () => -(trackWidth - innerWidth) })`** — a single
  transform on a single element. Never per-card transforms.
- `end: () => '+=' + (trackWidth - innerWidth)`, `invalidateOnRefresh: true`,
  `scrub: 0.6`.
- Within each panel, a secondary `Parallax speed={0.05}` on the image gives
  internal depth as it crosses the viewport.
- A progress indicator (5 dots) reflects the active panel. It is a real
  `<nav>` with buttons that scroll to each panel — which is also how the track
  becomes keyboard-operable.
- **Keyboard**: tabbing to a panel's focusable content must scroll the track to
  bring it into view. Implement with a `focusin` handler that sets scroll
  position via the ScrollTrigger's `scroll()` — not `scrollIntoView`, which
  fights the pin.

### 3. The roast curve
A line chart drawn with SVG `stroke-dashoffset` as it enters, with temperature
labels appearing at points along it. Static SVG, no charting library. Under
reduced motion the line renders fully drawn.

### 4. The range
A grid of bags. Motion `layout` animation: filtering by roast level re-flows the
grid with `layoutId` continuity. This is the one place layout animation is used
outside the hub. `AnimatePresence` for entering/leaving cards.

Hover: bag tilts 3° with a soft shadow lift. Coarse pointer: no tilt.

### 5. Subscription (concept)
Three tiers as cards, `Reveal` staggered, one highlighted. The CTA opens the
concept-work modal.

### 6. Close
Roastery note, `ConceptBadge`.

## Assets

| Asset | Spec | Source |
|---|---|---|
| Hero parallax layers | 3 × WebP, 1920px, ≤ 180 KB each | Stock landscape, separated in an editor, or a single image with CSS-layered gradients |
| 5 panel images | 1200px WebP, ≤ 140 KB each | Pexels / Unsplash, colour-graded to theme |
| 6 product stills | 800px WebP, ≤ 80 KB each | Stock ceramic/bag photography |
| Ceramic texture | ≤ 60 KB, tiled | ambientCG, CC0 |
| `poster.webp` | 1600px | Hub card |

Grade every image toward the theme's warm ceramic + tidal blue so mixed sources
read as one shoot. No recognisable faces.

## Fallbacks

| Condition | Behaviour |
|---|---|
| `prefers-reduced-motion: reduce` | Track un-pins and becomes a **vertical stack** of the five panels. Parallax layers static. Roast curve fully drawn. Layout animations off (grid re-renders instantly). No tilt. |
| Viewport < 1024px | Track becomes either a vertical stack or a native `overflow-x: auto` scroller the user drives. **Never an auto-driven horizontal track on touch** — it fights the native gesture. |
| Low tier | Parallax off (layers static), tilt off, track vertical. |
| No JS | Vertical stack, all copy and images present. |

## Acceptance criteria

- [ ] The horizontal track is driven by exactly one transform on one element
      (verified by reading the code and by the Layers panel showing one promoted
      layer, not five).
- [ ] Track end value is a function + `invalidateOnRefresh: true`; resizing from
      1440 → 768 → 1440 during scroll leaves the track correct, not offset.
- [ ] Tabbing through the track's focusable content scrolls each panel into view;
      focus is never trapped and the last panel is reachable.
- [ ] Dot navigation works with keyboard and moves the track correctly.
- [ ] No parallax layer exceeds `|speed| = 0.2`.
- [ ] Reduced-motion pass: vertical stack, nothing moves, roast curve fully drawn,
      grid filter instant.
- [ ] Mobile pass at 390px: no pinned horizontal track; the native gesture is not
      intercepted anywhere on the page.
- [ ] Grid filtering with layout animation does not exceed 200ms TBT on the
      mobile profile; if it does, drop to a cross-fade.
- [ ] Route total payload < 1.6 MB; route JS < 300 KB gzip.
- [ ] Lighthouse mobile: LCP < 2.3s, TBT < 200ms, CLS < 0.1.
- [ ] `curl /tidepool` contains all five panel headings and bodies.
