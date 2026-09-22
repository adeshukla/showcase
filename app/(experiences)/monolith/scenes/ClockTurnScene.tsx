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

import { useCallback, useEffect, useRef, type MutableRefObject } from 'react';
import { Canvas, invalidate, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei';
import type { DirectionalLight } from 'three';
import StickyStage from '@/components/primitives/StickyStage';
import type { SceneProps } from '@/components/scenes/registry';
import { monolithPage } from '@/content/experiences/monolith';
import { useDeviceTier } from '@/lib/motion/provider';

const CAPTION_SPAN = 0.16;
const TITANIUM = '#b8bbc0';
const ANODISED = '#24272c';

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Moves the camera and the key light from the scroll progress, once per rendered frame. */
function Rig({ progress }: { progress: MutableRefObject<number> }) {
  const { camera } = useThree();
  const key = useRef<DirectionalLight>(null);

  useFrame(() => {
    const p = progress.current;
    // A showroom turntable, not a spin: 0 → 140° around, a gentle arc up and down.
    const azimuth = (-20 + 140 * p) * (Math.PI / 180);
    const elevation = (8 + 14 * Math.sin(p * Math.PI)) * (Math.PI / 180);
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

function Clock() {
  return (
    <group rotation={[0, 0, 0]}>
      {/* Case: one billet, 0.4 mm chamfer read as a small radius at this scale. */}
      <RoundedBox args={[1, 1, 0.48]} radius={0.025} smoothness={5}>
        <meshPhysicalMaterial
          color={TITANIUM}
          metalness={1}
          roughness={0.3}
          anisotropy={0.85}
          anisotropyRotation={Math.PI / 2}
        />
      </RoundedBox>

      {/* The engraved line at twelve. */}
      <mesh position={[0, 0.38, 0.2405]}>
        <boxGeometry args={[0.012, 0.09, 0.002]} />
        <meshStandardMaterial color={ANODISED} metalness={0.4} roughness={0.6} />
      </mesh>

      {/* The single hand, just past ten. */}
      <group position={[0, 0, 0.246]} rotation={[0, 0, Math.PI * 0.34]}>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[0.022, 0.34, 0.01]} />
          <meshStandardMaterial color={ANODISED} metalness={0.6} roughness={0.35} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.014, 32]} />
        <meshStandardMaterial color={ANODISED} metalness={0.6} roughness={0.35} />
      </mesh>
    </group>
  );
}

export default function ClockTurnScene({ active, onReady, onFail }: SceneProps) {
  const tier = useDeviceTier();
  const progress = useRef(0);
  const captionEls = useRef<(HTMLParagraphElement | null)[]>([]);
  const readyCalled = useRef(false);
  const { turn, hero } = monolithPage;

  useEffect(() => {
    if (!hasWebGL()) onFail();
  }, [onFail]);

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
          frameloop={active ? 'demand' : 'never'}
          camera={{ fov: 30, near: 0.1, far: 50, position: [0, 0.4, 3.1] }}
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
            });
          }}
        >
          <color attach="background" args={['#1b1814']} />
          <ambientLight intensity={0.15} />
          <Rig progress={progress} />
          <Clock />
          <ContactShadows position={[0, -0.52, 0]} opacity={0.55} scale={3} blur={2.6} far={1.2} frames={1} />
          {/* Museum lighting, built in the scene: one large soft key from
              above-left, one narrow warm rim. No HDRI file. */}
          <Environment resolution={256} frames={1}>
            <Lightformer form="rect" intensity={3} color="#fff1dc" position={[-3, 4, 3]} scale={[6, 3, 1]} />
            <Lightformer form="rect" intensity={1.6} color="#ffd9a8" position={[4, 1, -2]} scale={[0.6, 5, 1]} />
            <Lightformer form="rect" intensity={0.6} color="#ffffff" position={[0, -3, 2]} scale={[8, 1, 1]} />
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
