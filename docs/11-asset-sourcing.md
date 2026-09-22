# 11 — Asset sourcing

`06-asset-pipeline.md` says how to *process* an asset and what its licence
allows. This document says **where each specific asset on this site comes from**,
because "find some stock" is where projects like this quietly die.

---

## 0. The uncomfortable premise

Awwwards-level and Apple-level detailing does not come from better stock
footage. Apple's product pages use assets nobody can buy — but the *reason* they
read as premium is four things you can have for free:

1. **One treatment per page.** Every image on an Apple product page was lit the
   same way. Mixed stock reads as cheap not because each photo is bad, but
   because photo A is warm daylight and photo B is cold studio.
2. **Enormous negative space**, and type that is confident about it.
3. **Motion that is tied to the user's scroll**, at a frame rate they never
   think about.
4. **Nothing extra.** No decorative flourish that is not doing a job.

Three of those four are free and are the actual work of this project. Stock is
raw material for the fourth, and how it is *graded* matters more than where it
came from. Budget your effort accordingly: the colour-grading pass in §3 will do
more for perceived quality than another hour of searching.

**Corollary:** where an asset can be *generated* rather than found, generate it.
Generated assets are consistent by construction, carry no licence risk, and can
be re-rendered when the art direction changes. On this site that covers most of
Monolith, all of Verso, all of Halcyon, and — see §2 — probably Aether too.

---

## 1. What each route actually needs

| Route | Assets | Source strategy |
|---|---|---|
| `/` hub | 5 poster stills + 5 preview clips (≤ 400 KB each) | **Generated** — each poster is a frame captured from that experience's own scene. No stock at all. Do this last, after the experiences exist. |
| `/aether` | 60–90 frame rotation sequence, poster, 3–4 detail stills | **Rendered** (see §2). Stock fallback: Pexels/Mixkit product turntables. |
| `/monolith` | `.glb` under 3 MB, 1k HDRI, hero still, 3 detail crops | Model: Blender or CC0. HDRI: **Poly Haven**. Stills: rendered from the same scene (P7-02) — never photographed. |
| `/verso` | Specimen imagery, glyph grid, editorial spreads | **Entirely typographic.** No photography. The fonts are the imagery. |
| `/tidepool` | 8–12 photographs: origin, roasting, packaging, cup | **The only genuinely photo-dependent page.** Unsplash + Pexels, graded hard (§3). |
| `/halcyon` | Pipeline SVG, 3 Lottie pieces, integration logos | SVG authored in Figma. Logos: **invented marks only** — a real logo on a fictional product is a trademark problem. |

Note what that table says: **one page out of six is actually stock-photo
dependent.** If sourcing feels like the blocker, it is probably Tidepool, and
Tidepool is not the hard page.

---

## 2. The one hard asset: Aether's image sequence

This is the flagship scene and the only asset that can genuinely block the
project. It needs 3–6 seconds of a **single continuous move on a locked-off
camera against a plain background** — a turntable rotation, or one slow dolly.
Clips with cuts do not scrub; clips with a moving background scrub but look
wrong.

Free stock has very little of this, because it is a commercial product-photography
deliverable, not the kind of thing people upload to Pexels.

### Recommended: render it

1. Source a CC0 shoe model — **Sketchfab** filtered to Downloadable + CC0, or
   **Poly Pizza** (mostly CC-BY, so credit it), or model a simplified one.
2. Light it in Blender with one **Poly Haven** studio HDRI on a seamless plane.
3. Render 90 frames of a 360° turntable at 1600px.
4. Feed the PNG sequence straight into `pnpm frames --measure`.

Why this wins: exactly the frame count the scroll maths wants, a perfect loop, a
plain background by construction, CC0 throughout, and the *same scene* can render
the poster, the OG image and the detail crops — so the whole page is
automatically one treatment. It also shares its toolchain with Monolith, so the
Blender time is spent once.

### Fallback: find it

Search **Pexels Videos** and **Mixkit** for `product turntable`, `sneaker studio`,
`shoe rotating white background`, `360 product`. Check the clip has no cut, no
camera shake and no hands. Expect to reject a lot. Verify Mixkit says *Free
License*, not *Restricted License*.

### Not an option

A recognisable person wearing the shoe. Free-stock licences carry no model
release, and a real face on a fictional brand is precisely the wrong
combination — `06-asset-pipeline.md` §5 flags this and it is worth repeating.

---

## 3. Making mixed sources read as one set

This is the step that separates a portfolio piece from a template. Applies to
every photograph on the site, Tidepool especially.

**Grade to the theme.** Each theme has an `--accent` and a base. Push every
photograph towards them:

```bash
# Desaturate, then tint towards the theme accent. Tune per image; do not batch blind.
node scripts/optimize-images.mjs --in raw/tidepool --out public/img/tidepool --widths 640,1024,1600
```

The reliable recipe, in whatever editor you prefer:

1. **Match the white balance first.** One warmth for the whole set. This single
   step does most of the work.
2. **Cut saturation 15–30%**, then add the theme accent back as a colour grade in
   the shadows or midtones. A duotone is the heavy-handed version; a subtle
   split-tone is usually better.
3. **Match the black point.** Mismatched blacks are what makes a grid of photos
   look scraped rather than shot.
4. **Crop to consistent ratios.** Pick two (say 4:5 and 16:9) and use only those.
5. **Never put text on raw photography** — always a scrim
   (`03-design-system.md` §8).

Judge the set as a grid at thumbnail size, not image by image. If one jumps out,
it is wrong, however good it is alone.

---

## 4. Where to look, by asset type

The licence detail for each of these is in `06-asset-pipeline.md` §5 — read it
before downloading, not after. Short version of where to *start*:

- **Photography** — Unsplash first (better art direction), Pexels second
  (better product and food). Pixabay as a last resort.
- **Video** — Mixkit first (curated, consistently licensed), Pexels Videos
  second, Coverr for ambient loops. Check Videvo clip-by-clip; its licences are
  mixed.
- **3D and HDRI** — Poly Haven for anything it has (CC0, no attribution, highest
  quality per byte). ambientCG for materials. Sketchfab only with the CC0 filter
  on, verified per model.
- **Icons** — Lucide. MIT, no on-page attribution, and it is the only icon set
  this project should need. Avoid The Noun Project, Flaticon and IconScout free
  tiers entirely; they require visible credit.
- **Lottie** — LottieFiles, licence checked per animation. Or author it in After
  Effects and export via Bodymovin.
- **Fonts** — Google Fonts, plus Fontshare with the per-family licence verified.

**Never ship a `.gif`.** It is typically 5–10× the bytes of the equivalent video
for worse quality, it cannot be paused, and an unpausable loop fails WCAG 2.2.2.
Convert to WebM + MP4, or to animated WebP if it must be an image.

---

## 5. The routine, every single time

Non-negotiable, and `pnpm check:credits` enforces the last two steps:

1. Find it. Read its licence **on the asset's own page**, not on the site's
   general terms page — Videvo, Sketchfab and LottieFiles are all per-item.
2. Check it has no recognisable face, real brand mark, or identifiable private
   property.
3. Process it through the right pipeline in `06-asset-pipeline.md`.
4. Put it under the right `public/` path.
5. Add its `content/credits.ts` entry **in the same commit**.
6. `pnpm check:credits`, then confirm the route is still inside its payload
   budget.

If step 5 feels like overhead, it is the cheapest insurance in the project:
`/colophon` is generated from it, and a portfolio site that cannot say where its
assets came from is a portfolio site with a problem.
