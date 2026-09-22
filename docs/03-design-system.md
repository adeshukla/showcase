# 03 — Design System

Tailwind v4, CSS-first. Tokens are CSS custom properties declared in `@theme`;
per-brand themes override a small set of them on a class. There is no JS theme
object and no React theme context.

## 1. Token architecture

Three layers, and code only ever touches the third:

| Layer | Where | Example | Used by |
|---|---|---|---|
| **Primitive** | `@theme` in `globals.css` | `--color-ink-900: oklch(0.18 0.01 260)` | Nothing directly |
| **Semantic (global)** | `:root` | `--bg`, `--fg`, `--muted`, `--accent`, `--rule` | Shared chrome |
| **Semantic (brand)** | `.theme-aether { … }` | same names, different values | Everything inside an experience |

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  --font-display: var(--font-display-face), ui-sans-serif, system-ui, sans-serif;
  --font-body:    var(--font-body-face), ui-sans-serif, system-ui, sans-serif;

  --spacing-gutter: clamp(1rem, 4vw, 3rem);
  --radius-card: 0.75rem;

  --ease-out-expo:  cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out-quint: cubic-bezier(0.83, 0, 0.17, 1);
  --ease-out-back:  cubic-bezier(0.34, 1.56, 0.64, 1);

  --dur-fast: 200ms;
  --dur-base: 450ms;
  --dur-slow: 900ms;
}

:root {
  --bg: oklch(0.14 0.005 260);
  --fg: oklch(0.97 0.005 260);
  --muted: oklch(0.62 0.01 260);
  --accent: oklch(0.72 0.17 60);
  --rule: oklch(0.28 0.01 260);
}
```

Consume via Tailwind arbitrary properties or a thin set of utilities:
`bg-[var(--bg)]`, `text-[var(--fg)]`, `border-[var(--rule)]`. Never hardcode a
hex or an oklch value outside `globals.css` / a theme block. A hardcoded colour
in a component is a review rejection.

## 2. Brand themes

Each experience gets a class applied by `(experiences)/layout.tsx` from
`content/experiences/<slug>.ts → theme`. Five themes, each a deliberate art
direction — the visual variety is half the point of the showcase.

| Theme | Mood | Base | Accent | Type pairing |
|---|---|---|---|---|
| `.theme-aether` | Cold, clinical, product-lit. Near-black with a single electric accent. | `oklch(0.12 0.01 250)` | `oklch(0.78 0.18 150)` | Display: **Unbounded** / Body: **Inter** |
| `.theme-monolith` | Warm graphite, museum lighting, generous negative space. | `oklch(0.17 0.008 70)` | `oklch(0.80 0.10 75)` | Display: **Instrument Serif** / Body: **Familjen Grotesk** |
| `.theme-verso` | Paper-light, editorial, high contrast, ink on cream. | `oklch(0.96 0.012 85)` | `oklch(0.45 0.20 25)` | Display: **Boska** (Fontshare) / Body: **Gambetta** (Fontshare) — *currently Playfair Display + Newsreader pending licence verification, see `DECISIONS.md`* |
| `.theme-tidepool` | Warm ceramic, tidal blues and clay. Soft, tactile. | `oklch(0.93 0.02 70)` | `oklch(0.52 0.12 220)` | Display: **Fraunces** (variable) / Body: **Inter** |
| `.theme-halcyon` | Technical, cool neutral, thin rules, precise. | `oklch(0.15 0.01 250)` | `oklch(0.75 0.15 200)` | Display: **Funnel Display** / Body: **Inter** |

All families are OFL/Apache (Google Fonts) or ITF Free (Fontshare). Verify each
Fontshare family is *not* a demo/personal-use listing before adding it — a few
are. Record the licence in `content/credits.ts`.

**Font budget: 2 families loaded per route, maximum.** The hub and shared chrome
use Inter + Unbounded. Each experience layout loads only its own pairing, via
`next/font` scoped to that layout, `display: swap`, `latin` subset,
`preload: true` for the display face only.

### Theme switching is not a feature
There is no light/dark toggle. Each experience is art-directed to one mode. The
hub is dark. `color-scheme` is declared per theme so form controls and scrollbars
match.

## 3. Type scale

Fluid, clamp-based, six steps. Defined once in `@theme`, used everywhere.

```css
--text-2xs: clamp(0.72rem, 0.70rem + 0.1vw, 0.78rem);
--text-xs:  clamp(0.82rem, 0.79rem + 0.15vw, 0.90rem);
--text-sm:  clamp(0.94rem, 0.90rem + 0.2vw, 1.05rem);
--text-base:clamp(1.05rem, 1.00rem + 0.25vw, 1.20rem);
--text-lg:  clamp(1.30rem, 1.15rem + 0.7vw, 1.75rem);
--text-xl:  clamp(1.75rem, 1.40rem + 1.6vw, 2.75rem);
--text-2xl: clamp(2.40rem, 1.70rem + 3.2vw, 4.50rem);
--text-3xl: clamp(3.20rem, 1.90rem + 6.0vw, 8.00rem);
--text-4xl: clamp(4.00rem, 1.60rem + 11vw, 14.0rem);   /* display only */
```

Rules:
- Body copy line length 60–75 characters. Enforce with `max-width: 62ch`.
- `--text-4xl` is for display headlines only, and always with
  `text-wrap: balance` and negative tracking (`letter-spacing: -0.03em`).
- Never animate `font-size`. Animate `scale` on a wrapper.
- SplitText-driven headlines must keep the un-split text in the DOM for screen
  readers: split into spans, but set `aria-label` on the container and
  `aria-hidden` on the generated spans. `SplitText.revert()` on cleanup.

## 4. Layout

- Page gutter: `--spacing-gutter` = `clamp(1rem, 4vw, 3rem)`. Never less than
  16px at any width.
- Content grid: 12 columns, `gap: clamp(1rem, 2vw, 2rem)`, max content width
  1440px, centred. Experiences may break out to full-bleed freely.
- Section rhythm: sections are `min-height: 100svh` only when they pin. Non-pinned
  sections use `padding-block: clamp(6rem, 14vh, 12rem)`.
- Use `svh`/`dvh`, never `vh`, for anything full-height — the mobile URL bar will
  otherwise shift pinned scenes. Pair with `ScrollTrigger` end functions +
  `invalidateOnRefresh: true`.
- Horizontal overflow is a bug. Only three things may scroll horizontally, each
  in its own `overflow-x: auto` container: tables, code blocks, and the Tidepool
  horizontal track.

## 5. Breakpoints and device behaviour

| Name | Width | What changes |
|---|---|---|
| `sm` | ≥ 640 | Two-column cards |
| `md` | ≥ 768 | Full nav, multi-column editorial layouts |
| `lg` | ≥ 1024 | **Heavy scenes permitted** (canvas sequence, WebGL) |
| `xl` | ≥ 1280 | Full-bleed display type at `--text-4xl` |

Below `lg`, heavy scenes serve their fallback. This is a width check *combined
with* the device tier from `lib/perf/deviceTier.ts` — a 1024px-wide low-tier
tablet still gets the fallback. Width alone is never the gate.

## 6. Shared components

Only these are shared across experiences. Everything else lives in the
experience's own `scenes/` folder.

### `components/chrome/`
| Component | Notes |
|---|---|
| `Nav` | Fixed, minimal, **always visible — zero JavaScript**. The hide-on-scroll behaviour was cut in Phase 0: it put Motion in every route's shared bundle for 41 KB and ~150 ms of LCP (`DECISIONS.md`, 2026-09-12). Always has a visible focus ring. Skip-to-content link is the first focusable element on every page. |
| `Footer` | Links, contact, `ConceptBadge`, colophon link. |
| `ExperienceShell` | Wraps every experience: applies theme class, renders `ProgressRail`, back-to-hub link, `ConceptBadge`, sets `metadata` defaults. |
| `ProgressRail` | Thin scroll-progress indicator. Native CSS `animation-timeline: scroll()` behind `@supports`, `scaleX` fallback otherwise. Never JS-driven. |
| `ConceptBadge` | "Concept work — fictional brand." Persistent, unobtrusive, in the footer of every experience. Required. |

### `components/primitives/`
See `04-animation-system.md` §3 — `Reveal`, `Parallax`, `StickyStage`,
`SplitLines`, `Marquee`. These are the only sanctioned ways to do their
respective jobs.

### `components/ui/`
`Button`, `Tag`, `Cursor`. Deliberately tiny. This is not a component library.

## 7. Imagery and art direction

- Each brand gets a distinct photographic treatment, stated in its brief: Aether
  is hard-lit product on seamless; Monolith is soft museum light; Verso is scanned
  paper and ink; Tidepool is warm daylight and ceramic; Halcyon is abstract
  gradient and grid.
- Consistency *within* an experience matters more than across them. Colour-grade
  stock images to the theme accent with a duotone or a subtle overlay so mixed
  sources read as one set.
- Never a recognisable face, real brand mark, or private property in a hero —
  free-stock licences do not include model or property releases.

## 8. Accessibility baseline (design-side)

- Contrast: body text ≥ 4.5:1, large display text ≥ 3:1, against the *actual*
  rendered background including overlays and video. Check the worst frame of any
  scrubbing sequence, not the first.
- Focus: visible on every interactive element, `:focus-visible`, 2px outline at
  ≥ 3:1 against both the element and its background. Never `outline: none`
  without a replacement.
- Touch targets ≥ 44×44 CSS px.
- Motion: see `05-performance-and-accessibility.md` §2. Nothing flashes more than
  three times per second, ever.
- Text over imagery always sits on a scrim, not on raw photography.
