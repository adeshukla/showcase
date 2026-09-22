# 04 — Animation System

Read this before writing any animation. It decides which library does which job,
what the shared primitives are, and what is forbidden.

## 1. Library split — which tool for which job

Four tools. The boundary between them is not taste; it is capability.

| Job | Tool | Why |
|---|---|---|
| Pinning, scrubbing, multi-step scroll timelines, canvas sequence driver, horizontal tracks, SVG path drawing/morphing | **GSAP + ScrollTrigger** | Nothing else pins and scrubs with this control. Now fully free including SplitText, DrawSVG, MorphSVG. |
| Component-level: `AnimatePresence`, layout animation, hover/tap micro-interactions, simple progress/parallax via `useScroll`+`useTransform` | **Motion (`motion/react`)** | React-native ergonomics. **Not** for entrance reveals: Motion server-renders `initial`, which ships content as `opacity:0` (see `<Reveal>`). |
| Cheap decorative reveals, progress rails, sticky-header states | **Native CSS scroll-driven animations** | Compositor-threaded, zero JS. Progressive enhancement only — not Baseline. |
| Smooth scroll / inertia | **Lenis** | Runs on native scroll, so `position: sticky`, anchors, keyboard nav and screen readers keep working. |

Plus **React Three Fiber** for the one WebGL page and **dotLottie** for vector
micro-animations.

### Hard boundaries
- **Never drive the same property from two libraries.** A node is owned by GSAP
  or by Motion, never both. Ownership is declared in the scene's file header
  comment.
- **Never use Motion's `useScroll` for a pinned scene.** Pinning is GSAP's job.
- **Never use CSS scroll-driven animation for anything load-bearing.** If Firefox
  stable falling back to the final state would break the page, it is the wrong
  tool. (Support is ~82% and still flagged in Firefox stable as of mid-2026.)
- **Never hand-roll a scroll listener.** Everything goes through ScrollTrigger,
  Motion, or `useNearViewport`.
- **Never call `requestAnimationFrame` directly in a component.** Register with
  the rAF governor (§6).

## 2. The reduced-motion contract

This is the most important section in the document.

`prefers-reduced-motion: reduce` is not "make it faster". It is: **the page must
present its complete, final, readable state with no scroll-linked or automatic
movement.**

| Technique | Reduced-motion behaviour |
|---|---|
| Entrance reveals | Render at final state. No opacity/transform transition. |
| Parallax | Layers sit at their rest offsets. No movement. |
| Pinned scrub scenes | Section un-pins, becomes normal document flow. Canvas draws **one representative frame** (usually the poster) and stops. Captions render as a normal stacked list. |
| WebGL | Render one frame, then `frameloop="never"`. No auto-rotation, no camera drift. Or serve the poster image and never mount the canvas at all on low tier. |
| Kinetic type | Text renders as plain, unsplit, final-state text. `SplitText` is never applied. |
| Horizontal scroll track | Becomes a vertically stacked list, or a native `overflow-x: auto` track the user drives themselves. Never auto-driven. |
| SVG path drawing | Paths render fully drawn. |
| Lottie | `autoplay={false}`, first frame shown as a static poster. |
| Lenis | Not instantiated. Native scroll only. |
| Marquees, loops, video backgrounds | Paused, first frame shown. |
| Hub hover previews | Static poster image; video never plays. |

Implementation:

```ts
// lib/motion/reducedMotion.ts
export function useReducedMotionPref(): boolean   // reactive, from MotionProvider
export const prefersReduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
```

Every scene reads the hook and **branches at mount**, not by disabling
animations after they start. CSS-side, wrap decorative motion in:

```css
@media (prefers-reduced-motion: no-preference) { /* motion here */ }
```

…rather than undoing it in a `reduce` block. Opt-in, not opt-out.

**Testing is mandatory per scene.** Chrome DevTools → Rendering → Emulate CSS
media feature `prefers-reduced-motion`. A scene is not done until it has been
seen in both states. This is an explicit acceptance criterion on every brief.

## 3. Shared primitives

Five components. Use them; do not re-implement their behaviour inline.

### `<Reveal>`
Entrance animation for a block of content.
```tsx
<Reveal as="section" variant="rise" delay={0.1} stagger={0.06}>…</Reveal>
```
- Variants: `rise` (y+opacity), `fade`, `mask` (clip-path wipe), `scale`.
- **IntersectionObserver + CSS transitions, no animation library.** The server
  HTML is always the visible final state; after hydration only items below the
  fold are armed, then revealed once as they enter. (It was Motion
  `whileInView` until Phase 3, which shipped 13 elements on /verso as
  `opacity:0` in the HTML — see `DECISIONS.md`, 2026-09-22.)
- `stagger` applies to direct children, by wrapping each in its own element.
  **When `as` is a list, pass `itemAs="li"` and give Reveal the item *content*
  rather than `<li>` elements** — otherwise the wrapper sits between `<ul>` and
  `<li>` and destroys the list semantics (Lighthouse: `list` / `listitem`).
- Under reduced motion: renders children with no wrapper animation at all.
- Default for 90% of reveals. Do not write a bespoke reveal without a reason.

### `<Parallax>`
```tsx
<Parallax speed={-0.15} clamp>…</Parallax>
```
- `speed` is a multiplier of scroll delta, range −0.4…0.4. Beyond that it reads
  as broken.
- Implemented with ScrollTrigger + `gsap.quickSetter` on `y`, or Motion
  `useTransform` for simple cases — **pick one per scene**, stated in the header
  comment.
- `clamp` prevents the layer travelling outside its container.
- Reduced motion: static.

### `<StickyStage>`
The pin primitive. Wraps GSAP pinning so no scene hand-writes `pin: true`.
```tsx
<StickyStage
  height={300}                    // svh of scroll the pin consumes
  onProgress={(p) => …}           // 0→1, called from the GSAP scrub
  scrub={0.5}
  enabled={allowsHeavyScene(…)}   // false behaves exactly like reduced motion
>
  <YourScene />
</StickyStage>
```

**Progress arrives by callback, never by re-render.** An earlier draft of this
document showed a render prop, `{(progress) => …}`. That re-renders React on
every scroll frame, which is the single most reliable way to destroy INP. The
callback writes to a canvas, a ref or a custom property instead —
`app/%5Fdev/primitives/StageDemo.tsx` is the reference implementation.
- Sets `pin`, `start: 'top top'`, `end: () => '+=' + height-in-px`,
  `invalidateOnRefresh: true`, `anticipatePin: 1`.
- `scrub: 0.5` is the default (half a second of catch-up smoothing). `scrub: true`
  maps exactly to scroll but jitters on trackpads with short sequences.
- Reduced motion: renders children unpinned in flow with `progress = 0`.
- Handles `ScrollTrigger.refresh()` on font load and resize.

### `<SplitLines>`
Typography reveal via GSAP SplitText.
```tsx
<SplitLines as="h2" by="lines" stagger={0.08}>{copy}</SplitLines>
```
- Splits to lines by default; `by="chars"` only for short display headlines
  (< 30 characters) — char-splitting a paragraph is a performance and
  accessibility mistake.
- **Accessibility**: the element holds a visually-hidden copy of the original
  string plus an `aria-hidden` span containing the split fragments.
  `SplitText.revert()` in cleanup so the DOM is restored.
  Do **not** use SplitText's own `aria: "auto"`: it puts `aria-label` on the
  element, and `aria-label` is prohibited on elements with no implicit role —
  `<p>` and `<div>` included. Lighthouse reports `aria-prohibited-attr`; axe's
  WCAG-tagged ruleset does not catch it.
- Waits for `document.fonts.ready` before splitting, then
  `ScrollTrigger.refresh()`. Splitting before fonts load produces wrong line
  breaks.
- Reduced motion: renders plain text, never splits.

### `<Marquee>`
Infinite horizontal ticker. `transform: translate3d` on a duplicated track,
driven by the rAF governor. Pauses offscreen, pauses on hover, static under
reduced motion.

## 4. GSAP usage rules

> **Updated in Phase 3.** GSAP is never imported statically — load it with
> `loadGsap()` (`lib/motion/load-gsap.ts`) from an effect, and clean up with
> `gsap.context(…).revert()`. `useGSAP` is not used, because `@gsap/react`
> imports GSAP at module level and that put GSAP on the critical path. The
> sample below is the original shape, kept for the rules around it.
>
> **And:** with Lenis wired in, `lagSmoothing(0)` is on. Never create a tween
> that should start immediately inside a long task — defer it with
> `gsap.delayedCall(0, …)`, or it finds the whole stall already elapsed on its
> first tick and jumps straight to the end.

```tsx
'use client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);   // module scope, once

export default function Scene() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // every selector is scoped; every tween is auto-reverted on unmount
    gsap.to('.layer', { y: -80, ease: 'none', scrollTrigger: { /* … */ } });
  }, { scope: root, dependencies: [] });

  return <div ref={root}>…</div>;
}
```

- **Always `useGSAP` with `scope`.** Never `useEffect` + manual cleanup. The
  scope gives selector isolation and automatic revert; hand-rolled cleanup leaks
  ScrollTriggers on route change, which is the classic symptom of a site that
  gets slower the longer you browse it.
- Register plugins at module scope in the client component file, once.
- Any `end` value that depends on viewport must be a **function** plus
  `invalidateOnRefresh: true`.
- Prefer one timeline with labels over many independent tweens on the same
  trigger.
- `ease: 'none'` for anything scrubbed. Easing a scrubbed tween fights the user's
  scroll.
- Call `ScrollTrigger.refresh()` after fonts load and after any dynamic import
  changes layout height. Do it once, debounced, in `MotionProvider`.
- Never `ScrollSmoother` — Lenis is the smooth-scroll layer here, and running
  both is a conflict.

## 5. Motion usage rules

```tsx
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
```

- Import from `motion/react`. Never `framer-motion` (old package name).
- Use `useReducedMotion()` from Motion inside Motion-driven components; use the
  provider hook for anything cross-cutting. They read the same media query.
- `whileInView` with `viewport={{ once: true }}` for reveals. `once: false` means
  the animation re-runs on every pass, which costs INP for no benefit.
- Layout animations (`layout`, `layoutId`) are for the hub card → experience
  transition only. They are expensive; do not sprinkle them.
- Keep variants in the component file, not a shared variants module — shared
  variants become a dumping ground.

## 6. The rAF governor

One loop per page. `lib/perf/rafGovernor.ts`:

```ts
register(id: string, cb: (t: number, dt: number) => void, priority?: number): () => void
```

- Starts the loop on first registration, stops it entirely when the last
  callback unregisters.
- Skips a callback whose owning element is offscreen (each registration carries
  an `IntersectionObserver`-backed `isVisible` flag).
- Under reduced motion, one-shot callbacks are invoked once and unregistered.
- GSAP's own ticker is separate and that is fine — the governor exists for
  canvas/WebGL/marquee loops that are not GSAP tweens.

**The single biggest performance win in this project** is that a canvas outside
the viewport does not render. The governor is how that is guaranteed rather than
remembered.

## 7. Scene lifecycle

Every scene follows the same five states:

1. **Server-rendered fallback** — real HTML text plus a poster image, inside
   `SceneMount`'s `children`. Always present, always indexable.
2. **Near** (IntersectionObserver, `rootMargin: '200% 0px'`) — dynamic import
   begins, assets start preloading. Nothing animates yet.
3. **Ready** — assets decoded, GSAP timeline built, scene swaps in over the
   fallback with a short cross-fade. If assets are still loading, the fallback
   stays; never show an empty box.
4. **Active** (in viewport) — rAF callbacks run, ScrollTrigger drives.
5. **Dormant** (out of viewport) — rAF unregistered, WebGL `frameloop="never"`,
   video paused. State kept so re-entry is instant. On route change, everything
   is disposed: bitmaps closed, textures/geometries disposed, triggers killed.

`SceneMount` implements 1–3 and 5. The scene implements 4.

## 8. Motion design language

So the five pages read as one author despite different art direction:

- **Easing**: `--ease-out-expo` for entrances, `--ease-in-out-quint` for
  position changes, `--ease-out-back` sparingly for playful accents (Tidepool and
  Halcyon only). Linear for anything scrubbed.
- **Durations**: 200ms micro-interaction, 450ms standard entrance, 900ms scene
  transition. Nothing over 1.2s that the user did not initiate.
- **Stagger**: 40–80ms between siblings. Above 100ms it feels sluggish.
- **Distance**: entrance translations 16–48px. Large display type may use up to
  10% of its own height. Never a full viewport height for a simple reveal.
- **Scroll-distance-per-frame** for scrubbed sequences: **25–50px**. Below 25 it
  skips on a fast flick; above 50 it feels stalled.
- **Restraint rule**: at most two elements animate simultaneously in the reader's
  focal area. Backgrounds may move; text and its neighbour should not both.

## 9. Forbidden

- Animating `width`, `height`, `top`, `left`, `margin`, `padding`, `box-shadow`
  spread, or `filter: blur()` on large surfaces during scroll.
- Preemptive `will-change`. Add it only after profiling proves a specific need,
  and remove it when the animation ends.
- Scroll hijacking that overrides the user's scroll distance or direction
  (pinning is fine — it uses real scroll).
- Autoplaying audio.
- Anything flashing more than three times per second.
- `framer-motion`, Locomotive Scroll, ScrollSmoother, Spline, Rive, Theatre.js.
- Blocking content behind an intro animation longer than 1s, or any intro
  animation that cannot be skipped by scrolling or by pressing a key.
