# Monolith — `/monolith`

**Fictional brand:** Monolith — a machined titanium desk clock.
**Positioning:** "One block. One hand. One hundred years."
**Signature technique:** React Three Fiber scroll-driven 3D with HDRI lighting.
**Secondary technique:** GSAP pinned captions.
**Theme:** `.theme-monolith` — warm graphite, museum lighting, generous space. Instrument Serif / Familjen Grotesk.

**This is the highest-risk page. It is deliberately scheduled last (v1.1) so it
cannot block the launch.** If the schedule slips, this is the first page cut.

## Why this technique for this brand

An object whose entire pitch is *machining* — surface, edge, weight, the way
light moves across brushed metal — cannot be sold with a photograph. Real-time
lighting on a real mesh, which the visitor can turn, is the argument. And WebGL
used for *atmosphere* rather than spectacle (lighting one object like a museum
exhibit) is a more mature demonstration than a particle field.

The engineering claim being made here is not "I can mount a Three.js canvas." It
is "I can ship WebGL that renders on demand, disposes cleanly, degrades on
mobile, and still passes Core Web Vitals."

## Art direction

A dark warm-grey room. One large soft key from above-left, one narrow warm rim.
The object floats at the centre of a wide, mostly-empty frame. Type is
editorial-serif, small, set far from the object — the composition is a plinth and
a wall label. No gradients, no glow, no bloom beyond a whisper.

## Scenes

### 1. Hero — the wall label
Server-rendered `<h1>` (LCP) and a short paragraph, set left, with a static
pre-rendered render of the object on the right. **The 3D canvas does not mount
here.** The hero is an `<img>`. This is the single most important decision on
the page for LCP.

### 2. The turn
`StickyStage` pins for **250svh**. The R3F canvas fades in over the hero still
once ready. Scroll progress drives:
- camera azimuth 0 → 140° around the object,
- camera elevation a gentle arc (no full orbit — it reads as a showroom turntable,
  not a spin),
- one directional light's angle, so the highlight travels across the brushed face,
- three captions at progress beats 0.2 / 0.55 / 0.9.

Spec:
- `<Canvas dpr={[1, 2]} frameloop="demand" gl={{ antialias: true, powerPreference: 'high-performance' }}>`
- `invalidate()` called from the GSAP scrub's `onUpdate`. **The loop never runs
  continuously.** No `useFrame` auto-rotation.
- Lighting: one `<Environment files="/hdri/studio-1k.hdr" />` (Poly Haven, CC0)
  plus one directional light. No area lights, no shadows beyond a baked contact
  shadow plane.
- Postprocessing: none on mid tier; at most a single subtle vignette pass on high.
- `useGLTF.preload` called only when the section is near, not at module scope.
- Full dispose on unmount: geometries, materials, textures, the renderer's
  context. Verify with a heap snapshot.

### 3. Detail crops
Three pre-rendered macro stills (not live 3D) — edge chamfer, dial face, base.
`Reveal` with stagger, `Parallax speed={0.08}` on each. Cheap, and it gives the
eye a rest from the canvas.

### 4. Materials / spec
Two-column spec table as real HTML. Static.

### 5. The exploded view
An SVG line drawing of the components, drawn in with DrawSVG as it enters. Kept
deliberately 2D — a second WebGL scene would breach the two-technique ceiling.

### 6. Close
Edition size, price, concept-work note, `ConceptBadge`.

## Assets

| Asset | Spec | Source |
|---|---|---|
| `monolith.glb` | **< 3 MB**, Draco-compressed, 1024px WebP textures | Sketchfab CC0 (verify per model) or self-modelled in Blender |
| `studio-1k.hdr` | < 1.5 MB | Poly Haven, CC0 |
| `hero-render.webp` | 1600px, ≤ 160 KB | Rendered from the same scene in Blender, so the still and the live scene match |
| 3 detail crops | 1200px WebP | Rendered or stock, colour-graded |
| `poster.webp` | 1600px | For hub card + WebGL fallback |
| Exploded-view SVG | ≤ 20 KB after SVGO | Drawn |

Prefer a self-modelled or CC0 model. A simple machined block with a single hand
is genuinely modellable in Blender in an evening, and it avoids the licence
ambiguity of Sketchfab's mixed terms.

## Fallbacks

| Condition | Behaviour |
|---|---|
| `prefers-reduced-motion: reduce` | Canvas never mounts. `poster.webp` + stacked captions. (Rendering one frame and freezing is also acceptable, but the poster is cheaper and looks the same.) |
| Viewport < 1024px | Canvas never mounts. Poster + captions. |
| Low tier / saveData | Poster. No `.glb`, no `.hdr` requested. |
| Mid tier ≥ 1024px | Canvas mounts at `dpr={[1, 1.5]}`, no postprocessing, simplified lighting. |
| WebGL unavailable / context lost | Poster, silently. Handle `webglcontextlost` and swap without an error state. |
| No JS | Poster + all copy. |

## Acceptance criteria

- [ ] LCP element is the hero `<h1>` or hero `<img>` — **never** the canvas;
      confirmed in Lighthouse LCP attribution.
- [ ] `frameloop="demand"`; the Performance panel shows no rAF activity when the
      section is offscreen or when scroll is idle.
- [ ] `.glb` + `.hdr` are not requested until the section is near.
- [ ] `.glb` < 3 MB, `.hdr` < 1.5 MB, lazy scene chunk < 350 KB gzip.
- [ ] Navigating away and back returns the heap to baseline (two snapshots) —
      proves full disposal.
- [ ] `webglcontextlost` swaps to the poster with no visible error.
- [ ] Mobile pass at 390px: poster only, zero `.glb`/`.hdr` requests.
- [ ] Reduced-motion pass: static, complete, all captions readable.
- [ ] Sustained scroll through the pinned section holds ≥ 50 fps on a high-tier
      desktop and does not exceed 200ms TBT on the mobile profile.
- [ ] Lighthouse mobile: LCP < 2.5s, TBT < 200ms, CLS < 0.1.
- [ ] `curl /monolith` contains every heading, caption and spec row.
