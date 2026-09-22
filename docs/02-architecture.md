# 02 — Architecture

## 1. Shape of the thing

One Next.js 16 App Router application. The hub and the five experiences share a
runtime, a design-token layer and a motion layer, but each experience owns its
own layout, theme, assets and scene code. Nothing in an experience folder is
imported by another experience — if two need the same thing, it moves to
`components/` or `lib/`.

```
                    app/layout.tsx  (fonts, theme vars, <MotionProvider>)
                              │
        ┌─────────────────────┼──────────────────────────────┐
        │                     │                              │
   app/page.tsx      app/(experiences)/*/layout.tsx      app/about
     hub (RSC)        ExperienceShell + theme class       app/colophon
        │                     │
   preview videos      page.tsx (RSC — all copy)
                              │
                        scenes/*.tsx ('use client', lazy, gated)
```

## 2. Routing

| Path | File | Rendering |
|---|---|---|
| `/` | `app/page.tsx` | Static (RSC) |
| `/aether` | `app/(experiences)/aether/page.tsx` | Static (RSC) |
| `/monolith` | `app/(experiences)/monolith/page.tsx` | Static (RSC) |
| `/verso` | `app/(experiences)/verso/page.tsx` | Static (RSC) |
| `/tidepool` | `app/(experiences)/tidepool/page.tsx` | Static (RSC) |
| `/halcyon` | `app/(experiences)/halcyon/page.tsx` | Static (RSC) |
| `/about` | `app/about/page.tsx` | Static (RSC) |
| `/colophon` | `app/colophon/page.tsx` | Static (RSC), generated from `content/credits.ts` |

`(experiences)` is a **route group** — it does not appear in the URL. It exists so
all five share one layout that applies the experience chrome (progress rail, back
link, concept-work marker) and the per-brand theme class.

Experiences are **explicit folders, not a `[slug]` dynamic route.** Each page is
bespoke; a dynamic route would force everything through a generic renderer and
kill the point of the project. The shared parts live in `ExperienceShell`.

### Subdomain
Site is deployed to `lab.devstash.me` as its own Vercel project. No middleware
host rewrites in v1 — if per-experience subdomains are wanted later
(`aether.devstash.me`), add `middleware.ts` rewriting host → path, and add the
canonical tag logic at that point. Do not build for it now.

## 3. Rendering boundaries

The single most important structural rule:

> **The page component is a Server Component and contains all the text. Scenes are
> Client Components that receive that text as children or props.**

```tsx
// app/(experiences)/aether/page.tsx   — Server Component, no 'use client'
import { aether } from '@/content/experiences/aether';
import SceneMount from '@/components/scenes/SceneMount';

export default function AetherPage() {
  return (
    <main>
      <h1>{aether.hero.headline}</h1>
      <p>{aether.hero.sub}</p>

      <SceneMount name="aether/sequence" minHeight="300svh">
        {/* server-rendered fallback content, always in the HTML */}
        <section className="sequence-fallback">
          <img src="/sequences/aether/poster.webp" alt={aether.sequence.alt} width={1600} height={900} />
          <h2>{aether.sequence.headline}</h2>
          <p>{aether.sequence.body}</p>
        </section>
      </SceneMount>
    </main>
  );
}
```

`SceneMount` is `'use client'`. It:
1. renders `children` immediately (so the text is in the HTML and paints),
2. reserves layout with `minHeight` (no CLS),
3. watches with IntersectionObserver at `rootMargin: '200% 0px'`,
4. when near, looks `name` up in `components/scenes/registry.ts` — the one
   module that calls `dynamic(() => import(...), { ssr: false })`. A Server
   Component cannot pass an import function across the RSC boundary, which is
   why this is a registry and not a prop,
5. hands the scene control, keeps `children` as its reduced-motion / no-JS state,
6. unmounts / freezes the scene when it leaves the viewport.

This one component is why the site can be both heavy and fast. Build it first
(`P0-06`) and use it everywhere. No scene mounts any other way.

### Rules
- `dynamic(..., { ssr: false })` must be **called from a Client Component**. In
  App Router it throws inside a Server Component.
- Never `ssr: false` anything above the fold or anything that is the LCP element.
  The LCP element on every route is server-rendered text or a plain `<img>`.
- Every dynamic import has a fixed-dimension skeleton.

## 4. Provider layer

`app/layout.tsx` (Server Component) renders one client provider:

```tsx
<MotionProvider>     {/* 'use client' */}
  {children}
</MotionProvider>
```

`MotionProvider` owns exactly four things and nothing else:

1. **Reduced-motion state** — `matchMedia('(prefers-reduced-motion: reduce)')`,
   reactive, exposed via `useReducedMotionPref()`.
2. **Device tier** — `'high' | 'mid' | 'low'`, computed once from
   `navigator.hardwareConcurrency`, `navigator.deviceMemory`, DPR, coarse-pointer
   and `navigator.connection.saveData` / `effectiveType`. Exposed via
   `useDeviceTier()`. See `05-performance-and-accessibility.md` §4 for the
   thresholds.
3. **Lenis** — instantiated only when reduced-motion is `no-preference` **and**
   tier is not `low`. Driven from `gsap.ticker`; calls `ScrollTrigger.update()`.
4. **A single rAF governor** — scenes register a callback rather than calling
   `requestAnimationFrame` themselves, so there is one loop on the page, and it
   stops entirely when nothing is registered.

Nothing else goes in a provider. No global state library. No theme context —
themes are CSS custom properties on a class (see `03-design-system.md`).

### Lenis + GSAP wiring (canonical)

```ts
const lenis = new Lenis({ autoRaf: false });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
// teardown: gsap.ticker.remove(fn); lenis.destroy();
```

One ticker. Never `autoRaf: true` alongside a GSAP ticker — that is two loops.

## 5. Content layer

```ts
// content/experiences/aether.ts
import type { Experience } from '@/content/types';

export const aether = {
  slug: 'aether',
  brand: 'Aether',
  tagline: 'A running shoe that disappears.',
  theme: 'aether',
  technique: 'Image-sequence canvas scrub',
  hero: { headline: '…', sub: '…' },
  scenes: [ /* … */ ],
  credits: ['pexels-12345', 'fontshare-boska'],
} satisfies Experience;
```

- `content/types.ts` defines `Experience`, `Scene`, `Credit`. Everything is typed;
  `satisfies` gives inference plus checking.
- `content/index.ts` exports the ordered array the hub renders from. **Adding an
  experience to the hub means adding it here — one place.**
- `content/credits.ts` is the single source for `/colophon` and for
  `scripts/check-credits.mjs`.

No copy in JSX. No MDX. No CMS.

## 6. Data flow

There is none, in the interesting sense. The site is fully static:

- `export const dynamic = 'force-static'` at the route-group level.
- No `fetch`, no route handlers, no server actions in v1.
- The only runtime input is the browser environment (reduced motion, device tier,
  viewport, scroll position).

Everything is decided at build time except degradation, which is decided on first
client render and then held for the session.

## 7. Assets

```
public/
  sequences/aether/desktop/frame-0001.webp … (60–150 frames)
  sequences/aether/mobile/…                   (half-resolution set)
  sequences/aether/poster.webp                (the static fallback, also the RSC <img>)
  models/monolith.glb                         Draco-compressed, < 3 MB
  hdri/studio-1k.hdr                          Poly Haven, CC0
  lottie/*.lottie                             dotLottie, not raw JSON
  video/previews/<slug>.mp4|.webm             hub hover previews, ≤ 400 KB each
  img/                                        everything else, WebP/AVIF
```

- Frames are served as static files, never through `next/image` (the optimiser
  would be pointless overhead for an already-optimised sequence).
- Everything else goes through `next/image` with explicit `width`/`height`.
- `next/font` for both families, `display: swap`, subset to `latin`.
- Long-cache headers for `/sequences`, `/models`, `/hdri` via `next.config.ts`
  headers — these files are content-hashed by folder version, never edited in
  place.

## 8. Build, CI and deploy

- **Vercel**, one project, `lab.devstash.me`, production from `main`, preview per
  branch.
- CI on every PR: `pnpm lint`, `pnpm typecheck`, `pnpm build`,
  `pnpm check:credits`, `pnpm lhci` (Lighthouse CI with per-route budget
  assertions from `05-performance-and-accessibility.md`), `pnpm test:a11y`
  (axe-core against built routes).
- A failing budget assertion **fails the PR**. That is the point.
- Vercel Speed Insights enabled for field CWV after launch. CrUX window is 28
  days — do not judge a fix before then.

## 9. SEO

- Per-route `metadata` export: title, description, canonical, OG/Twitter image.
- `app/opengraph-image.tsx` per experience, generated with `next/og` from the
  brand theme — cheap and keeps share cards on-brand.
- `app/sitemap.ts` and `app/robots.ts` generated from `content/index.ts`.
- JSON-LD: `WebSite` on the hub, `CreativeWork` on each experience (with
  `creator` pointing at devstash.me, and `about` noting it is concept work).
- Because experiences are `(experiences)/<slug>` route-grouped, canonical URLs
  are plain `/<slug>` — verify no group name leaks into any generated URL.

## 10. Directory reference

```
app/
  layout.tsx  globals.css  sitemap.ts  robots.ts  not-found.tsx
  fonts/<slug>.ts                   one next/font pairing per route group
  (hub)/
    layout.tsx                      Nav + Footer + the hub font pairing
    page.tsx  opengraph-image.tsx
    about/page.tsx
    colophon/page.tsx
  (experiences)/
    layout.tsx                        ExperienceShell wrapper
    aether/ page.tsx  scenes/  opengraph-image.tsx
    monolith/ verso/ tidepool/ halcyon/  (same shape)
components/
  primitives/   Reveal.tsx Parallax.tsx StickyStage.tsx SplitLines.tsx Marquee.tsx
  scenes/       SceneMount.tsx registry.ts CanvasSequence.tsx R3FStage.tsx HorizontalTrack.tsx
  chrome/       Nav.tsx Footer.tsx ExperienceShell.tsx ProgressRail.tsx ConceptBadge.tsx JsonLd.tsx
  ui/           Button.tsx Tag.tsx Cursor.tsx
lib/
  motion/       provider.tsx reduced-motion.ts
  perf/         device-tier.ts raf-governor.ts useNearViewport.ts
  seo/          metadata.ts jsonld.ts
  utils/        cn.ts clamp.ts
content/
  types.ts index.ts credits.ts experiences/*.ts site.ts
public/           (see §7)
scripts/          frames.mjs optimize-images.mjs check-credits.mjs
docs/
```
