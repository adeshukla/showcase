'use client';

/**
 * ClockTurnScene
 * Owner: GSAP pins and scrubs (StickyStage); React Three Fiber renders. The
 *   scrub writes progress into a ref and calls `invalidate()`; R3F renders one
 *   frame per change. `frameloop="demand"` — **the loop never runs
 *   continuously**, and when the stage is offscreen it is `"never"`.
 * Reduced motion / low tier / no WebGL / context lost: never
 *   mounted, or unmounted via onFail — SceneMount keeps the still and the three
 *   captions. No model or environment file exists to be requested: the clock
 *   is built from primitives and lit by in-scene light panels.
 * Mid tier, which includes every capable phone: DPR capped at 1.5.
 *
 * Mounted only through SceneMount (name "monolith/turn", heavy).
 *
 * Built in code rather than loaded as a .glb: the object is literally a
 * machined block with one hand, so a model file would be ~3 MB of download for
 * geometry that is a dozen lines here. docs/DECISIONS.md, 2026-09-22.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, invalidate, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Instance, Instances, Lightformer, RoundedBox } from '@react-three/drei';
import type { DirectionalLight } from 'three';
import StickyStage from '@/components/primitives/StickyStage';
import type { SceneProps } from '@/components/scenes/registry';
import { monolithPage } from '@/content/experiences/monolith';
import { useDeviceTier } from '@/lib/motion/provider';

const CAPTION_SPAN = 0.16;
const TITANIUM = '#b8bbc0';
const ACCENT = '#d9a441';

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Links every shader off the main thread before the first frame is drawn.
 *  Without it the first render compiles them synchronously, which on a real GPU
 *  was a 2.4 s task landing on the reader's first interaction (INP 856 ms).
 *  `compileAsync` uses KHR_parallel_shader_compile, so the page stays responsive
 *  while the driver works. docs/DECISIONS.md, 2026-10-31. */
function Precompile({ onDone }: { onDone: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let cancelled = false;
    void gl
      .compileAsync(scene, camera)
      .catch(() => {})
      .then(() => {
        if (!cancelled) onDone();
      });
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, onDone]);
  return null;
}

/** Moves the camera and the key light from the scroll progress, once per rendered frame. */
function Rig({ progress }: { progress: MutableRefObject<number> }) {
  const { camera } = useThree();
  const key = useRef<DirectionalLight>(null);

  useFrame(() => {
    const p = progress.current;
    // A showroom turntable, not a spin — and deliberately a narrow one.
    // The old sweep ran -20° to +120°, which spent most of the scroll looking at
    // the back of the case: a blank machined slab with nothing on it. The dial
    // is the product. This arc keeps the face in view from three-quarter left to
    // three-quarter right and never turns past the edge.
    const azimuth = (-46 + 92 * p) * (Math.PI / 180);
    const elevation = (6 + 12 * Math.sin(p * Math.PI)) * (Math.PI / 180);
    const radius = 3.1;
    camera.position.set(
      radius * Math.sin(azimuth) * Math.cos(elevation),
      radius * Math.sin(elevation),
      radius * Math.cos(azimuth) * Math.cos(elevation),
    );
    camera.lookAt(0, 0, 0);
    // The highlight travels across the brushed face as the light swings.
    key.current?.position.set(Math.cos(p * Math.PI) * 4, 3.5, 2.5 + p * 2);
  });

  return <directionalLight ref={key} intensity={2.2} color="#fff4e6" />;
}

/** Twelve applied hour markers and sixty minute ticks, as two instanced meshes.
 *  The old face carried one engraved line and one hand, which is why the clock
 *  rendered as a blank slab: a polished metal surface shows only what is around
 *  it, so with nothing on the dial and a dark room to reflect, there was
 *  nothing to see. Detail is what gives light somewhere to catch.
 *  docs/DECISIONS.md, 2026-09-23. */
function Dial() {
  const hours = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        const radius = 0.335;
        return {
          key: `h${i}`,
          position: [Math.sin(angle) * radius, Math.cos(angle) * radius, 0] as const,
          rotation: [0, 0, -angle] as const,
          // Twelve is a double-width baton, so the clock reads upright at a glance.
          scale: [i === 0 ? 2.1 : 1, 1, 1] as const,
        };
      }),
    [],
  );

  const minutes = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => {
        if (i % 5 === 0) return null;
        const angle = (i / 60) * Math.PI * 2;
        const radius = 0.395;
        return {
          key: `m${i}`,
          position: [Math.sin(angle) * radius, Math.cos(angle) * radius, 0] as const,
          rotation: [0, 0, -angle] as const,
        };
      }).filter(Boolean) as { key: string; position: readonly [number, number, number]; rotation: readonly [number, number, number] }[],
    [],
  );

  return (
    <group position={[0, 0, 0.2412]}>
      <Instances limit={12} range={12}>
        <boxGeometry args={[0.016, 0.052, 0.004]} />
        <meshStandardMaterial color="#f2efe9" metalness={0.35} roughness={0.28} />
        {hours.map((h) => (
          <Instance key={h.key} position={h.position} rotation={h.rotation} scale={h.scale} />
        ))}
      </Instances>

      <Instances limit={48} range={48}>
        <boxGeometry args={[0.0055, 0.018, 0.003]} />
        <meshStandardMaterial color="#8d9299" metalness={0.5} roughness={0.45} />
        {minutes.map((m) => (
          <Instance key={m.key} position={m.position} rotation={m.rotation} />
        ))}
      </Instances>
    </group>
  );
}

function Clock() {
  return (
    <group rotation={[0, 0, 0]}>
      {/* Case: one billet, 0.4 mm chamfer read as a small radius at this scale. */}
      <RoundedBox args={[1, 1, 0.48]} radius={0.025} smoothness={5}>
        <meshPhysicalMaterial
          color={TITANIUM}
          metalness={1}
          roughness={0.34}
          anisotropy={0.9}
          anisotropyRotation={Math.PI / 2}
          clearcoat={0.15}
          clearcoatRoughness={0.5}
        />
      </RoundedBox>

      {/* The dial is recessed into the face, so it catches a different light to
          the case around it and the clock reads as two machined parts rather
          than one printed panel. */}
      <mesh position={[0, 0, 0.2285]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.44, 0.44, 0.024, 96]} />
        <meshPhysicalMaterial
          color="#15171a"
          metalness={0.85}
          roughness={0.42}
          anisotropy={0.7}
        />
      </mesh>

      {/* A polished lip around the dial, which is the one bright line on the
          object and what makes the recess legible from a three-quarter view. */}
      {/* No rotation. A torus is already built in the XY plane, facing the
          camera; rotating it a quarter turn like the cylinder above laid it
          flat and it rendered as a halo straight through the clock's middle. */}
      <mesh position={[0, 0, 0.2395]}>
        <torusGeometry args={[0.443, 0.008, 16, 96]} />
        <meshStandardMaterial color="#e6e8ea" metalness={1} roughness={0.12} />
      </mesh>

      <Dial />

      {/* Hour and minute hands, at 10:09 — the angle every watch is
          photographed at, because it frames the twelve instead of covering it. */}
      <group position={[0, 0, 0.247]} rotation={[0, 0, -Math.PI * (10.15 / 6)]}>
        <mesh position={[0, 0.105, 0]}>
          <boxGeometry args={[0.026, 0.23, 0.009]} />
          <meshStandardMaterial color="#f2efe9" metalness={0.5} roughness={0.3} />
        </mesh>
      </group>
      <group position={[0, 0, 0.2525]} rotation={[0, 0, -Math.PI * (9 / 30)]}>
        <mesh position={[0, 0.16, 0]}>
          <boxGeometry args={[0.016, 0.35, 0.008]} />
          <meshStandardMaterial color="#f2efe9" metalness={0.5} roughness={0.3} />
        </mesh>
      </group>
      <group position={[0, 0, 0.2555]} rotation={[0, 0, Math.PI * 0.62]}>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[0.006, 0.4, 0.004]} />
          <meshStandardMaterial color={ACCENT} metalness={0.3} roughness={0.35} />
        </mesh>
      </group>

      {/* Hub. */}
      <mesh position={[0, 0, 0.2555]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.028, 0.028, 0.02, 48]} />
        <meshStandardMaterial color="#e6e8ea" metalness={1} roughness={0.15} />
      </mesh>

      {/* Two machine screws on the case front, off-axis. Real objects are not
          symmetrical everywhere, and this is the detail that most makes the
          render stop looking like a mockup. */}
      {[-0.42, 0.42].map((x) => (
        <mesh key={x} position={[x, -0.42, 0.2405]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.006, 24]} />
          <meshStandardMaterial color="#9aa0a6" metalness={1} roughness={0.28} />
        </mesh>
      ))}
    </group>
  );
}

export default function ClockTurnScene({ active, onReady, onFail }: SceneProps) {
  const tier = useDeviceTier();
  const progress = useRef(0);
  const captionEls = useRef<(HTMLParagraphElement | null)[]>([]);
  const readyCalled = useRef(false);
  const [compiled, setCompiled] = useState(false);
  const { turn, hero } = monolithPage;

  useEffect(() => {
    if (!hasWebGL()) onFail();
  }, [onFail]);

  // Frames are drawn only once the shaders exist; `ready` follows the first one.
  const onCompiled = useCallback(() => {
    setCompiled(true);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (readyCalled.current) return;
        readyCalled.current = true;
        onReady();
      }),
    );
  }, [onReady]);

  const onProgress = useCallback(
    (p: number) => {
      progress.current = p;
      invalidate();
      turn.captions.forEach((caption, i) => {
        const el = captionEls.current[i];
        if (!el) return;
        const opacity = Math.max(0, 1 - Math.abs(p - caption.at) / CAPTION_SPAN);
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - opacity) * 24).toFixed(1)}px, 0)`;
      });
    },
    [turn.captions],
  );

  return (
    <StickyStage height={250} onProgress={onProgress}>
      <div className="relative h-svh w-full">
        <Canvas
          aria-label={hero.plate.alt}
          role="img"
          className="!absolute inset-0"
          dpr={tier === 'high' ? [1, 2] : [1, 1.5]}
          frameloop={active && compiled ? 'demand' : 'never'}
          camera={{ fov: 30, near: 0.1, far: 50, position: [0, 0.4, 3.1] }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (event) => {
              event.preventDefault();
              onFail();
            });
          }}
        >
          <color attach="background" args={['#191614']} />
          <ambientLight intensity={0.35} />
          <Rig progress={progress} />
          <Precompile onDone={onCompiled} />
          <Clock />
          <ContactShadows position={[0, -0.52, 0]} opacity={0.55} scale={3} blur={2.6} far={1.2} frames={1} />
          {/* Museum lighting, built in the scene — no HDRI file to download.
              A polished metal surface is a mirror: it has no colour of its own
              and renders exactly as dark as the room around it. Three dim
              panels in a near-black room is why this clock read as a black
              slab. There are now six, they are brighter, and two of them are
              narrow strips placed to draw a hard highlight down the chamfer as
              the object turns — which is the line that tells you it is metal. */}
          <Environment resolution={256} frames={1}>
            <Lightformer form="rect" intensity={5} color="#fff1dc" position={[-3, 4, 3]} scale={[7, 4, 1]} />
            <Lightformer form="rect" intensity={3.2} color="#ffe6c4" position={[4, 2, 2]} scale={[3, 5, 1]} />
            <Lightformer form="rect" intensity={2.4} color="#ffd9a8" position={[4, 1, -2]} scale={[0.6, 6, 1]} />
            <Lightformer form="rect" intensity={2} color="#cfe3ff" position={[-4, 0, -3]} scale={[0.5, 6, 1]} />
            <Lightformer form="rect" intensity={1.2} color="#ffffff" position={[0, -3, 2]} scale={[9, 1.5, 1]} />
            <Lightformer form="ring" intensity={1.6} color="#ffffff" position={[0, 2, 5]} scale={[2.5, 2.5, 1]} />
          </Environment>
        </Canvas>

        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {turn.captions.map((caption, i) => (
            <p
              key={caption.id}
              ref={(el) => {
                captionEls.current[i] = el;
              }}
              className="absolute bottom-[12svh] left-[var(--spacing-gutter)] max-w-md rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--scrim)] p-5 text-[length:var(--text-base)] backdrop-blur-sm"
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
