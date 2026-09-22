# Build Plan: Heavily-Animated Scroll-Driven Showcase Site for devstash.me

## TL;DR
- **Build it on your existing stack** (Next.js 16 App Router, React 19, Tailwind v4, TypeScript, pnpm) with a **hybrid animation stack: GSAP + ScrollTrigger as the scroll spine, Motion for React component-level animation, native CSS scroll-driven animations for cheap reveals, Lenis for smooth scroll, and React Three Fiber for the one hero 3D moment.** NestJS cannot be used (it is a backend-only Node framework) — Next.js is the correct and only choice here.
- **Use the image-sequence-to-canvas technique** (not HTML5 `<video>` scrubbing) for the Apple-style scrubbing scene — this is literally what Apple does (the AirPods Pro hero is a 148-frame sequence). Budget 60–150 WebP frames capped at 1600–1920px, roughly 3–5 MB total, with a static-image fallback on mobile and under `prefers-reduced-motion`.
- **The honest risk is performance**: heavy scroll animation is the single biggest threat to INP and LCP, and your audience includes mid-range Android on Indian mobile networks. Cut scope for v1 (one WebGL scene, one scrubbing scene), gate everything behind IntersectionObserver, ship reduced experiences on mobile, and treat `prefers-reduced-motion` as a hard requirement, not an afterthought.

## Key Findings

### Licensing has changed in your favor (2024–2026)
- **GSAP is now 100% free, including every former Club plugin** (ScrollTrigger, ScrollSmoother, SplitText, MorphSVG, DrawSVG, Physics2D). Webflow acquired GreenSock on October 15, 2024, and dropped the paywall on **April 30, 2025**. GSAP's own 3.13 release note states: "the entire GSAP toolset is FREE, even for commercial use!" SplitText was rewritten with a ~50% file-size reduction. This removes the historical reason to avoid GSAP's premium plugins.
- **Framer Motion is now "Motion"** — announced November 12, 2024 by creator Matt Perry ("Framer Motion is now completely independent... Introducing Motion"). The npm package moved from `framer-motion` to `motion` in mid-2025, import path `motion/react`. Old `framer-motion` imports still work via auto re-export. React 19 / concurrent rendering is fully supported.
- **Native CSS scroll-driven animations sit at 82.58% global support** per caniuse as of June 2026: Chrome/Edge 115+, Safari 26 (Sept 2025), but **Firefox 152 (June 2026) is still behind the `layout.css.scroll-driven-animations.enabled` flag** — it's a named Interop 2026 priority so it's coming, but the feature is **technically not Baseline yet**. Use it as progressive enhancement wrapped in `@supports`, never as the sole mechanism for critical content.

### The technique realities
- Apple-style scrubbing is an **image sequence drawn to `<canvas>`**, not a video element. HTML5 `<video>` `currentTime` scrubbing stutters because of keyframe (GOP) spacing.
- **WebCodecs** is the newer path (ScrollyVideo.js, diffusionstudio/webcodecs-scroll-sync) — frame-perfect and hardware-accelerated, but still a W3C Working Draft (Aug 2026) and sensitive to encoding prep and browser support.

## Details

### A) REFERENCE SITES TO STUDY (each with the specific thing to steal)

**Apple product pages (the canonical references):**
- **Apple AirPods Pro page** — the hero "shifting light" scrub, a **148-frame** image sequence (confirmed via Apple's own asset URL and the CSS-Tricks teardown: `const frameCount = 148`). *Steal: the pinned-canvas frame-scrub pattern and the mobile static-image fallback.*
- **Apple Mac Pro / iPhone pages** — long-form scroll storytelling with pinned sections. *Steal: pacing — how captions fade in over discrete "beats" while the media scrubs.*

**Video scrubbing / image sequence teardowns to clone:**
- CSS-Tricks "Let's Make One of Those Fancy Scrolling Animations Used on Apple Product Pages" and GSAP Vault "Scroll Image Sequence" — working implementations.

**Scroll storytelling + GSAP (Site of the Day / Developer Award winners, 2025–2026):**
- **By-Kin** (by-kin.com) — Next.js + GSAP + Strapi; won Awwwards Site of the Day, the Awwwards Developer Award, an FWA, and CSS Design Awards Web of the Day. *Steal: weighted smooth scroll + editorial typography transitions that make the whole site feel like one continuous surface.*
- **Mat Voyce** (matvoyce.tv) — Awwwards Site of the Day + a GSAP Site of the Year 2025 nomination. Kinetic typography, SplitText-driven. *Steal: type-in-motion — letters that stretch, snap, and recombine on scroll without ever blocking reading.*
- **Uncommon Studio** (uncommonstudio.com.au) — Awwwards Site of the Day + Developer Award + FWA. *Steal: a grid that breaks at exactly the right moments; GSAP transitions that read like camera moves.*

**WebGL / 3D for atmosphere:**
- **Iventions** (iventions.com) — CSS Design Awards Website of the Month (Oct 2025) + Awwwards Site of the Day/Developer Award. Three.js "spotlit installation" per project. *Steal: WebGL used for atmosphere, not spectacle — lighting each project like an exhibit.*
- **Minh Pham** (minhpham.design) — Awwwards Site of the Day, developer score 7.77. GSAP layered over Three.js/WebGL, tasteful. *Steal: how to keep 3D from overwhelming the work it frames.*
- **Studios to reverse-engineer** (throttle CPU/network in DevTools and watch *how* they stay smooth): **Active Theory** (production-grade real-time WebGL that still ships to phones), **Lusion** (research-grade GLSL/shader/particle work), **Resn** (playful character-driven), **Obys Agency** (editorial typographic motion), **Unseen Studio** (restrained type-led motion).
- **Solar Journey** by John Stejskal — Awwwards Honorable Mention; interactive 3D solar system on Webflow + custom WebGL. *Steal: click-to-explore 3D navigation.*
- **OHZI Interactive** portfolio — Awwwards Site of the Day + Developer Award for WebGL; cursor-reactive GLSL distortion running 60fps desktop / 45–50fps mobile. *Steal: proving technical capability *is* the portfolio argument.*

**Where to hunt more:** awwwards.com/websites/scrolling, /websites/webgl, /websites/animation; FWA; CSS Design Awards; Godly.website.

### B) THE ANIMATION STACK — 2026 state and recommendation

**RECOMMENDED FINAL STACK:**
1. **GSAP + ScrollTrigger** — the scroll spine (pinning, scrub, timelines, the canvas image-sequence driver). Now fully free. Use `@gsap/react`'s `useGSAP()` hook. Its pinning/scrubbing depth beats Motion's `useScroll` for complex sequences.
2. **Motion (`motion/react`)** — component-level React animation: `whileInView`, `AnimatePresence`, layout animations, gesture/hover micro-interactions. `useScroll`+`useTransform` for simple parallax/progress bars. Runs on the browser's native ScrollTimeline where possible.
3. **Native CSS scroll-driven animations** (`animation-timeline: view()/scroll()`) — cheapest reveals/progress bars; compositor-threaded. Progressive enhancement wrapped in `@supports (animation-timeline: view())` and `@media (prefers-reduced-motion: no-preference)`. Firefox stable falls back to the final state (harmless).
4. **Lenis** — smooth scroll that syncs WebGL/GSAP to the DOM. It runs on native scroll (keeps `position: sticky`, anchors, the scrollbar, keyboard nav, and screen readers working) — unlike the old fixed-container-transform hijacking that gave smooth scroll its bad accessibility reputation. ~5kb. Still the industry standard; not a liability *provided* you also respect reduced-motion (wrap it in `no-preference` or fall back to `scroll-behavior: auto`).
5. **React Three Fiber + drei + @react-three/postprocessing** — the one hero 3D scene. **R3F v9 is required for React 19** (README pairing: "@react-three/fiber@9 pairs with react@19"; v9.5.0, Dec 30 2025, added React 19.2 support). v8 is React-18-only and incompatible.
6. **Lottie via `@lottiefiles/dotlottie-react`** — designer-made vector micro-animations. The dotLottie (.lottie) container is ZIP-compressed, 40–80% smaller than raw JSON, and its WASM renderer parses 2–3× faster.
7. **(Optional) Rive** — only if you genuinely need interactive state-machine animation; the ~200KB WASM runtime overhead means skip it unless you have 2+ interactive pieces.

**REJECTED / DEFERRED:**
- **Spline** — great for fast 3D authoring but the runtime is heavy; if used, isolate in a client component, lazy-load, and enable `renderOnDemand` (renders only when the scene changes). Prefer R3F for control and smaller payloads. Consider Spline only for a rapid prototype.
- **Theatre.js** — powerful timeline sequencing but adds complexity; GSAP timelines already cover your needs. Defer.
- **Locomotive Scroll** — superseded by Lenis (which now even powers parts of Locomotive).

**Next.js 16 App Router / React 19 integration rules:**
- Anything touching `window`/WebGL/canvas must be a **Client Component** (`'use client'`).
- Wrap R3F/Spline/canvas in `dynamic(() => import('./Scene'), { ssr: false })` — but `dynamic` with `ssr:false` must be **called from a Client Component** in App Router (it errors in a Server Component).
- **Never put `ssr:false` on above-the-fold LCP content** — it skips server HTML, delays paint, and hurts SEO. Server-render text/hero content; hydrate 3D as an island.
- Always give the dynamic component a **fixed-dimension loading skeleton** to avoid CLS.
- Register GSAP plugins once: `gsap.registerPlugin(ScrollTrigger)` inside the client component/hook, before any use.
- Combine `ssr:false` with conditional render (`{show && <Scene/>}`) so the chunk downloads only when actually needed, not just on navigation.

### C) VIDEO SCROLL SCRUBBING — the actual technique

**Approach 1 — Image sequence to canvas (RECOMMENDED, what Apple does):**
- Export numbered frames, preload them, draw the scroll-selected frame to `<canvas>`. Frame-exact on every browser; heavier to host.
- **Concrete numbers:** Apple AirPods Pro = **148 frames**. General production recommendation: **60–150 frames**. Under ~100 frames where precision matters → use images; longer with approximate scrub acceptable → use video. (Payload caveat: sources vary — one AirPods sequence has been measured at 65 PNGs / 15.2 MB uncompressed, which converts to roughly 1.7 MB as WebP; treat total payload as content-dependent, not a fixed figure.)
- **Resolution:** cap at **1600–1920px wide** for desktop (accept slight softness on the sharpest displays); ship a **second smaller set for phones**, selected at runtime from `window.innerWidth * devicePixelRatio`. **Cap DPR at 2** (`Math.min(window.devicePixelRatio||1, 2)`) — beyond that you allocate 3–4× the memory for no visible gain and drop frames on 3x phones.
- **Per-frame size:** roughly 40–80KB/frame at 1600px for a product on a plain background, 3–4× that for full photographic scenes (expert rule-of-thumb, content-dependent). Export 10 representative frames, measure, multiply.
- **Total payload budget:** keep it to "a few megabytes." A 60-frame 1920×1080 WebP sequence runs roughly **3–5 MB** (vs 15–20 MB as PNG). If it crosses a few MB, **cut frame count before quality** — viewers notice stepping far more than softness.
- **Scroll-distance-per-frame:** aim ~25–50px of scroll per frame. Under ~25px it skips visibly on a fast flick; over ~50px it feels stalled. (E.g. 3 viewport-heights on a 900px window = 2700px / 90 frames = 30px/frame.)
- **ffmpeg extraction (WebP, reduced fps, scaled):**
  `ffmpeg -i input.mp4 -vf "fps=20,scale=1600:-2" -c:v libwebp -quality 80 frames/frame-%03d.webp`
  (`fps=20` spreads frames evenly across the whole clip — `-vframes 60` would just take the first 60 and stop; `-2` keeps height proportional and even. WebP@80 is preferred over AVIF because AVIF decodes slower, and decode speed is exactly what you trade in a sequence.)
  JPEG alternative: `ffmpeg -i input.mp4 -vf "fps=1,scale=320:-1" -q:v 2 thumb_%3d.jpg` (`-q:v` range 2=best … 31=worst; 320×180@2 ≈ 9–12KB/frame, 640×360 ≈ 36–38KB).
- **Preloading:** two-pass — a coarse pass of every 8th frame (scrubbable almost immediately), then the rest in the background at low priority. Use `img.decode()` (resolves once decoded, so the first `drawImage` doesn't stall the main thread mid-scroll), `img.decoding='async'`, and `fetchPriority`. Keep a `nearestLoaded(index)` fallback so playback never shows a gap while frames stream in.
- **Memory:** an `ImageBitmap` holds *uncompressed* pixels — a 1920×1080 frame costs ~8MB RAM regardless of how small its WebP file is. 90 of those = >½ GB, which a phone won't tolerate. Mitigate with `createImageBitmap(blob, { resizeWidth: targetWidth, resizeQuality: 'high' })` (decodes off the main thread, straight down to canvas draw width) and call `bitmap.close()` on teardown. Escalate to `OffscreenCanvas` in a worker for very heavy sequences.
- **GSAP driver:** `gsap.to(playhead, { frame: frameCount-1, ease:'none', snap:{frame:1}, scrollTrigger:{ trigger, start:'top top', end:()=>'+='+Math.round(innerHeight*3), pin:true, scrub:0.5, invalidateOnRefresh:true }, onUpdate:()=>drawFrame(playhead.frame) })`. `scrub:0.5` adds half a second of catch-up smoothing; `scrub:true` maps exactly to scroll but can look jittery on trackpads with short sequences.

**Approach 2 — HTML5 `<video>` currentTime scrubbing (simpler, stutter-prone):**
- Stutters because seeking to a non-keyframe frame forces the decoder to work back from the prior keyframe. Fix by **forcing frequent keyframes** with ffmpeg's `-g` flag:
  - MP4/H.264: `ffmpeg -i in.mp4 -vf scale=1280:-1 -movflags faststart -vcodec libx264 -crf 18 -g 2 -pix_fmt yuv420p -an out.mp4`
  - WebM/VP9: `ffmpeg -i in.mp4 -vcodec libvpx-vp9 -g 10 -acodec copy out.webm`
  - Force keyint on H.264 directly: `-x264-params keyint=10:scenecut=0`
- **Keyframe-interval tradeoff:** default encoders emit one keyframe every ~72–100 frames; a keyframe every 5–10 frames scrubs smoothly but ~5× the file size; **Firefox needs a keyframe roughly every 2 frames** to be smooth.
- **Cross-browser:** Firefox is choppy with MP4, iOS Safari dislikes WebM — **serve both**. **Android handles native-scroll video scrubbing poorly** regardless of keyframes — another reason to prefer image sequences on mobile.

**Approach 3 — WebCodecs (newest, 2025–2026):**
- `VideoDecoder` decodes frames on demand, hardware-accelerated, off the main thread; you draw the resulting `VideoFrame` (a `CanvasImageSource`) to canvas. Needs a demuxer (Mediabunny / web-demuxer) to feed `EncodedVideoChunk`s.
- **Ready-made:** **ScrollyVideo.js** (React/Svelte/HTML, uses WebCodecs, solves buffering lag), **diffusionstudio/webcodecs-scroll-sync** (a `FrameDecoder` with `seek()`/`drawFrame()`), and **benfoxall/scrub** (built on the W3C mp4-decode sample). The WebCodecs spec is still a Working Draft (Aug 2026) — treat it as progressive enhancement with an image-sequence fallback.

### D) FREE ASSET SOURCES (with real license terms)

**Stock video:**
- **Pexels Videos** — Pexels License (CC0-like): free commercial use, no attribution for standard downloads. **Trap: API use *does* require attribution ("Photos/Videos provided by Pexels" + creator credit).** No model/property releases, zero indemnification (owned by Canva Germany GmbH).
- **Mixkit** — Mixkit Free License: commercial OK, no attribution, no watermark, no sign-up. **Check each clip is "Free License," not "Restricted License."**
- **Coverr** — free personal + commercial, no attribution; cannot redistribute clips as standalone files. New CC0 clips weekly, built for web backgrounds.
- **Videvo** — **mixed**: some clips are CC0/Royalty-Free (no credit), others are under the Videvo Attribution License (**credit required**). Check per clip.
- **Pixabay** — Pixabay License, no attribution; free account needed for full-res.

**Stock images:**
- **Unsplash** — irrevocable, worldwide, non-exclusive license; no attribution required (Unsplash itself says credit is "appreciated but not required"). **Traps: you cannot compile the library to build a competing service; the *API* has stricter attribution rules; Unsplash+ is a separate paid tier.**
- **Pexels / Pixabay** — as above.
- **Universal caveat:** none of these guarantee **model/property releases** — risky for recognizable faces/logos/private property in a commercial or ad context. For a portfolio this is low risk, but avoid prominent recognizable people/brands.

**3D models / HDRIs / textures:**
- **Poly Haven** — 100% **CC0** (public domain), no attribution; HDRIs (16k+), textures, and models. Lowest legal risk.
- **ambientCG** — CC0 textures/materials/HDRIs.
- **Quaternius** — CC0 stylized low-poly.
- **Kenney** — CC0 game-ready assets.
- **Sketchfab** — **mixed per-model licenses** — filter for "Downloadable" + CC0 and verify each; CC-BY requires credit.
- **Poly Pizza / Icosa Gallery** — the archived Google Poly catalog, mostly CC-BY.

**Lottie:** **LottieFiles** free tier — many free animations (check each individual license; some need attribution or a paid plan). Use the dotLottie format + `@lottiefiles/dotlottie-react`.

**SVG icons/illustrations:**
- **Lucide (1,500+), Heroicons (~300), Phosphor (9,000+, 6 weights), Tabler (5,900+), Feather, Bootstrap Icons, Iconoir, Remix** — all **MIT/ISC/Apache**, commercial OK, **no attribution** (MIT technically requires preserving the license notice in your source files, not an on-page credit). Lucide/Heroicons pair naturally with Tailwind.
- **unDraw** — open-license illustrations, free commercial, no attribution.
- **SVG Repo** — aggregator; **per-pack licenses vary** (MIT/CC0/CC-BY) — check the pack page.
- **Traps:** The Noun Project, Flaticon, and IconScout free tiers **require credit**; **Solar Icons are CC-BY 4.0 (credit required)**.

**Fonts:**
- **Google Fonts** — OFL/Apache, commercial OK. Bold display picks: Unbounded, Special Gothic, Funnel Display, Playfair Display, Fraunces (variable), Instrument Serif, Familjen Grotesk.
- **Fontshare** (Indian Type Foundry) — ITF Free License, personal + commercial across print/digital/broadcast, 100 families incl. variable fonts; e.g. Boska (high-contrast display serif), Gambetta. **Note: a few listings are "demo/personal use only" — verify the specific family.**
- Also: Velvetyne, The League of Moveable Type (open source).

**GIFs:** Prefer converting to `<video>` or animated WebP for performance; source from Pexels/Pixabay/Giphy but check licensing and avoid heavy raw GIFs.

### E) PERFORMANCE, ACCESSIBILITY & SEO REALITY CHECK

**Core Web Vitals 2026 thresholds (75th percentile of real users, CrUX, 28-day window):**
- **LCP < 2.5s**, **INP < 200ms**, **CLS < 0.1**. Set your own alerts tighter: INP > 160ms, LCP > 2.0s, CLS > 0.08. As of Safari 26.2 (Dec 12, 2025), LCP and INP are "Baseline Newly available" — every major browser can now measure them.
- **INP is the metric heavy animation breaks.** Per the July 2025 CrUX (HTTP Archive Web Almanac), 77% of pages had good INP (i.e. ~23% fail); by the May 2026 CrUX release, ~86.6% of origins passed, but the gap is heavily mobile — mobile INP passes ~77% vs desktop ~96.8%. Continuous scroll-linked JS, WebGL render loops, and layout thrash all inflate INP, and it is the hardest metric to fix (requires breaking long tasks and yielding to the main thread).
- LCP suffers if 3D/video/large media is your hero. CLS suffers from pop-in without reserved dimensions.

**Realistic payload budget** (mid-range Android, Indian mobile networks):
- Target **< 1.5–2 MB initial load** before below-fold assets; keep the total lean via per-scene lazy loading. The image-sequence and WebGL scenes must be **lazy, below the fold, and gated**.

**`prefers-reduced-motion` — hard requirement (WCAG 2.3.3):**
- Wrap all non-essential motion in `@media (prefers-reduced-motion: no-preference)`. In JS, check `window.matchMedia('(prefers-reduced-motion: reduce)')`; in Motion use the `useReducedMotion()` hook (reads the OS setting reactively).
- For the scrub scene: draw a single static frame and stop. For WebGL: render one frame and freeze. For entrances: collapse straight to the final state.

**Mobile strategy — degrade aggressively:**
- Serve a **static image instead of the image sequence** on phones/slow devices (Apple does exactly this).
- Consider **disabling WebGL on mobile** or serving a pre-rendered video/poster; continuous WebGL drains battery and causes thermal throttling.
- Pause every WebGL/canvas loop when offscreen — **an IntersectionObserver per animated component that cancels its `requestAnimationFrame` is the single biggest perf win** practitioners report (a canvas outside the viewport still renders every frame otherwise).

**Lazy-loading / code-splitting per scene:**
- Each scene = its own dynamically imported client component (`ssr:false`), with IntersectionObserver-gated init — don't `new Lenis()`, mount `<Canvas>`, or start GSAP timelines until the scene is near the viewport.
- Use `renderOnDemand` for Spline; cap DPR at 2 for R3F.

**SEO — keep content indexable:**
- **Server-render the actual text content** (headings, project descriptions) as real HTML; let animation only *reveal* it, never *contain* it. Do not hide indexable content behind `ssr:false` or inside a canvas.
- Use semantic markup; the scroll animation is a visual layer over server-rendered content.

**GPU / compositing discipline:**
- Animate **only `transform` and `opacity`** (compositor-threaded); avoid animating width/height/margin/top/left (layout thrash). Use `scaleX/scaleY`/`translate`.
- **Do NOT add `will-change` preemptively** — the browser promotes layers automatically; over-using it exhausts GPU memory.
- Watch GPU memory: uncompressed ImageBitmaps and large textures add up fast.

### F) SKILLS, TOOLS & PREPARATION

**Skills to level up (priority order):**
1. **GSAP ScrollTrigger mental model** — pinning, `scrub`, `start`/`end`, `snap`, `invalidateOnRefresh`, timelines. The backbone of the whole site.
2. **Canvas 2D + image-sequence rendering** — preloading, `drawImage`, DPR scaling, `createImageBitmap`.
3. **ffmpeg** — frame extraction and keyframe-forcing encodes (commands above).
4. **Three.js / R3F fundamentals** — `<Canvas>`, meshes, lights, `useFrame`, drei helpers (`useGLTF`, `Environment`, `OrbitControls`), loading GLTF/HDRIs, postprocessing.
5. **Shader basics (GLSL)** — even minimal, for a distinctive hero effect (Lusion for inspiration).
6. **SVG path work** — `stroke-dasharray`/`stroke-dashoffset` path drawing, MorphSVG, masking, DrawSVG.
7. **prefers-reduced-motion + performance profiling** — DevTools Performance panel, CPU/network throttling, Lighthouse, CrUX/Vercel Speed Insights.

**Tooling:**
- **Figma** — scene storyboarding / motion beats.
- **ffmpeg** — video/frame prep.
- **Squoosh / `sharp`** — image compression (WebP/AVIF), batch via a sharp script.
- **SVGOMG** — SVG optimization.
- **Blender basics** — light 3D model tweaks, GLTF export with Draco compression.
- **Rive / After Effects + Bodymovin (LottieFiles)** — vector animation authoring.
- **Vercel Analytics / Speed Insights** — field CWV monitoring.

**Reusable Claude Skill files worth authoring for this project:**
- **`gsap-scrolltrigger`** — pinning/scrub/timeline patterns + Next.js `useGSAP` client-component boilerplate + reduced-motion guards.
- **`image-sequence-scrub`** — the canvas + ffmpeg + preload + GSAP driver pattern, parameterized by frame count/resolution.
- **`r3f-nextjs`** — R3F v9 + React 19 dynamic-import/`ssr:false` boilerplate, DPR cap, IntersectionObserver pause, drei loaders.
- **`free-assets`** — the license cheat-sheet above so you never re-check.
- Extend your existing **`motion-animations`** with the `motion/react` rename and `useReducedMotion`; keep **`devstash`** and **`ui-ux-pro-max`** as project/brand context skills.

## Scroll Narrative / Scene-by-Scene Storyboard (8 scenes)

| # | Scene | Purpose | Animation technique | Asset needs |
|---|-------|---------|---------------------|-------------|
| 1 | **Hero / Identity** | "Adesh — designer-turned-developer" statement | SplitText kinetic type reveal (GSAP) + subtle WebGL/shader background OR a light Spline object | 1 display font; optional 1 light 3D object or shader |
| 2 | **The Craft Manifesto** | Short value statement | Native CSS scroll-driven text reveals + parallax layers | CC0 background texture (Poly Haven/ambientCG) |
| 3 | **Signature Scrub Scene** | The Apple-style wow moment showcasing a flagship DevStash product | Image-sequence → canvas, pinned, GSAP scrub; static fallback on mobile/reduced-motion | 60–150 WebP frames (free stock video → ffmpeg), ~3–5 MB |
| 4 | **3D Project Showcase** | One flagship project in 3D | R3F v9 scene, scroll-rotated model, drei `Environment` HDRI | 1 GLTF (Sketchfab CC0 / Poly Haven), 1 HDRI (Poly Haven) |
| 5 | **Projects Gallery** | The DevStash project grid | Motion `whileInView` staggered reveals + hover micro-interactions; GSAP horizontal-scroll section | Project screenshots (own), Lottie accents |
| 6 | **Process / How I Work** | Storytelling scene, scene-changes while scrolling | SVG path-drawing timeline (DrawSVG) + morph between steps + parallax | Custom/unDraw SVGs, Lucide icons |
| 7 | **Services / Freelance** | Convert interest (secondary to wow) | CSS scroll reveals + Lottie micro-animations | dotLottie animations (LottieFiles) |
| 8 | **Contact / Outro** | CTA + credits | Motion layout animation + subtle scrub loop or gradient shader | Fontshare display font, minimal |

*Rule: text content in scenes 5–7 is server-rendered HTML; animation only reveals it (SEO).*

## Phased Build Roadmap (solo dev, evenings/weekends alongside a full-time job)

**Phase 0 — Foundation (1–2 weeks):** Next.js 16 scaffold, Tailwind v4, Lenis + GSAP + `@gsap/react` wired, reduced-motion + performance harness, base layout & typography, deploy skeleton to Vercel.

**Phase 1 — Content & structure (1–2 weeks):** All scenes as server-rendered static content + semantic HTML first (works with zero animation). Guarantees SEO and a shippable baseline.

**Phase 2 — Core scroll layer (2–3 weeks):** GSAP ScrollTrigger pinning/scrub, Motion `whileInView` reveals, native CSS reveals, parallax. Scenes 1, 2, 5, 7, 8.

**Phase 3 — The scrub scene (2 weeks):** ffmpeg pipeline, frame optimization, canvas driver, two-pass preloading, mobile fallback. Scene 3.

**Phase 4 — The 3D scene (2–3 weeks):** R3F v9 setup, model/HDRI loading, scroll-driven camera/rotation, DPR cap, IntersectionObserver pause, mobile degradation. Scene 4.

**Phase 5 — SVG storytelling (1–2 weeks):** DrawSVG/MorphSVG path work. Scene 6.

**Phase 6 — Polish & perf (2 weeks):** CWV pass (INP/LCP/CLS), throttled-device testing, reduced-motion audit, lazy-load tuning, accessibility.

**Total: ~11–16 weeks** of evening/weekend work. Ship Phases 0–2 as a live v1 early; layer the wow scenes in.

## Performance Budget Table

| Metric / Asset | Budget | Notes |
|----------------|--------|-------|
| LCP | < 2.5s (alert 2.0s) | Server-render hero text; don't `ssr:false` the LCP element |
| INP | < 200ms (alert 160ms) | Break long tasks; gate animation init; the metric heavy animation breaks (mobile pass rate only ~77%) |
| CLS | < 0.1 (alert 0.08) | Fixed-dimension skeletons for all dynamic/3D components |
| Initial JS/HTML load | < 1.5–2 MB | Per-scene code splitting |
| Image-sequence scene | 3–5 MB, 60–150 frames | WebP ≤1600–1920px; static image on mobile |
| Per frame | 40–80 KB | Product on plain bg; measure 10 & multiply |
| 3D model (GLTF) | < 2–3 MB | Draco-compressed; 1 HDRI reused |
| DPR cap | 2 | For canvas + R3F |
| Fonts | ≤ 2 families, subset | `next/font`, `display: swap` |

## Recommendations (staged, with thresholds)

1. **Ship the static, server-rendered baseline first (Phases 0–2).** Benchmark: the site passes CWV green with animation off. If INP/LCP already fail here, fix before adding any wow scene.
2. **Add ONE scrub scene and ONE 3D scene for v1 — no more.** Benchmark before adding a second wow technique: the first ships at INP < 200ms and LCP < 2.5s on a throttled mid-range Android (4× CPU slowdown, Fast 3G) in Lighthouse.
3. **Gate every heavy scene behind IntersectionObserver + `ssr:false` dynamic import + reduced-motion + mobile fallback.** Non-negotiable — this is the difference between a portfolio that impresses recruiters and one that melts their phone.
4. **Author the four Claude Skills early** so patterns are reusable and consistent across scenes.
5. **Monitor field data** via Vercel Speed Insights after launch; the CrUX window is 28 days, so allow several weeks before judging whether a fix worked.

**Thresholds that change the plan:**
- If mobile CWV stays red after Phase 6 → drop WebGL on mobile entirely, serve poster images.
- If the scrub scene exceeds ~5 MB → cut frame count before quality.
- If build time overruns → cut Scene 6 (SVG storytelling) and Scene 4 (3D) first; the scrub scene + kinetic type carry the wow alone.

## Caveats (honest assessment)

**Over-ambitious for v1 — cut or defer:**
- **A heavy WebGL scene AND heavy image-sequence scrubbing AND SVG morphing AND Lottie AND Spline** all in one launch is too much for solo evenings/weekends and too heavy for the CWV budget. **Pick two wow techniques for v1** (recommend: image-sequence scrub + kinetic type/GSAP), and add the 3D scene in v1.1.
- **Spline + R3F both** is redundant — choose R3F.
- **Rive + Theatre.js** — cut entirely from v1.
- **Custom GLSL shaders** — nice-to-have; a drei `Environment` + simple materials reads as premium without shader depth.

**Source & accuracy caveats:**
- Per-frame size / payload figures (40–80KB/frame, 3–5 MB for 60 frames) are expert rules-of-thumb from a single commercial source (GSAP Vault); actual sizes are content-dependent. The 148-frame AirPods figure is independently corroborated, but the exact total payload is not (measurements range from ~1.7 MB WebP-equivalent to higher) — measure your own assets.
- CSS scroll-driven animation support (82.58%, June 2026) is **not yet Baseline** because Firefox stable is still behind a flag — always progressive-enhance with `@supports`.
- The "43% fail INP" figure that circulates in some blogs is **not corroborated by CrUX**; real field data shows ~77–87% of pages passing INP, with the failures concentrated on mobile — which is precisely your risk profile.
- Free-stock licenses do not include model/property releases; fine for a portfolio, risky for client ad work. Pexels/Unsplash API usage has stricter attribution rules than direct downloads.
- WebCodecs is still a W3C Working Draft — keep the image-sequence fallback.
- Library APIs changed recently (Motion rename Nov 2024/mid-2025, GSAP free Apr 2025, R3F v9 for React 19) — pin versions and verify against current docs at build time.