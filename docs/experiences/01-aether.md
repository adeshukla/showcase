# Aether — `/aether`

**Fictional brand:** Aether — a running shoe.
**Positioning:** "A running shoe that disappears."
**Signature technique:** Image-sequence → canvas scrub, GSAP-pinned (the Apple pattern).
**Secondary technique:** Motion staggered reveals.
**Theme:** `.theme-aether` — cold, clinical, product-lit. Near-black, electric green accent. Unbounded / Inter.

This is the flagship "wow" page and the hardest one to get right. Build it after
Verso and Tidepool, when the primitives are proven.

## Why this technique for this brand

A product whose pitch is *weightlessness* has to be shown rotating in empty
space, slowly, under the visitor's own control. Video cannot do that — scrubbing
a `<video>` element stutters because seeking to a non-keyframe forces the decoder
back to the previous keyframe, and Android handles it badly regardless. A frame
sequence drawn to canvas is frame-exact everywhere. This is exactly what Apple
does on its product pages (the AirPods Pro hero is a 148-frame sequence), and
doing it correctly — with the preload strategy, the memory handling and the
mobile fallback — is the demonstrable skill.

## Art direction

Seamless near-black backdrop, one hard key light, one cool rim. The shoe is the
only object. Type is tight, technical, almost spec-sheet: monospaced labels, huge
display numerals for the stats. Colour appears only as the accent — a single
electric green — used for rules, active states and one lens-flare-like gradient.

## Scenes

### 1. Hero — the claim
Server-rendered `<h1>` (the LCP element) over a static poster frame. Product name,
the one-line claim, a spec line. `SplitLines` reveal on the headline, `Reveal` on
the supporting copy. No scroll dependency, no canvas yet.

### 2. The scrub — 360° of nothing
**The scene.** `StickyStage` pins a full-viewport section for **300svh**. A canvas
fills it; the shoe rotates a full turn as the visitor scrolls. Three captions
fade in and out at fixed progress beats (0.15, 0.5, 0.85), each one a claim about
the product. The captions exist in the DOM from the start — animation changes
their opacity and y, never their presence.

Spec:
- **84–100 frames**, 1600px wide, WebP q80, desktop set. Mobile set at 800px.
- Pin height 300svh → on a 900px viewport that is 2700px of scroll →
  **~30px per frame** at 90 frames. Inside the 25–50px band.
- `scrub: 0.5`, `ease: 'none'`, `snap: { frame: 1 }`, `invalidateOnRefresh: true`.
- Two-pass preload: every 8th frame first, then the rest at low priority, yielding
  to the main thread every ~8ms.
- `createImageBitmap(blob, { resizeWidth: drawWidth, resizeQuality: 'high' })`;
  `.close()` every bitmap on teardown.
- `nearestLoaded(index)` so a gap never shows a blank canvas.
- DPR capped at 2. Canvas backing store sized to `cssWidth * dpr`, redrawn on
  resize with a debounced `ScrollTrigger.refresh()`.
- `<canvas aria-label="…">` plus the equivalent claims as real text in the
  fallback.

### 3. Spec grid
Four to six numbers (weight, drop, stack, materials) as large display numerals.
`Reveal` with 60ms stagger, counters animating from 0 only on first view, and
only under `no-preference`. Under reduced motion the final numbers render
directly.

### 4. Materials — split detail
Two-column: a macro still of the upper, and copy. A `Parallax speed={-0.12}` on
the image inside a clipped frame. Nothing else.

### 5. Colourways
Three variants. Clicking one cross-fades the poster and shifts the accent
custom property, animated via Motion. This is the only interactive state on the
page and it must be keyboard-operable (radio group semantics).

### 6. Close
Price, drop date, a CTA that goes nowhere real (it is concept work — the button
opens a short modal saying so). `ConceptBadge` in the footer.

## Assets

| Asset | Spec | Source |
|---|---|---|
| Frame sequence, desktop | 84–100 × WebP, 1600px, **≤ 5 MB total** | Free-stock product/rotation clip → `scripts/frames.mjs` |
| Frame sequence, mobile | same count, 800px, ≤ 1.5 MB | same |
| `poster.webp` | 1600px, ≤ 140 KB | frame ~30 of the set |
| 3 colourway stills | 1200px WebP | stock, colour-graded to theme |
| 1 macro material still | 1600px WebP | stock |

Source the clip from Pexels / Mixkit / Coverr. Requirements: locked-off camera or
one continuous rotation, plain background, 3–6 seconds, **no recognisable face or
real brand mark** (a real logo on a fictional shoe brand is the worst possible
combination). Record the licence in `content/credits.ts` in the same commit.

## Fallbacks

| Condition | Behaviour |
|---|---|
| `prefers-reduced-motion: reduce` | Section un-pins. Canvas mounts, draws the poster frame once, stops. Three captions render as a normal stacked list. |
| Viewport < 1024px | Canvas never mounts. Poster `<img>` + stacked captions. **This is the default mobile experience and it must still look intentional.** |
| Low tier / saveData | Same as mobile. No frame byte is fetched. |
| Mid tier ≥ 1024px | Mobile (800px) frame set, same behaviour otherwise. |
| No JS | Poster + all copy. Fully readable. |

## Acceptance criteria

- [ ] Frame set total ≤ 5 MB; measured number recorded in the scene header comment.
- [ ] Scroll-distance-per-frame between 25 and 50px at 900px viewport height;
      number recorded in the header comment.
- [ ] Scrubbing is smooth on a fast flick with no visible gaps or blank frames
      (verified after a hard reload with an empty cache, 4× CPU throttle).
- [ ] No frame bytes requested until the section is within `200%` rootMargin.
- [ ] rAF is not running when the section is offscreen (verified in the
      Performance panel).
- [ ] All bitmaps closed on unmount; heap returns to baseline after navigating
      away and back (Memory panel, two snapshots).
- [ ] Reduced-motion pass: no pin, one static frame, all three captions readable.
- [ ] Mobile pass at 390px: poster path only, zero frame requests in the Network
      tab, page still looks designed.
- [ ] Tabbing into the pinned section scrolls it into view; focus is never
      trapped.
- [ ] Lighthouse mobile: LCP < 2.5s, TBT < 200ms, CLS < 0.1.
- [ ] `curl /aether` contains every heading, caption, and spec number.
- [ ] Canvas has an `aria-label`; captions are real text, not canvas-drawn.
