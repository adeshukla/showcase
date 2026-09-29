'use client';

/**
 * MitreScene — one tube cut to fit another, and brazed.
 *
 * Owner: GSAP pins and scrubs (StickyStage). The scrub writes three floats
 *   and calls `invalidate()`; R3F renders one frame per change.
 * Reduced motion / low tier / no WebGL / context lost: never mounted, or
 *   unmounted via onFail — SceneMount keeps the three captions as text.
 * Mounted only through SceneMount (name "coldset/mitre", heavy).
 *
 * **The fourth WebGL technique here, and the fourth kind of thing to draw.**
 * /monolith rasterises lit meshes, /murmur rasterises forty thousand points,
 * /cairn rasterises one plane as a set of lines. This rasterises two solids
 * and computes where one of them *ends* — which is the only one of the four
 * where the geometry itself is the subject rather than the medium.
 *
 * **The cut is a formula, not a model.** A tube of radius r meeting a
 * cylinder of radius R at angle θ ends on a saddle curve, and every point of
 * it is known in closed form:
 *
 *     s(φ) = ( √(R² − r² sin²φ) − r cos φ cos θ ) / sin θ
 *
 * So the geometry uploaded to the GPU is a **flat grid** — a plane, whose uv
 * is (φ, distance along the tube) — and the vertex shader puts every vertex
 * where that equation says it goes. Nothing is modelled, nothing is
 * imported, and changing the angle would change the cut without touching a
 * buffer. This is also why the mitre is exact rather than a mesh that looks
 * about right: it is the same arithmetic a builder does with a hole saw.
 *
 * **The brazed fillet is one term in the same expression.** A fillet is the
 * tube's radius flaring where the silver has pooled, so it is a multiplier
 * on r that decays with distance from the cut — `1 + f·exp(−d/k)`. It grows
 * out of the geometry rather than being a second object placed on top of it,
 * which is both cheaper and the reason it sits exactly on the joint at every
 * angle.
 */

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Canvas, invalidate, useFrame, useThree } from '@react-three/fiber';
import { Color, DoubleSide } from 'three';
import type { ShaderMaterial } from 'three';
import StickyStage from '@/components/primitives/StickyStage';
import type { SceneProps } from '@/components/scenes/registry';
import { coldset } from '@/content/verticals/coldset';
import { useDeviceTier } from '@/lib/motion/provider';

/** Must match `--bg` for `.theme-coldset` in app/globals.css. */
const SHOP = '#232a31';
/** Head tube and down tube radii, in tenths of a millimetre × 10 — i.e. one
 *  scene unit is a centimetre, which keeps the camera at sensible distances. */
const R_HEAD = 1.9;
const R_DOWN = 1.6;
const TUBE_LEN = 9.5;
/** The angle the down tube meets the head tube at, radians. */
const THETA = (58 * Math.PI) / 180;
/** Peak brazing temperature, °C — the figure the readout counts to. */
const PEAK_C = 650;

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
  uHeat: { value: number };
  uFillet: { value: number };
  uGap: { value: number };
  uSteel: { value: Color };
}

/** Shared by both tubes: steel, one key light, and a heat ramp. */
const COMMON = /* glsl */ `
  uniform float uHeat;
  uniform vec3 uSteel;
  varying vec3 vNormal;
  varying float vDist;

  // Steel does not glow evenly. It goes dull red, then cherry, then orange,
  // then a white that is too bright to look at — and it does it hottest
  // where the torch is and cooler a centimetre away, which is the whole
  // reason a joint has a heat-affected zone worth naming.
  vec3 glow(float t) {
    vec3 c = mix(vec3(0.42, 0.03, 0.01), vec3(1.0, 0.33, 0.04), smoothstep(0.0, 0.55, t));
    c = mix(c, vec3(1.0, 0.72, 0.30), smoothstep(0.45, 0.85, t));
    return mix(c, vec3(1.0, 0.95, 0.85), smoothstep(0.82, 1.0, t));
  }

  vec3 shade() {
    vec3 n = normalize(vNormal);
    // Both tubes are open at the ends, because a tube is. Looking into one
    // with back faces culled showed the *background* through it, so each
    // read as a bent sheet rather than a pipe. Drawn double-sided, the
    // inside wall needs its normal turned round or it lights as if it were
    // the outside.
    if (!gl_FrontFacing) n = -n;
    vec3 key = normalize(vec3(-0.5, 0.8, 0.65));
    float lam = max(dot(n, key), 0.0);
    float rim = pow(1.0 - max(dot(n, vec3(0.0, 0.0, 1.0)), 0.0), 2.5);
    vec3 base = uSteel * (0.22 + 0.78 * lam) + vec3(0.9) * pow(lam, 22.0) * 0.5 + vec3(0.35, 0.4, 0.46) * rim * 0.35;

    // Hottest at the joint, falling away along the tube.
    float t = clamp(uHeat * exp(-vDist * 0.85), 0.0, 1.0);
    return mix(base, glow(t), smoothstep(0.02, 0.35, t));
  }
`;

const DOWN_VERT = /* glsl */ `
  uniform float uFillet;
  uniform float uGap;
  varying vec3 vNormal;
  varying float vDist;

  const float R = ${R_HEAD.toFixed(3)};
  const float r = ${R_DOWN.toFixed(3)};
  const float L = ${TUBE_LEN.toFixed(3)};
  const float TH = ${THETA.toFixed(5)};

  void main() {
    // The plane's uv *is* the parameterisation: x around the tube, y along
    // it. No model, no index juggling — a grid is exactly the right shape
    // for a surface of revolution that has been cut at one end.
    float phi = uv.x * 6.28318530718;
    float len = uv.y * L;

    float st = sin(TH);
    float ct = cos(TH);
    vec3 axis = vec3(st, -ct, 0.0);
    vec3 pp = vec3(ct, st, 0.0);
    vec3 qq = vec3(0.0, 0.0, 1.0);

    float sp = sin(phi);
    float cp = cos(phi);
    // The saddle. Guarded because R must exceed r for a mitre to exist at
    // all, and a negative root would fold the tube through itself.
    float cut = (sqrt(max(R * R - r * r * sp * sp, 1e-4)) - r * cp * ct) / st;

    // The fillet: the radius flares where the silver pooled, decaying along
    // the tube. One term, and it lands on the joint at any angle.
    float flare = 1.0 + uFillet * 0.17 * exp(-len / (r * 0.45));

    vec3 radial = cp * pp + sp * qq;
    vec3 pos = (cut + len + uGap) * axis + r * flare * radial;

    vNormal = normalMatrix * radial;
    vDist = len;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const HEAD_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying float vDist;
  void main() {
    vNormal = normalMatrix * normalize(vec3(position.x, 0.0, position.z));
    // The joint wraps the head tube around y = 0, so height above it is the
    // distance the heat has to travel.
    vDist = abs(position.y) * 0.85;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  ${COMMON}
  void main() {
    gl_FragColor = vec4(shade(), 1.0);
  }
`;

function Joint({
  progressRef,
  segments,
}: {
  progressRef: React.RefObject<number>;
  segments: number;
}) {
  const downRef = useRef<ShaderMaterial>(null);
  const headRef = useRef<ShaderMaterial>(null);
  const { camera } = useThree();

  // Two separate objects: three.js takes ownership of each, and the two
  // tubes run different heat curves. Inline, because the compiler will not
  // take a named factory here.
  const downUniforms = useMemo<Uniforms>(
    () => ({
      uHeat: { value: 0 },
      uFillet: { value: 0 },
      uGap: { value: 0 },
      uSteel: { value: new Color('#9aa6b2') },
    }),
    [],
  );
  const headUniforms = useMemo<Uniforms>(
    () => ({
      uHeat: { value: 0 },
      uFillet: { value: 0 },
      uGap: { value: 0 },
      uSteel: { value: new Color('#9aa6b2') },
    }),
    [],
  );

  useFrame(() => {
    const p = progressRef.current;
    const down = downRef.current;
    const head = headRef.current;

    // Three overlapping acts: close the gap, heat and fill, then cool.
    const gap = 2.6 * (1 - Math.min(1, p / 0.3));
    const heat =
      p < 0.3 ? 0 : p < 0.62 ? (p - 0.3) / 0.32 : Math.max(0, 1 - (p - 0.62) / 0.3);
    const fillet = Math.min(1, Math.max(0, (p - 0.36) / 0.3));

    if (down) {
      down.uniforms.uGap!.value = gap;
      down.uniforms.uHeat!.value = heat;
      down.uniforms.uFillet!.value = fillet;
    }
    if (head) {
      head.uniforms.uHeat!.value = heat * 0.85;
    }

    // One slow pass around the joint. The camera is the only thing here that
    // is not the object, so it moves as little as it can get away with.
    // Far enough back that both tubes read as tubes. At 15.5 the joint
    // filled the frame and the scene looked like two abstract pipes rather
    // than a bicycle joint — the whole point is that a reader recognises
    // what they are looking at.
    const a = -0.55 + p * 1.15;
    const radius = 23 - Math.sin(p * Math.PI) * 2.6;
    camera.position.set(Math.sin(a) * radius, 2.4 + p * 1.6, Math.cos(a) * radius);
    camera.lookAt(1.6, -1.9, 0);
  });

  return (
    <group>
      {/* The head tube, running through the joint and past it both ways. */}
      <mesh frustumCulled={false}>
        <cylinderGeometry args={[R_HEAD, R_HEAD, 11, segments, 1, true]} />
        <shaderMaterial
          ref={headRef}
          attach="material"
          args={[{ uniforms: headUniforms, vertexShader: HEAD_VERT, fragmentShader: FRAG, side: DoubleSide }]}
        />
      </mesh>

      {/* The down tube. A plane, bent into a mitred tube by its own shader. */}
      <mesh frustumCulled={false}>
        <planeGeometry args={[1, 1, segments, Math.round(segments / 2)]} />
        <shaderMaterial
          ref={downRef}
          attach="material"
          args={[{ uniforms: downUniforms, vertexShader: DOWN_VERT, fragmentShader: FRAG, side: DoubleSide }]}
        />
      </mesh>
    </group>
  );
}

export default function MitreScene({ active, onReady, onFail }: SceneProps) {
  const tier = useDeviceTier();
  const progressRef = useRef(0);
  const readyCalled = useRef(false);
  const tempOut = useRef<HTMLSpanElement>(null);
  const stageOut = useRef<HTMLSpanElement>(null);
  const captionEls = useRef<(HTMLParagraphElement | null)[]>([]);
  const { mitre } = coldset;

  const segments = tier === 'high' ? 128 : 72;

  useEffect(() => {
    if (!hasWebGL()) onFail();
  }, [onFail]);

  const onProgress = useCallback(
    (p: number) => {
      progressRef.current = p;
      invalidate();

      const heat =
        p < 0.3 ? 0 : p < 0.62 ? (p - 0.3) / 0.32 : Math.max(0, 1 - (p - 0.62) / 0.3);
      if (tempOut.current) {
        // Room temperature to peak and back. The same curve the shader uses,
        // so the number and the colour cannot disagree.
        tempOut.current.textContent = String(Math.round(18 + (PEAK_C - 18) * heat));
      }
      if (stageOut.current) {
        stageOut.current.textContent =
          p < 0.3 ? 'Offer up' : p < 0.62 ? 'Braze' : p < 0.88 ? 'Cool' : 'File back';
      }

      mitre.captions.forEach((caption, i) => {
        const el = captionEls.current[i];
        if (!el) return;
        const opacity = Math.max(0, 1 - Math.abs(p - caption.at) / 0.2);
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - opacity) * 16).toFixed(1)}px, 0)`;
      });
    },
    [mitre.captions],
  );

  return (
    <StickyStage height={280} onProgress={onProgress}>
      <div className="relative h-svh w-full overflow-hidden" style={{ backgroundColor: SHOP }}>
        <Canvas
          aria-label={mitre.alt}
          role="img"
          className="!absolute inset-0"
          dpr={tier === 'high' ? [1, 1.75] : [1, 1.25]}
          // Steel does not move on its own. One frame per scroll event.
          frameloop={active ? 'demand' : 'never'}
          camera={{ fov: 34, near: 0.1, far: 120, position: [0, 2.4, 23] }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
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
          <color attach="background" args={[SHOP]} />
          <Joint progressRef={progressRef} segments={segments} />
        </Canvas>

        {/* A pyrometer and a stage name — the two things on the bench that
            are not the torch. Bottom-left, mono, no panel. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[clamp(1.5rem,5svh,3rem)] left-[var(--spacing-gutter)] font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-white/55 uppercase"
        >
          <p>
            <span ref={stageOut} className="text-[var(--accent)]">
              Offer up
            </span>
          </p>
          <p className="mt-1.5">
            <span ref={tempOut} className="tabular-nums text-white">
              18
            </span>
            <span className="text-white/55"> °C at the joint</span>
          </p>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[clamp(3.5rem,11svh,6rem)] right-[var(--spacing-gutter)] w-[min(38ch,calc(100%-2*var(--spacing-gutter)))]"
        >
          {mitre.captions.map((caption, i) => (
            <p
              key={caption.id}
              ref={(el) => {
                captionEls.current[i] = el;
              }}
              className="absolute top-0 right-0 text-right text-[length:var(--text-base)] leading-[1.4] text-white"
              style={{ opacity: 0, textShadow: '0 0 4px rgb(20 24 28 / 0.95), 0 2px 18px rgb(20 24 28 / 0.9)' }}
            >
              {caption.text}
            </p>
          ))}
        </div>
      </div>
    </StickyStage>
  );
}
