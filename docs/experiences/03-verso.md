# Verso — `/verso`

**Fictional brand:** Verso — an independent type foundry.
**Positioning:** "Letters with a temper."
**Signature technique:** Kinetic typography (GSAP SplitText).
**Secondary technique:** Native CSS scroll-driven reveals.
**Theme:** `.theme-verso` — paper-light, editorial, ink on cream, high contrast. Boska / Gambetta (Fontshare).

**Build this first.** It is the cheapest page in bytes, the richest in perceived
craft, and it forces the type system, the `SplitLines` primitive and the reduced-
motion contract to be solved before anything heavier lands.

## Why this technique for this brand

A type foundry's entire product is letterforms. The only honest way to sell them
is to make them behave — stretch, settle, break across lines, recombine. And
kinetic typography is the discipline most often done badly: split text that
breaks screen readers, splits that happen before fonts load and produce wrong
line breaks, char-splits on paragraphs that create a thousand DOM nodes. Doing it
correctly is a specific, legible skill.

Byte cost is near zero, which makes this the page that proves the whole premise:
maximum visual impact, minimum payload.

## Art direction

Warm cream paper, near-black ink, one saturated red accent for rules and marks.
Asymmetric editorial grid with deliberate overhangs into the margins. Large
display serif against a low-contrast body serif. Hairline rules, generous
leading, no imagery except one scanned-paper texture used at very low opacity.
It should look like a beautifully-set specimen book that happens to move.

## Scenes

### 1. Masthead
The foundry name at `--text-4xl`, `text-wrap: balance`, negative tracking.
`SplitLines by="chars"` — this is short enough (a single word) to justify chars.
Characters rise and settle with a 30ms stagger and `--ease-out-expo`. One line of
positioning below in `by="lines"`.

**The `<h1>` is the LCP element.** Split happens after `document.fonts.ready`;
until then the text is visible and unsplit, so nothing is hidden waiting on a
font. Never animate from `opacity: 0` on an element that is the LCP candidate —
reveal by transform only, or accept the LCP penalty knowingly.

### 2. The specimen — pinned weight axis
`StickyStage` pins for **180svh**. A single word set at display size sits centre.
Scroll progress drives a variable-font axis (`wght`, and `opsz` if the family
exposes it) from light to black, while a small readout shows the numeric value.

Spec:
- Animate `font-variation-settings` via GSAP on a CSS custom property, not
  per-character. One element, one property.
- `ease: 'none'`, `scrub: 0.5`.
- The readout is a real `<output>` element, `aria-live="off"` (it is decorative;
  the weights are also listed as text below).
- **Requires a variable font.** Boska is variable; confirm the weight axis range
  before building, and fall back to Fraunces (Google, variable) if not.

### 3. Line-break choreography
A paragraph of copy re-flows as the visitor scrolls: lines stagger in with a
mask-wipe (`clip-path`), 80ms apart. `SplitLines by="lines"` with a re-split on
resize (debounced, then `ScrollTrigger.refresh()`).

This is the scene most likely to break. Lines must be re-split on resize and on
font load, or the reveal masks land in the wrong places.

### 4. Glyph grid
The character set as a grid. Native CSS scroll-driven reveal:

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .glyph { animation: glyph-in linear both; animation-timeline: view(); animation-range: entry 10% cover 30%; }
  }
}
```

Firefox stable falls back to the final state, which is simply the grid — harmless.
Zero JS. Hovering a glyph scales it and shows its Unicode point.

### 5. In use — editorial spreads
Three mock magazine spreads built entirely in HTML/CSS (no images), each
demonstrating the family at a different size. `Reveal variant="mask"`.

### 6. The catalogue
Weights and styles as a real table, with a marquee of sample sentences above it
(`<Marquee>`, pauses on hover and offscreen, static under reduced motion).

### 7. Close
Licence tiers (fictional), `ConceptBadge`.

## Assets

| Asset | Spec | Source |
|---|---|---|
| Display face | Variable if possible | Boska (Fontshare, ITF Free) — **verify it is not a demo/personal-use listing** |
| Body face | Regular + italic | Gambetta (Fontshare) |
| Paper texture | ≤ 60 KB WebP, tiled | ambientCG / Poly Haven, CC0 |
| `poster.webp` | 1600px, for the hub card | Screenshot of the masthead |

Near-zero image payload. That is the point — this route should come in well under
600 KB total.

## Fallbacks

| Condition | Behaviour |
|---|---|
| `prefers-reduced-motion: reduce` | **`SplitText` is never applied.** All text renders plain and final. Weight axis sits at its mid value. No marquee. No mask wipes. |
| Firefox stable (no scroll-timeline) | Glyph grid renders at final state via the `@supports` fallback. Nothing else differs. |
| Low tier | Marquee static; specimen pin still works (it is one property on one element — genuinely cheap). |
| Fonts fail to load | System serif stack; layout must not collapse. Test with fonts blocked in DevTools. |
| No JS | Everything readable, unsplit, fully laid out. |

## Acceptance criteria

- [ ] `SplitText` containers carry `aria-label` with the original text; generated
      spans are `aria-hidden="true"`. Verified with a screen reader or the
      accessibility tree.
- [ ] `SplitText.revert()` runs on unmount; navigating away and back does not
      accumulate DOM nodes (compare node counts).
- [ ] Splitting happens **after** `document.fonts.ready`, followed by
      `ScrollTrigger.refresh()`. No wrong line breaks on first paint.
- [ ] Re-split on resize is debounced and produces correct masks at 390 / 768 /
      1440px.
- [ ] `by="chars"` is used only on strings under 30 characters. Grep confirms.
- [ ] Glyph grid renders correctly with `animation-timeline` unsupported
      (test in Firefox stable or by disabling the feature).
- [ ] Reduced-motion pass: no splits applied anywhere, all copy plain and final.
- [ ] Route total payload < 600 KB; route JS < 260 KB gzip.
- [ ] Lighthouse mobile: Perf ≥ 93, LCP < 2.0s, CLS < 0.05.
- [ ] `curl /verso` contains every heading, paragraph and catalogue row as plain
      text.
- [ ] Marquee pauses on hover, on focus-within, and when offscreen.
