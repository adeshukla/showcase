'use client';

/**
 * AccordScene — three notes merging, raymarched.
 *
 * Owner: GSAP pins and scrubs (StickyStage); the *image* is owned entirely by
 *   a fragment shader. There is no geometry in this scene at all beyond the
 *   single full-screen triangle the shader is rasterised on.
 * Reduced motion / low tier / no WebGL / context lost: never mounted, or
 *   unmounted via onFail — SceneMount keeps the three notes as text.
 * Mounted only through SceneMount (name "sillage/accord", heavy).
 *
 * **The third WebGL technique on this site, and deliberately the third
 * kind.** /monolith rasterises lit meshes. /murmur rasterises forty thousand
 * additive points. This rasterises nothing: every pixel marches a ray through
 * a signed-distance field until it hits an implicit surface, and the surface
 * exists only as an equation. Nothing is uploaded to the GPU except two
 * triangles and eight floats.
 *
 * **Why a distance field is the honest shape for this trade.** A fragrance is
 * three materials that arrive at different speeds and end as one thing you
 * cannot point at the seam of. A smooth union of three spheres is that, as
 * arithmetic: at k = 0.35 you can see three objects touching, and at k = 1.5
 * there is one surface and no evidence there were ever three. The scroll
 * moves k and the separation together, so the reader is not watching an
 * animation of a merge — they are watching the merge.
 *
 * **Cost.** Raymarching is fill-rate work and scales with pixels, not with
 * scene complexity, so the two knobs are step count and resolution. Forty
 * steps is enough for three spheres with a generous smooth-min; the normal is
 * a four-tap gradient taken only where a ray hit. DPR is capped hard — at 2x
 * this is four times the shading for an edge nobody can see on a surface with
 * no texture on it.
 */

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Color, Vector2 } from 'three';
import type { ShaderMaterial } from 'three';
import StickyStage from '@/components/primitives/StickyStage';
import type { SceneProps } from '@/components/scenes/registry';
import { sillage } from '@/content/verticals/sillage';
import { useDeviceTier } from '@/lib/motion/provider';

/** Radius of the sphere every blob fits inside, at maximum separation. */
const BOUND = 4.6;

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
  uP: { value: number };
  uTime: { value: number };
  uRes: { value: Vector2 };
  uGround: { value: Color };
  uWarm: { value: Color };
  uSteps: { value: number };
}

/** A full-screen triangle, not a quad: one primitive, no diagonal seam, and
 *  no vertex work worth naming. The position is generated from the vertex id
 *  in clip space, so the camera is irrelevant and never touched. */
const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uP;
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec3 uGround;
  uniform vec3 uWarm;
  uniform float uSteps;

  // Polynomial smooth minimum. k is the whole point of this scene: it is the
  // width of the blend, and moving it from 0.35 to 1.5 is the difference
  // between three materials touching and one accord.
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  float map(vec3 p) {
    float sep = mix(2.75, 0.22, uP);
    float k = mix(0.3, 1.55, uP);
    float t = uTime * 0.3;

    // Top note: smallest, highest, and the one that leaves.
    vec3 a = vec3(-sep, 0.75 + sin(t) * 0.22, 0.1);
    // Heart: the largest share of the formula.
    vec3 b = vec3(sep * 0.15, -0.1 + cos(t * 1.17) * 0.24, -0.15);
    // Base: low and slow. The three x offsets sum to zero on purpose — at
    // -1, +0.35 and +0.95 the centre of the group sat a tenth of a
    // separation to the right, and the accord drifted across the frame as
    // it closed.
    vec3 c = vec3(sep * 0.85, -0.85 + sin(t * 0.83) * 0.18, 0.25);

    // The top note also *shrinks* across the scroll. It is seventeen per cent
    // of the formula and twenty minutes of the wear, and a merge in which all
    // three parts survive at full size would be describing a different craft.
    float d = length(p - a) - mix(0.92, 0.46, uP);
    d = smin(d, length(p - b) - 1.02, k);
    d = smin(d, length(p - c) - 0.86, k);
    return d;
  }

  vec3 normalAt(vec3 p) {
    // Tetrahedral four-tap. Cheaper than six axis-aligned taps and taken only
    // on rays that actually hit something.
    vec2 e = vec2(1.0, -1.0) * 0.0015;
    return normalize(
      e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) +
      e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)
    );
  }

  // A room, not an HDRI. Two soft sources and a floor, evaluated
  // analytically — a polished surface is a mirror and needs something to be
  // a mirror of, but it does not need a file to download.
  vec3 room(vec3 rd) {
    float sky = smoothstep(-0.45, 0.85, rd.y);
    vec3 col = mix(uGround * 0.62, vec3(1.0), sky);
    float key = pow(max(dot(rd, normalize(vec3(-0.45, 0.72, 0.5))), 0.0), 26.0);
    float fill = pow(max(dot(rd, normalize(vec3(0.75, 0.15, 0.4))), 0.0), 8.0);
    return col + vec3(1.0) * key * 1.5 + uWarm * fill * 0.35;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    uv.x *= uRes.x / max(uRes.y, 1.0);

    vec3 ro = vec3(0.0, 0.0, 6.2);
    vec3 rd = normalize(vec3(uv * 0.62, -1.0));

    // Everything the field can contain sits inside this sphere. Testing it
    // first is the difference between marching every pixel on the screen and
    // marching only the pixels that could possibly hit something — about a
    // quarter of them. It costs one dot product and it was worth seventy-odd
    // long tasks on a throttled profile.
    float od = dot(ro, rd);
    float disc = od * od - (dot(ro, ro) - BOUND_R * BOUND_R);

    float t = 0.0;
    float hit = 0.0;
    if (disc > 0.0) {
      float root = sqrt(disc);
      float tFar = -od + root;
      t = max(-od - root, 0.0);
      for (int i = 0; i < 48; i++) {
        if (float(i) >= uSteps) break;
        vec3 p = ro + rd * t;
        float d = map(p);
        if (d < 0.0015) { hit = 1.0; break; }
        t += d;
        // Past the back of the bounding sphere there is nothing left to hit.
        if (t > tFar) break;
      }
    }

    // The page's own paper, so the canvas has no edge against the section.
    vec3 col = uGround;

    if (hit > 0.5) {
      vec3 p = ro + rd * t;
      vec3 n = normalAt(p);
      float fres = pow(1.0 - max(dot(n, -rd), 0.0), 4.0);
      vec3 refl = room(reflect(rd, n));

      // Thin-film interference, approximated with a cosine palette driven by
      // the grazing angle. A real perfume bottle does not do this; a soap
      // film does, and so does every chromed surface people actually mean
      // when they say iridescent.
      float phase = fres * 5.4 + n.y * 1.1 + uP * 0.8;
      vec3 film = 0.5 + 0.5 * cos(vec3(phase, phase + 2.1, phase + 4.2));

      col = mix(uGround * 0.5, refl, 0.55 + 0.45 * fres);
      col = mix(col, col * film * 1.35, 0.42);
      // A dark rim so the form has an edge against pale paper, which pure
      // reflection does not give you.
      col *= 0.52 + 0.48 * smoothstep(0.0, 0.55, dot(n, normalize(vec3(-0.3, 0.6, 0.75))));
      col += vec3(1.0) * pow(fres, 2.4) * 0.5;
    }

    // Dither. Eight-bit banding is very visible on a large, smooth, pale
    // gradient and this is the cheapest possible cure.
    float grain = fract(sin(dot(vUv * uRes, vec2(12.9898, 78.233))) * 43758.5453);
    col += (grain - 0.5) / 255.0;

    gl_FragColor = vec4(col, 1.0);
  }
`.replaceAll('BOUND_R', BOUND.toFixed(1));

function Field({
  progressRef,
  steps,
  ground,
}: {
  progressRef: React.RefObject<number>;
  steps: number;
  ground: string;
}) {
  const materialRef = useRef<ShaderMaterial>(null);
  const { size, viewport } = useThree();

  const uniforms = useMemo<Uniforms>(
    () => ({
      uP: { value: 0 },
      uTime: { value: 0 },
      uRes: { value: new Vector2(1, 1) },
      uGround: { value: new Color(ground) },
      uWarm: { value: new Color('#ffd9a8') },
      uSteps: { value: steps },
    }),
    [ground, steps],
  );

  useEffect(() => {
    const m = materialRef.current;
    if (m) (m.uniforms.uRes!.value as Vector2).set(size.width, size.height);
  }, [size.width, size.height]);

  useFrame((state) => {
    const m = materialRef.current;
    if (!m) return;
    m.uniforms.uP!.value = progressRef.current;
    m.uniforms.uTime!.value = state.clock.elapsedTime;
  });

  return (
    <mesh frustumCulled={false} scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        attach="material"
        args={[{ uniforms, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false }]}
      />
    </mesh>
  );
}

/** Must match `--bg` for `.theme-sillage` in app/globals.css: the shader
 *  paints the page's own paper wherever a ray misses, and a canvas one shade
 *  off its section is a visible rectangle. */
const PAPER = '#f4f1ea';

export default function AccordScene({ active, onReady, onFail }: SceneProps) {
  const tier = useDeviceTier();
  const progressRef = useRef(0);
  const readyCalled = useRef(false);
  const noteEls = useRef<(HTMLParagraphElement | null)[]>([]);
  const blendOut = useRef<HTMLSpanElement>(null);
  const { field } = sillage;

  useEffect(() => {
    if (!hasWebGL()) onFail();
  }, [onFail]);

  const onProgress = useCallback(
    (p: number) => {
      progressRef.current = p;
      if (blendOut.current) {
        // The same number the shader is using. A readout that agreed with the
        // picture only approximately would be worse than no readout.
        blendOut.current.textContent = (0.3 + (1.55 - 0.3) * p).toFixed(2);
      }
      field.notes.forEach((note, i) => {
        const el = noteEls.current[i];
        if (!el) return;
        const opacity = Math.max(0, 1 - Math.abs(p - note.at) / 0.22);
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - opacity) * 14).toFixed(1)}px, 0)`;
      });
    },
    [field.notes],
  );

  return (
    <StickyStage height={260} onProgress={onProgress}>
      <div className="relative h-svh w-full overflow-hidden" style={{ backgroundColor: PAPER }}>
        <Canvas
          aria-label={field.alt}
          role="img"
          className="!absolute inset-0"
          // Raymarching costs pixels. 1.5 is already generous for a surface
          // with no texture and no hard edges on it.
          dpr={tier === 'high' ? [1, 1.25] : [0.75, 1]}
          frameloop={active ? 'always' : 'never'}
          orthographic
          camera={{ position: [0, 0, 1], zoom: 1 }}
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
            });
          }}
        >
          <Field progressRef={progressRef} steps={tier === 'high' ? 46 : 32} ground={PAPER} />
        </Canvas>

        {/* The notes, set centred and low — a perfume house's own layout, and
            the opposite of /murmur's right-aligned ops readout. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[var(--spacing-gutter)] bottom-[clamp(3.5rem,13svh,7rem)] flex justify-center"
        >
          {sillage.field.notes.map((note, i) => (
            <p
              key={note.id}
              ref={(el) => {
                noteEls.current[i] = el;
              }}
              className="absolute max-w-[42ch] text-center text-[length:var(--text-base)] leading-[1.45] text-[#2a2620]"
              style={{ opacity: 0 }}
            >
              {note.text}
            </p>
          ))}
        </div>

        {/* One number, top-right, in the smallest type on the page: the
            blend width the shader is actually running at. It was bottom-right
            first, which on a phone put it on the same line as a caption that
            is full-width there — the top of this stage is empty paper and the
            bottom never is. */}
        <p
          aria-hidden="true"
          className="pointer-events-none absolute top-[clamp(1.25rem,4svh,2.25rem)] right-[var(--spacing-gutter)] font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[#2a2620]/60 uppercase"
        >
          blend k <span ref={blendOut} className="tabular-nums text-[#2a2620]">0.30</span>
        </p>
      </div>
    </StickyStage>
  );
}
