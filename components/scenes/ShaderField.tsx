'use client';

/**
 * ShaderField — the hub's signature.
 * Owner: raw WebGL2, one fullscreen triangle, one fragment shader. Driven by
 *   the rAF governor, so it stops dead when it scrolls out of view.
 * Reduced motion: one frame is drawn and the loop never starts. The field is
 *   still there, it simply does not move.
 * Low tier / no WebGL2 / context lost: the canvas is removed and the CSS
 *   gradient underneath is the background. Nothing is lost but the motion.
 *
 * **Why raw WebGL rather than three.js.** three is already a dependency, but it
 * is ~150 KB for a scene graph this does not have: there is no camera, no mesh,
 * no lighting and no geometry — a single triangle covering the viewport and a
 * shader. Pulling three onto the hub would put it on the critical path of the
 * one route that must be fastest. This is about 4 KB of source and imports
 * nothing.
 *
 * **Why a triangle and not a quad.** A single oversized triangle covers the
 * viewport with one primitive and no diagonal seam where two triangles would
 * meet, which is the standard trick for fullscreen passes.
 *
 * The field itself is domain-warped fractal noise — noise whose input
 * coordinates are themselves displaced by noise. That is what gives it the
 * slow, liquid, marbled movement rather than the boiling look of plain fbm.
 */

import { useEffect, useRef, useState } from 'react';
import { register } from '@/lib/perf/raf-governor';
import { useMotionState } from '@/lib/motion/provider';

const VERTEX = `#version 300 es
void main() {
  // Three vertices that cover the whole clip space, from gl_VertexID alone —
  // no attribute buffers at all.
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2  uResolution;
uniform float uTime;
uniform vec2  uPointer;
uniform float uScroll;
uniform vec3  uInk;
uniform vec3  uAccent;
uniform vec3  uGround;

out vec4 fragColour;

// Classic 2D value noise, smoothed.
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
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
  float total = 0.0;
  float amplitude = 0.5;
  // Four octaves, not five. The fifth is below the size of a pixel once the
  // field is drawn to a capped backing store and upscaled, so it was being
  // computed and then thrown away.
  for (int i = 0; i < 4; i++) {
    total += noise(p) * amplitude;
    p *= 2.02;
    amplitude *= 0.5;
  }
  return total;
}

void main() {
  // Aspect-correct so the field does not stretch on a wide monitor.
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / min(uResolution.x, uResolution.y);

  float t = uTime * 0.045;

  // Domain warping: displace the sample point by noise, twice. This is what
  // makes it marble rather than boil.
  vec2 q = vec2(fbm(p * 1.6 + vec2(0.0, t)), fbm(p * 1.6 + vec2(4.3, -t)));
  vec2 r = vec2(
    fbm(p * 1.9 + 3.0 * q + vec2(1.7, 9.2) + t * 0.6),
    fbm(p * 1.9 + 3.0 * q + vec2(8.3, 2.8) - t * 0.4)
  );
  float field = fbm(p * 2.1 + 3.4 * r);

  // fbm lands in roughly 0.25-0.65, so used raw it only ever asks for the
  // middle of the colour ramp and the whole field comes out as a flat sheet
  // barely distinguishable from the page. Stretch it across the full range
  // first; everything below is then actually visible.
  field = smoothstep(0.28, 0.62, field);

  // The pointer lifts the field near the cursor, and the scroll drifts it.
  float pointerLift = 0.16 / (0.14 + distance(p, uPointer) * 2.4);
  field = clamp(field + pointerLift * 0.3 + uScroll * 0.12, 0.0, 1.0);

  // The ridge lines — where the warped field folds back on itself. These are
  // what give it structure rather than just cloud.
  float ridge = 1.0 - abs(field - 0.5) * 2.0;
  ridge = pow(clamp(ridge, 0.0, 1.0), 3.0);

  vec3 colour = mix(uGround, uInk * 2.6, field);
  colour = mix(colour, uAccent, smoothstep(0.55, 1.0, field) * 0.5);
  colour += uAccent * ridge * 0.22;

  // Vignette, so the type above it always has a quiet corner to sit in.
  colour *= 1.0 - 0.42 * pow(length(p) * 0.8, 2.0);

  // Grain. Flat gradients band badly on an 8-bit display, and a little noise
  // is what stops that without any extra bit depth.
  float grain = (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.035;
  colour += grain;

  fragColour = vec4(colour, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Reads a theme colour out of CSS so the field always matches the palette. */
function readColour(styles: CSSStyleDeclaration, name: string, fallback: [number, number, number]) {
  const raw = styles.getPropertyValue(name).trim();
  if (!raw) return fallback;
  const probe = document.createElement('span');
  probe.style.color = raw;
  probe.style.display = 'none';
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  const match = /rgba?\(([^)]+)\)/.exec(resolved);
  if (!match?.[1]) return fallback;
  const parts = match[1].split(/[\s,/]+/).map(Number);
  if (parts.length < 3 || parts.slice(0, 3).some(Number.isNaN)) return fallback;
  return [parts[0]! / 255, parts[1]! / 255, parts[2]! / 255] as [number, number, number];
}

export default function ShaderField({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { reducedMotion, tier, ready } = useMotionState();
  const [failed, setFailed] = useState(false);

  const allowed = ready && tier !== 'low' && !failed;

  useEffect(() => {
    const el = canvas.current;
    if (!el || !allowed) return;

    const gl = el.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'low-power',
      // The field is decorative; a lost context should cost nothing to recover.
      preserveDrawingBuffer: false,
    });
    if (!gl) {
      setFailed(true);
      return;
    }

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) {
      setFailed(true);
      return;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFailed(true);
      return;
    }
    gl.useProgram(program);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uResolution = uniform('uResolution');
    const uTime = uniform('uTime');
    const uPointer = uniform('uPointer');
    const uScroll = uniform('uScroll');

    const styles = getComputedStyle(document.documentElement);
    gl.uniform3fv(uniform('uGround'), readColour(styles, '--bg', [0.06, 0.06, 0.07]));
    gl.uniform3fv(uniform('uInk'), readColour(styles, '--bg-raised', [0.13, 0.13, 0.16]));
    gl.uniform3fv(uniform('uAccent'), readColour(styles, '--accent', [0.45, 0.85, 0.65]));

    const pointer = { x: 0, y: 0 };
    let scroll = 0;

    const resize = () => {
      // **A pixel budget, not a device-pixel ratio.**
      //
      // DPR 1.5 of a full-viewport hero is 3.6 megapixels on a 1440×1119 box,
      // and this shader evaluates fbm twenty times per pixel — ninety million
      // noise samples a frame. Measured on the live hub at 4× CPU: 62 frames
      // out of 180 took longer than 50ms, and removing the canvas took that to
      // zero. A ratio scales the cost with the window, which is exactly
      // backwards: a bigger window is not a reason to do more work on a field
      // with no fine detail in it. Cap the total instead and let CSS stretch
      // the result — at this softness the upscale is invisible.
      // docs/DECISIONS.md, 2026-09-26.
      const budget = 460_000;
      const css = Math.max(1, el.clientWidth * el.clientHeight);
      const scale = Math.min(Math.min(window.devicePixelRatio || 1, 1.5), Math.sqrt(budget / css));
      const width = Math.max(2, Math.round(el.clientWidth * scale));
      const height = Math.max(2, Math.round(el.clientHeight * scale));
      if (el.width === width && el.height === height) return;
      el.width = width;
      el.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uResolution, width, height);
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(el);

    const onPointer = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const min = Math.min(box.width, box.height);
      pointer.x = (event.clientX - box.left - box.width / 2) / min;
      pointer.y = -(event.clientY - box.top - box.height / 2) / min;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const onScroll = () => {
      scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const drawAt = (seconds: number) => {
      gl.uniform1f(uTime, seconds);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.uniform1f(uScroll, scroll);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // Under reduced motion the field is painted once and never again.
    if (reducedMotion) {
      drawAt(12);
      return () => {
        observer.disconnect();
        window.removeEventListener('pointermove', onPointer);
        window.removeEventListener('scroll', onScroll);
      };
    }

    // Thirty frames a second. The field drifts slowly enough that sixty is
    // spent on nothing — the difference is not visible, and halving the draws
    // halves the cost of the most expensive thing on the hub.
    const MIN_FRAME_MS = 1000 / 30;
    let elapsed = 0;
    let since = MIN_FRAME_MS;
    const unregister = register(
      'hub:shader-field',
      (_time, delta) => {
        elapsed += delta / 1000;
        since += delta;
        if (since < MIN_FRAME_MS) return;
        since = 0;
        drawAt(elapsed);
      },
      { element: el, rootMargin: '0px' },
    );

    const onLost = (event: Event) => {
      event.preventDefault();
      setFailed(true);
    };
    el.addEventListener('webglcontextlost', onLost);

    return () => {
      unregister();
      observer.disconnect();
      el.removeEventListener('webglcontextlost', onLost);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, [allowed, reducedMotion]);

  if (!allowed) return null;

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className={className}
      // The canvas is decoration over a CSS gradient that is already correct,
      // so it fades in rather than popping once the first frame is shaded.
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  );
}
