# 06 — Asset Pipeline & Licence Cheat Sheet

Every asset in `public/` must be traceable to a source and a licence. This is
enforced: `pnpm check:credits` fails if a file in `public/` has no entry in
`content/credits.ts`.

## 1. Credits record

```ts
// content/credits.ts
export const credits = [
  {
    id: 'pexels-runner-4821',
    files: ['sequences/aether/**'],
    kind: 'video',
    title: 'Runner on treadmill, studio',
    author: 'Jane Doe',
    source: 'https://www.pexels.com/video/…',
    licence: 'Pexels License',
    attributionRequired: false,
    notes: 'Direct download, not API. No model release — subject is not identifiable.',
  },
] satisfies Credit[];
```

`/colophon` renders this. Add the entry **in the same commit** as the asset.

## 2. Image sequences (Aether, and any future scrub scene)

### Step 1 — source the clip
3–6 seconds, locked-off camera or a single continuous move, plain background.
Long clips with cuts do not scrub. See §5 for sources.

### Step 2 — extract frames

```bash
# Desktop set — 20fps spread evenly across the whole clip, 1600px wide, WebP q80
ffmpeg -i source.mp4 \
  -vf "fps=20,scale=1600:-2" \
  -c:v libwebp -quality 80 \
  public/sequences/aether/desktop/frame-%04d.webp

# Mobile set — half resolution, same frame count (or every 2nd frame)
ffmpeg -i source.mp4 \
  -vf "fps=20,scale=800:-2" \
  -c:v libwebp -quality 78 \
  public/sequences/aether/mobile/frame-%04d.webp

# Poster — the representative frame used for fallback, reduced motion and OG
ffmpeg -i source.mp4 -ss 00:00:01.5 -frames:v 1 \
  -vf "scale=1600:-2" -c:v libwebp -quality 85 \
  public/sequences/aether/poster.webp
```

Notes that matter:
- `fps=20` **spreads frames across the whole clip**. `-vframes 60` would take the
  first 60 frames and stop — a common and silent mistake.
- `-2` keeps height proportional *and even* (required by most encoders).
- **WebP, not AVIF.** AVIF files are smaller but decode slower, and decode speed
  is exactly what you trade in a sequence.
- Cap width at **1600–1920px** desktop. Beyond that you pay memory for softness
  nobody notices at scroll speed.

### Step 3 — measure before committing the full set
```bash
node scripts/frames.mjs --measure public/sequences/aether/desktop
# prints: frame count, min/median/max KB, total MB, est. scroll px/frame at 300svh
```
Target: **40–80 KB/frame** at 1600px for a product on a plain background; 3–4× that
for full photographic scenes. **Total hard cap 5 MB.** Over cap → cut frame count
before quality.

### Step 4 — check the scroll maths
```
scroll distance = 300svh ≈ 3 × 900px = 2700px
90 frames → 30px per frame ✓   (target band: 25–50px)
```
Below 25px/frame it visibly skips on a fast flick. Above 50px it feels stalled.
Adjust frame count or pin height until it lands in the band, and write the number
into the scene header comment.

### Step 5 — runtime
See `05-performance-and-accessibility.md` §5 for the preload strategy, decode
rules and memory handling. The canonical GSAP driver:

```ts
const playhead = { frame: 0 };
gsap.to(playhead, {
  frame: frameCount - 1,
  ease: 'none',
  snap: { frame: 1 },
  scrollTrigger: {
    trigger: sectionRef.current,
    start: 'top top',
    end: () => '+=' + Math.round(window.innerHeight * 3),
    pin: true,
    scrub: 0.5,
    invalidateOnRefresh: true,
    anticipatePin: 1,
  },
  onUpdate: () => draw(playhead.frame),
});
```

### Rejected alternatives (recorded so they are not re-tried)
- **`<video>` + `currentTime` scrubbing** — stutters, because seeking to a
  non-keyframe forces the decoder back to the previous keyframe. Fixable with
  `-g 2`/`-g 10` keyframe forcing, but that inflates file size ~5×, Firefox needs
  a keyframe roughly every 2 frames, and **Android handles native-scroll video
  scrubbing poorly regardless**. Not used.
- **WebCodecs** (`VideoDecoder`, ScrollyVideo.js, webcodecs-scroll-sync) —
  frame-perfect, hardware-accelerated, off-main-thread, and genuinely the future.
  Still a W3C Working Draft with uneven support, and it needs a demuxer
  (Mediabunny / web-demuxer). **Revisit in v2 as progressive enhancement with the
  image sequence as fallback.** Not in v1.

## 3. Video (hub previews, Tidepool ambience)

```bash
# Hub preview: 3–5s silent loop, ≤ 400 KB, both formats
ffmpeg -i src.mp4 -t 4 -an -vf "scale=720:-2,fps=24" \
  -c:v libvpx-vp9 -crf 38 -b:v 0 public/video/previews/aether.webm

ffmpeg -i src.mp4 -t 4 -an -vf "scale=720:-2,fps=24" \
  -c:v libx264 -crf 28 -preset slow -movflags +faststart -pix_fmt yuv420p \
  public/video/previews/aether.mp4
```

Serve both — Firefox is choppy with MP4 scrubbing and iOS Safari dislikes WebM.
Always `muted playsInline preload="none" poster="…"`, and always paused under
reduced motion and when offscreen.

Never ship a raw `.gif`. Convert to WebM/MP4 or animated WebP — a GIF is
typically 5–10× the bytes of the equivalent video.

## 4. Images, models, fonts

### Stills
```bash
node scripts/optimize-images.mjs --in raw/ --out public/img/ --widths 640,1024,1600 --format webp
```
sharp-based, emits a `srcset`-ready set. Everything goes through `next/image`
with explicit `width`/`height`.

### 3D (Monolith)
```bash
npx gltf-transform optimize in.glb public/models/monolith.glb \
  --compress draco --texture-compress webp --texture-size 1024
```
Target < 3 MB. One HDRI at 1k (< 1.5 MB) from Poly Haven, reused. Verify the
model actually needs its polygon count — a desk clock does not need 200k tris.

### SVG
SVGO / SVGOMG on everything. Strip editor metadata, `id`s you do not target, and
inline `<style>`. For MorphSVG, **matching point counts between the two paths**
— mismatches force expensive interpolation and look wrong.

### Lottie
Export from After Effects via Bodymovin, or source from LottieFiles. Convert to
dotLottie (`.lottie`) — ZIP-compressed, 40–80% smaller than raw JSON, and the
WASM renderer parses 2–3× faster. Render with
`@lottiefiles/dotlottie-react`. Cap at 120 KB each.

### Fonts
`next/font/google` and `next/font/local` (for Fontshare faces, self-hosted).
`latin` subset, `display: swap`, `preload` the display face only. Two families
per route maximum.

## 5. Licence cheat sheet

The point of this table is that you never re-research a licence.

### Video
| Source | Licence | Attribution | Traps |
|---|---|---|---|
| **Pexels Videos** | Pexels License (CC0-like) | Not for direct downloads | **API use *does* require attribution** ("Videos provided by Pexels" + creator). No model/property releases. No indemnification. |
| **Mixkit** | Mixkit Free License | No | Check each clip says **"Free License"**, not "Restricted License". |
| **Coverr** | Free personal + commercial | No | Cannot redistribute clips as standalone files. |
| **Videvo** | **Mixed** | Depends | Some clips are CC0; others are Videvo Attribution License and **require credit**. Check per clip. |
| **Pixabay** | Pixabay License | No | Free account needed for full resolution. |

### Stills
| Source | Licence | Attribution | Traps |
|---|---|---|---|
| **Unsplash** | Unsplash License | Not required ("appreciated") | Cannot compile the library into a competing service. **API has stricter attribution rules.** Unsplash+ is a separate paid tier. |
| **Pexels / Pixabay** | as above | No | as above |

**Universal caveat:** none of these include **model or property releases**. For a
portfolio this is low risk, but avoid prominent recognisable faces, private
property, and any real brand mark. This is doubly important here because the
pages are fictional brands — a real face on a fictional product is exactly the
wrong combination.

### 3D / HDRI / textures
| Source | Licence | Attribution |
|---|---|---|
| **Poly Haven** | CC0 | No — lowest legal risk, use first |
| **ambientCG** | CC0 | No |
| **Quaternius**, **Kenney** | CC0 | No |
| **Sketchfab** | **Mixed per model** | Filter Downloadable + CC0 and verify each; CC-BY needs credit |
| **Poly Pizza / Icosa** | Mostly CC-BY | Yes |

### Icons
| Source | Licence | Attribution |
|---|---|---|
| **Lucide, Heroicons, Phosphor, Tabler, Feather, Bootstrap Icons, Iconoir, Remix** | MIT / ISC / Apache | No on-page credit; keep the licence notice in source |
| **unDraw** | Open licence | No |
| **SVG Repo** | **Per-pack, varies** | Check the pack page |
| **The Noun Project, Flaticon, IconScout (free tiers)** | Require credit | **Avoid** |
| **Solar Icons** | CC-BY 4.0 | **Credit required** |

Default to **Lucide** — MIT, no attribution, pairs with Tailwind.

### Fonts
| Source | Licence | Notes |
|---|---|---|
| **Google Fonts** | OFL / Apache | Safe. Unbounded, Funnel Display, Instrument Serif, Fraunces, Familjen Grotesk, Playfair Display, Inter |
| **Fontshare** (ITF) | ITF Free License — personal + commercial | **A few listings are demo/personal-use only — verify the specific family.** Boska, Gambetta |
| **Velvetyne, League of Moveable Type** | Open source | Safe |

### Lottie
**LottieFiles** free tier — **check each animation's individual licence**; some
require attribution or a paid plan.

## 6. Adding an asset — the checklist

1. Confirm the licence from the table above (or read it, if the source is new,
   and add a row).
2. Run it through the right pipeline above.
3. Put it under the right `public/` path.
4. Add its `content/credits.ts` entry **in the same commit**.
5. `pnpm check:credits` passes.
6. Confirm the route is still inside its payload budget.
