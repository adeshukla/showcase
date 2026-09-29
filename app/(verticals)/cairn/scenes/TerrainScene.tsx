'use client';

/**
 * TerrainScene — the deliverable, flown.
 *
 * Owner: GSAP pins and scrubs (StickyStage). The scrub writes one float and
 *   calls `invalidate()`; R3F renders exactly one frame per change.
 * Reduced motion / low tier / no WebGL / context lost: never mounted, or
 *   unmounted via onFail — SceneMount keeps the three captions as text.
 * Mounted only through SceneMount (name "cairn/terrain", heavy).
 *
 * **The third WebGL technique here, and the third kind of thing to draw.**
 * /monolith rasterises lit meshes, /murmur rasterises points, /coldset
 * rasterises two solids and cuts one against the other. This rasterises one mesh and
 * then throws away almost every pixel of it: the surface is drawn as a grid
 * and a set of contour bands, because that is what a surveyor's drawing is.
 * A shaded three-dimensional render of a site looks better in a brochure and
 * tells you nothing about slope; contour spacing tells you everything about
 * slope and is the reason the convention has survived photogrammetry.
 *
 * **`frameloop="demand"`, unlike the other two.** Murmur's fleet and
 * Sillage's accord both run continuously because both are arguing that the
 * thing is alive. Ground is not alive. It changes when the reader moves over
 * it and at no other time, so the loop renders on scroll and is otherwise
 * completely idle — which is also the cheapest of the three scenes by a
 * distance.
 *
 * **The camera never moves.** Flying it forward would need the mesh to be
 * long enough for the whole flight and would push the far edge past any
 * sensible fog distance. Instead the *noise* is offset along the flight axis,
 * so a sixty-unit plane is an endless site and the near geometry always has
 * the density it was built with.
 */

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Canvas, invalidate, useFrame } from '@react-three/fiber';
import { Color } from 'three';
import type { ShaderMaterial } from 'three';
import StickyStage from '@/components/primitives/StickyStage';
import type { SceneProps } from '@/components/scenes/registry';
import { cairn } from '@/content/verticals/cairn';
import { useDeviceTier } from '@/lib/motion/provider';

/** Must match `--bg` for `.theme-cairn` in app/globals.css — the shader fogs
 *  the far edge into it, and a mismatch draws a horizon line across a page
 *  that is not supposed to have one. */
const GROUND = '#0e1216';
/** Scene units per metre of ground, and the contour interval in metres. */
const M_PER_UNIT = 4;
const CONTOUR_M = 2;

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

interface Uniforms {
  [name: string]: { value: unknown };
  uTravel: { value: number };
  uBg: { value: Color };
  uGrid: { value: Color };
  uContour: { value: Color };
}

const VERT = /* glsl */ `
  uniform float uTravel;
  varying float vH;
  varying vec2 vGrid;
  varying float vDepth;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float a = 0.5;
    float s = 0.0;
    for (int i = 0; i < 5; i++) {
      s += a * vnoise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return s;
  }

  void main() {
    vec3 p = position;
    // The plane is authored in XY and rotated flat by the mesh, so local +y
    // is the flight axis and local +z is height.
    vec2 q = vec2(p.x, p.y + uTravel);
    float h = (fbm(q * 0.085) - 0.5) * 9.0;
    // Flatten the very near edge so the stage does not open on a wall.
    h *= smoothstep(-34.0, -22.0, p.y);
    p.z = h;

    vGrid = q;
    vH = h;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying float vH;
  varying vec2 vGrid;
  varying float vDepth;
  uniform vec3 uBg;
  uniform vec3 uGrid;
  uniform vec3 uContour;

  /* A screen-space-antialiased line at every integer. Dividing by fwidth is
     what keeps the far grid from aliasing into moire: a fixed line width in
     world units is a shimmering mess at this angle. */
  /* fwidth is floored before it is divided by. On ground that is locally
     flat — and the near band is deliberately flattened — the derivative of
     the height is exactly zero, the division produces a NaN, and a NaN
     propagated through mix() renders black. That is not a subtle artefact:
     it takes out every flat region on the sheet. */
  float gridLine(vec2 g, float w) {
    vec2 d = abs(fract(g - 0.5) - 0.5) / max(fwidth(g), vec2(1e-5));
    return 1.0 - min(min(d.x, d.y) / w, 1.0);
  }

  float band(float v, float w) {
    float d = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 1e-5);
    return 1.0 - min(d / w, 1.0);
  }

  void main() {
    vec3 col = uBg;

    // The survey grid, every ten metres.
    col = mix(col, uGrid, gridLine(vGrid * 0.4, 1.1) * 0.34);

    // Contours. The interval is substituted below from the scene's own
    // constants, so the drawing and the marginalia cannot disagree about it.
    float unitsPerContour = CONTOUR_UNITS;
    float c = band(vH / unitsPerContour, 1.3);
    // Index contour every fifth line, heavier — the convention that lets you
    // count height without counting every line.
    float idx = band(vH / (unitsPerContour * 5.0), 1.6);
    col = mix(col, uContour, c * 0.55);
    col = mix(col, uContour, idx * 0.95);

    // Fog into the page's own ground, so the plane has no far edge.
    col = mix(col, uBg, smoothstep(22.0, 52.0, vDepth));
    gl_FragColor = vec4(col, 1.0);
  }
`.replaceAll('CONTOUR_UNITS', (CONTOUR_M / M_PER_UNIT).toFixed(4));

function Ground({
  progressRef,
  segments,
}: {
  progressRef: React.RefObject<number>;
  segments: number;
}) {
  const materialRef = useRef<ShaderMaterial>(null);

  const uniforms = useMemo<Uniforms>(
    () => ({
      uTravel: { value: 0 },
      uBg: { value: new Color(GROUND) },
      uGrid: { value: new Color('#5d7c8a') },
      uContour: { value: new Color('#9bf0a8') },
    }),
    [],
  );

  useFrame(() => {
    const m = materialRef.current;
    // Sixty units of travel across the scroll: far enough that no ridge the
    // reader saw at the top is still on screen at the bottom.
    if (m) m.uniforms.uTravel!.value = progressRef.current * 60;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} frustumCulled={false}>
      <planeGeometry args={[80, 76, segments, segments]} />
      <shaderMaterial
        ref={materialRef}
        attach="material"
        args={[{ uniforms, vertexShader: VERT, fragmentShader: FRAG }]}
      />
    </mesh>
  );
}

export default function TerrainScene({ active, onReady, onFail }: SceneProps) {
  const tier = useDeviceTier();
  const progressRef = useRef(0);
  const readyCalled = useRef(false);
  const captionEls = useRef<(HTMLParagraphElement | null)[]>([]);
  const chainOut = useRef<HTMLSpanElement>(null);
  const { terrain } = cairn;

  // Vertex-bound, not fill-bound: every vertex runs five octaves of noise.
  const segments = tier === 'high' ? 160 : 110;

  useEffect(() => {
    if (!hasWebGL()) onFail();
  }, [onFail]);

  const onProgress = useCallback(
    (p: number) => {
      progressRef.current = p;
      invalidate();
      if (chainOut.current) {
        // Distance flown along the strip, in metres, at the page's own scale.
        chainOut.current.textContent = String(Math.round(p * 60 * M_PER_UNIT));
      }
      terrain.captions.forEach((caption, i) => {
        const el = captionEls.current[i];
        if (!el) return;
        const opacity = Math.max(0, 1 - Math.abs(p - caption.at) / 0.21);
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - opacity) * 16).toFixed(1)}px, 0)`;
      });
    },
    [terrain.captions],
  );

  return (
    <StickyStage height={270} onProgress={onProgress}>
      <div className="relative h-svh w-full overflow-hidden" style={{ backgroundColor: GROUND }}>
        <Canvas
          aria-label={terrain.alt}
          role="img"
          className="!absolute inset-0"
          // No MSAA and a capped DPR. Every line in this scene is already
          // antialiased analytically, in screen space, by the fwidth divide
          // — multisampling the whole framebuffer on top of that buys
          // nothing visible and cost eleven long frames on a throttled
          // profile. This is the cheapest of the three scenes now.
          dpr={tier === 'high' ? [1, 1.5] : [1, 1.25]}
          // The ground does not move on its own. One frame per scroll event,
          // and nothing at all in between.
          frameloop={active ? 'demand' : 'never'}
          camera={{ fov: 46, near: 0.1, far: 140, position: [0, 6.2, 26], rotation: [-0.24, 0, 0] }}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (event) => {
              event.preventDefault();
              onFail();
            });
            requestAnimationFrame(() => {
              if (readyCalled.current) return;
              readyCalled.current = true;
              onReady();
              invalidate();
            });
          }}
        >
          <color attach="background" args={[GROUND]} />
          <Ground progressRef={progressRef} segments={segments} />
        </Canvas>

        {/* A drawing's marginalia, not a caption card: the interval, the
            scale and the chainage, set as a strip along the bottom edge the
            way they are printed along the bottom of a survey sheet. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-baseline gap-x-8 gap-y-1 border-t border-white/12 px-[var(--spacing-gutter)] py-3 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-white/40 uppercase"
        >
          <span>
            Contours <span className="text-[#9bf0a8]">{CONTOUR_M} m</span>
          </span>
          <span>Index every {CONTOUR_M * 5} m</span>
          <span>Grid 10 m</span>
          <span className="ml-auto">
            Chainage{' '}
            <span ref={chainOut} className="tabular-nums text-white">
              0
            </span>
            <span className="text-white/40"> m</span>
          </span>
        </div>

        {/* Captions high and left, over the empty sky above the horizon —
            the one part of this frame that is not already covered in lines.
            Low and left put white text on top of the contours, which is
            where a drawing office would never put a note either.

            The wrapper needs a real width: with only `left` set and
            absolutely positioned children, it shrank to zero and every
            caption wrapped to one word per line. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[clamp(3.5rem,11svh,6rem)] left-[var(--spacing-gutter)] w-[min(40ch,calc(100%-2*var(--spacing-gutter)))]"
        >
          {terrain.captions.map((caption, i) => (
            <p
              key={caption.id}
              ref={(el) => {
                captionEls.current[i] = el;
              }}
              className="absolute top-0 text-[length:var(--text-base)] leading-[1.4] text-white"
              style={{ opacity: 0 }}
            >
              {caption.text}
            </p>
          ))}
        </div>
      </div>
    </StickyStage>
  );
}
