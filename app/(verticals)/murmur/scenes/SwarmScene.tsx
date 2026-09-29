'use client';

/**
 * SwarmScene — six hundred aircraft, flown from the scroll.
 *
 * Owner: GSAP pins and scrubs (StickyStage); the *positions* are owned by the
 *   vertex shader. The scrub writes one float into one uniform. React renders
 *   nothing per frame and the CPU touches no vertex data at all.
 * Reduced motion / low tier / no WebGL / context lost: never mounted, or
 *   unmounted via onFail — SceneMount keeps the still and the three captions.
 * Mounted only through SceneMount (name "murmur/swarm", heavy).
 *
 * **Deliberately unlike /monolith**, which is the site's other WebGL page.
 * That one is a lit product turntable: physical materials, an environment, six
 * light panels, a camera on an arc, and `frameloop="demand"` because a still
 * object between scroll events has nothing to do. This is the opposite scene
 * on every axis — no lights, no materials, no camera move, no geometry in the
 * ordinary sense. It is forty thousand additively-blended points whose
 * coordinates are computed in the shader, and it runs continuously while it is
 * on screen because a fleet that freezes when you stop scrolling is a
 * photograph, and the whole argument of the page is that a photograph of this
 * is a lie.
 *
 * **Three formations are baked as three attributes**, and the shader mixes
 * between them. This is the reason the scene is affordable: morphing forty
 * thousand points on the CPU means rewriting a 480KB buffer every frame and
 * re-uploading it; morphing them in the shader means changing one float. The
 * positions are computed once, at mount, and never touched again.
 *
 * The stagger is the scene. Every aircraft starts its move at a slightly
 * different moment (`aSeed`), so the fleet arrives over about a third of the
 * transition rather than all at once. Without it forty thousand points move as
 * one rigid body and it reads as a rotating mesh, which is exactly what it
 * must not read as.
 */

import { useCallback, useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color } from 'three';
import type { Group, ShaderMaterial } from 'three';
import StickyStage from '@/components/primitives/StickyStage';
import type { SceneProps } from '@/components/scenes/registry';
import { murmur } from '@/content/verticals/murmur';
import { useDeviceTier } from '@/lib/motion/provider';

/** Two stacked shadows: a tight one for edge definition against a bright
 *  point, and a wide soft one to darken the field behind a whole line. */
const SKY_HALO = '0 0 4px rgb(6 7 11 / 0.95), 0 2px 16px rgb(6 7 11 / 0.9)';

/** Launch and ceiling, in metres — the same figures the envelope section draws. */
const ALT_LOW = 120;
const ALT_HIGH = 180;
const FLEET = 600;
/** How far apart the slowest and fastest aircraft start their move. */
const STAGGER = 0.38;

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

const VERT = /* glsl */ `
  attribute vec3 aSphere;
  attribute vec3 aWave;
  attribute vec3 aRing;
  attribute float aSeed;
  uniform float uP;
  uniform float uTime;
  uniform float uSize;
  varying float vBurn;
  varying float vLeg;

  void main() {
    // Each aircraft runs the same programme, late by its own seed. The
    // progress is scaled by (1 + STAGGER) so that the last one to leave still
    // arrives by the end of the scroll.
    float p = clamp(uP * ${(1 + STAGGER).toFixed(3)} - aSeed * ${STAGGER.toFixed(3)}, 0.0, 1.0);
    float leg = p * 2.0;
    float t = leg < 1.0 ? leg : leg - 1.0;
    float e = smoothstep(0.0, 1.0, t);
    vec3 pos = leg < 1.0 ? mix(aSphere, aWave, e) : mix(aWave, aRing, e);

    // Station keeping. No aircraft holds a point perfectly, and the small
    // constant motion is most of what separates a fleet from a mesh.
    float w = uTime * 0.55 + aSeed * 31.4;
    pos += vec3(sin(w), cos(w * 1.27), sin(w * 0.71)) * 0.09;

    vLeg = p;
    // Brightest mid-transition: an aircraft under power is working hardest
    // exactly when it is most interesting to look at.
    vBurn = 0.42 + 0.58 * sin(t * 3.14159265);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (1.0 / -mv.z) * (0.55 + aSeed * 0.9);
  }
`;

const FRAG = /* glsl */ `
  precision mediump float;
  uniform vec3 uWarm;
  uniform vec3 uCool;
  varying float vBurn;
  varying float vLeg;

  void main() {
    vec2 d = gl_PointCoord - 0.5;
    float r = dot(d, d);
    if (r > 0.25) discard;
    float core = smoothstep(0.25, 0.0, r);
    // Warm on the pad, cold at altitude: the fleet changes colour across the
    // show, so the reader can tell how far through it they are without a bar.
    vec3 col = mix(uWarm, uCool, vLeg);
    gl_FragColor = vec4(col * (0.55 + vBurn), core * core * (0.3 + vBurn * 0.7));
  }
`;

/** Build the three formations once. Pure maths, no allocation per frame. */
function useFormations(count: number): BufferGeometry {
  return useMemo(() => {
    const sphere = new Float32Array(count * 3);
    const wave = new Float32Array(count * 3);
    const ring = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const side = Math.ceil(Math.sqrt(count));
    const golden = Math.PI * (1 + Math.sqrt(5));

    for (let i = 0; i < count; i += 1) {
      const t = i / count;

      // A Fibonacci sphere, because an evenly covered sphere is what a fleet
      // holding a sphere looks like; a random one looks like a cloud.
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = golden * i;
      const sr = 5.2;
      sphere[i * 3] = sr * Math.sin(phi) * Math.cos(theta);
      sphere[i * 3 + 1] = sr * Math.cos(phi);
      sphere[i * 3 + 2] = sr * Math.sin(phi) * Math.sin(theta);

      // The wave: a grid, seen mostly in profile. Amplitude matters more than
      // it looks like it should — at 1.9 units the surface read as a cloud,
      // because forty thousand additive points on a shallow sheet blow out to
      // white long before the shape is legible. The undulation has to be
      // deeper than the sheet is dense.
      const gx = (i % side) / side - 0.5;
      const gz = Math.floor(i / side) / side - 0.5;
      wave[i * 3] = gx * 20;
      wave[i * 3 + 1] = Math.sin(gx * 8.5) * Math.cos(gz * 8.5) * 3.4;
      wave[i * 3 + 2] = gz * 20;

      // The ring: a torus, and genuinely a ring. The first version wound the
      // points seven times around while climbing, which is a helix — and a
      // helix is what it looked like, against a caption that says "ring".
      const ang = t * Math.PI * 2;
      const minor = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1;
      const around = ((Math.sin(i * 41.771) * 24634.6345) % 1 + 1) % 1 * Math.PI * 2;
      // Built in the XY plane, facing the reader. In XZ it was a ring lying
      // flat, which from a camera 1.5 units above the deck is a horizontal
      // bar — geometrically a ring and visually a line. A show flies this one
      // standing up, facing the crowd, for exactly the same reason.
      const tube = 0.62 * Math.sqrt(minor);
      const rr = 6.4 + Math.cos(around) * tube;
      ring[i * 3] = Math.cos(ang) * rr;
      ring[i * 3 + 1] = Math.sin(ang) * rr;
      ring[i * 3 + 2] = Math.sin(around) * tube;

      // Deterministic, not Math.random: a scene that looks different on every
      // reload cannot be screenshotted in a test.
      seed[i] = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
    }

    const geo = new BufferGeometry();
    // `position` is required by three even though the shader never reads it.
    geo.setAttribute('position', new BufferAttribute(sphere.slice(), 3));
    geo.setAttribute('aSphere', new BufferAttribute(sphere, 3));
    geo.setAttribute('aWave', new BufferAttribute(wave, 3));
    geo.setAttribute('aRing', new BufferAttribute(ring, 3));
    geo.setAttribute('aSeed', new BufferAttribute(seed, 1));
    return geo;
  }, [count]);
}

/** Three's `ShaderMaterial` takes an index-signature map, so this carries one
 *  as well as the five names — the names are what make a typo in `uTime` a
 *  compile error rather than a silently dead uniform. */
interface Uniforms {
  [name: string]: { value: unknown };
  uP: { value: number };
  uTime: { value: number };
  uSize: { value: number };
  uWarm: { value: Color };
  uCool: { value: Color };
}

function Fleet({
  progressRef,
  count,
  spinRef,
}: {
  progressRef: RefObject<number>;
  count: number;
  spinRef: RefObject<number>;
}) {
  const geometry = useFormations(count);
  const materialRef = useRef<ShaderMaterial>(null);
  const { size } = useThree();

  // Built once and handed to three, which owns it from then on. Everything
  // per-frame is written through `materialRef` rather than through this
  // object: a value returned by `useMemo` is not ours to mutate, and the
  // React Compiler is right to say so.
  const uniforms = useMemo<Uniforms>(
    () => ({
      uP: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: 30 },
      uWarm: { value: new Color('#ffb257') },
      uCool: { value: new Color('#6fdcff') },
    }),
    [],
  );

  // Point size in pixels has to follow the canvas, or the fleet is a sparse
  // dusting on a large screen and a solid blob on a phone.
  useEffect(() => {
    const m = materialRef.current;
    if (m) m.uniforms.uSize!.value = Math.min(size.height, 900) * 0.055;
  }, [size.height]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    const m = materialRef.current;
    if (m) {
      m.uniforms.uP!.value = progressRef.current;
      m.uniforms.uTime!.value = state.clock.elapsedTime;
    }
    // A slow yaw so the formations are read as volumes rather than as
    // silhouettes. The camera never moves: this is the fleet turning, which is
    // what a show does, and it keeps the projection stable for the captions.
    spinRef.current = state.clock.elapsedTime * 0.045;
  });

  return (
    <points frustumCulled={false}>
      <primitive object={geometry} attach="geometry" />
      <shaderMaterial
        ref={materialRef}
        attach="material"
        args={[
          {
            uniforms,
            vertexShader: VERT,
            fragmentShader: FRAG,
            transparent: true,
            depthWrite: false,
            blending: AdditiveBlending,
          },
        ]}
      />
    </points>
  );
}

/** Applies the yaw outside the fleet so the geometry is never re-uploaded. */
function Yaw({ spinRef, children }: { spinRef: RefObject<number>; children: ReactNode }) {
  const groupRef = useRef<Group>(null);
  useFrame(() => {
    if (groupRef.current) groupRef.current.rotation.y = spinRef.current;
  });
  return <group ref={groupRef}>{children}</group>;
}

export default function SwarmScene({ active, onReady, onFail }: SceneProps) {
  const tier = useDeviceTier();
  const progressRef = useRef(0);
  const spinRef = useRef(0);
  const readyCalled = useRef(false);
  const formationOut = useRef<HTMLSpanElement>(null);
  const movingOut = useRef<HTMLSpanElement>(null);
  const altOut = useRef<HTMLSpanElement>(null);
  const captionEls = useRef<(HTMLParagraphElement | null)[]>([]);
  const { swarm } = murmur;

  // Fill rate, not vertex count, is what costs on a phone: every point is a
  // transparent additive quad and they overlap heavily in the sphere.
  const count = tier === 'high' ? 40000 : 16000;

  useEffect(() => {
    if (!hasWebGL()) onFail();
  }, [onFail]);

  const onProgress = useCallback(
    (p: number) => {
      progressRef.current = p;

      // Telemetry, written straight to the DOM. Never setState: this runs on
      // every scroll frame.
      const leg = p * (1 + STAGGER) * 2;
      if (formationOut.current) {
        formationOut.current.textContent =
          leg < 0.12 ? 'Sphere' : leg < 1.0 ? 'Sphere → wave' : leg < 1.94 ? 'Wave → ring' : 'Ring';
      }
      if (movingOut.current) {
        // How much of the fleet is between two points right now. At the start
        // and the end of each leg the stagger means only part of it is moving.
        const t = leg < 1 ? leg : leg - 1;
        const flying = Math.round(FLEET * Math.min(1, Math.sin(Math.max(0, Math.min(1, t)) * Math.PI) * 1.35));
        movingOut.current.textContent = String(flying);
      }
      if (altOut.current) {
        altOut.current.textContent = String(Math.round(ALT_LOW + (ALT_HIGH - ALT_LOW) * p));
      }

      swarm.captions.forEach((caption, i) => {
        const el = captionEls.current[i];
        if (!el) return;
        const opacity = Math.max(0, 1 - Math.abs(p - caption.at) / 0.2);
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - opacity) * 18).toFixed(1)}px, 0)`;
      });
    },
    [swarm.captions],
  );

  return (
    <StickyStage height={280} onProgress={onProgress}>
      <div className="relative h-svh w-full overflow-hidden bg-[#06070b]">
        <Canvas
          aria-label={swarm.alt}
          role="img"
          className="!absolute inset-0"
          // Additive points are fill-rate bound; 2x costs four times the
          // shading for a difference nobody can see in a point this small.
          dpr={tier === 'high' ? [1, 1.75] : [1, 1.25]}
          // Continuous while on screen, never when off. A fleet that stops
          // when the reader stops is the photograph this page exists to
          // argue against — but it stops completely the moment it is gone.
          frameloop={active ? 'always' : 'never'}
          camera={{ fov: 42, near: 0.1, far: 100, position: [0, 1.5, 17] }}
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
          <color attach="background" args={['#06070b']} />
          <Yaw spinRef={spinRef}>
            <Fleet progressRef={progressRef} count={count} spinRef={spinRef} />
          </Yaw>
        </Canvas>

        {/* Flight-ops telemetry. Not a caption card — this is the readout an
            operator has in front of them, and it is the only thing on the
            stage that is not the sky. */}
        <div
          aria-hidden="true"
          // A halo rather than a card. On a phone the fleet fills the width,
          // so both the readout and the captions sit directly on top of
          // forty thousand bright additive points and white-on-bright is
          // unreadable. A panel would fix it and would also be exactly
          // /monolith's bordered caption card, which this page is meant not
          // to be; a dark text-shadow buys the contrast and keeps the type
          // sitting in the sky.
          style={{ textShadow: SKY_HALO }}
          className="pointer-events-none absolute bottom-[clamp(1.5rem,5svh,3rem)] left-[var(--spacing-gutter)] font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-white/60 uppercase"
        >
          <p>
            Formation <span ref={formationOut} className="text-[#6fdcff]">Sphere</span>
          </p>
          <p className="mt-1.5">
            <span ref={movingOut} className="tabular-nums text-white">
              0
            </span>{' '}
            of {FLEET} under power
          </p>
          <p className="mt-1.5">
            Altitude{' '}
            <span ref={altOut} className="tabular-nums text-white">
              {ALT_LOW}
            </span>
            <span className="text-white/45"> m</span>
          </p>
        </div>

        {/* The type needs somewhere to live. On a phone the fleet fills the
            width and there is no empty corner left, so a halo alone was not
            enough against the densest part of the sphere. This is a gradient
            of the sky's own colour over the top third — the fleet reads as
            fading into haze, which is what a fleet at a hundred and twenty
            metres actually does, and it is not a panel with a border on it. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[38%]"
          style={{
            background:
              'linear-gradient(180deg, rgb(6 7 11 / 0.94) 0%, rgb(6 7 11 / 0.72) 42%, transparent 100%)',
          }}
        />

        {/* One line at a time, set right and high — the opposite corner and the
            opposite treatment to /monolith's bordered card. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[clamp(4.5rem,12svh,7rem)] right-[var(--spacing-gutter)] left-[var(--spacing-gutter)] flex justify-end"
        >
          {swarm.captions.map((caption, i) => (
            <p
              key={caption.id}
              ref={(el) => {
                captionEls.current[i] = el;
              }}
              className="absolute max-w-[36ch] text-right text-[length:var(--text-base)] leading-[1.35] text-white"
              style={{ opacity: 0, textShadow: SKY_HALO }}
            >
              {caption.text}
            </p>
          ))}
        </div>
      </div>
    </StickyStage>
  );
}
