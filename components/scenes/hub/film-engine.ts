/**
 * The hub film — one WebGL scene behind the hub's first three sections.
 * Owner: one rAF entry through the governor (gated on the cinema wrapper), and
 *   GSAP ScrollTriggers that write plain numbers into `S`. Nothing here touches
 *   React, and React touches nothing here except through `FilmOptions`.
 * Reduced motion / low tier / no WebGL: never created (HubFilm decides).
 *
 * Imported only by HubFilm, dynamically, after the hub has painted — three.js
 * and everything below are a separate chunk that the hub's HTML never waits on.
 *
 * Performance rules learned building it (docs/DECISIONS.md, 2026-10-07):
 *   - Render to a pixel budget, not the screen, and walk it down on measured
 *     frame times. A 1440p monitor on an integrated GPU is 3.7M pixels.
 *   - 60fps while anything moves, 30fps at rest.
 *   - Never toggle a light's `visible`: it recompiles every lit material.
 *   - Compile every shader before the first frame, not when it first appears.
 *   - Repeated objects are instanced; seventeen screens are one draw call.
 *   - No depth-of-field pass: screens blur through their own mip chain.
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import type { GsapKit } from '@/lib/motion/load-gsap';
import { register } from '@/lib/perf/raf-governor';

export interface FilmPage {
  slug: string;
  name: string;
  kind: string;
  technique: string;
}

export interface FilmElements {
  /** Wraps hero, film and end: the governor skips the scene when it is off screen. */
  root: HTMLElement;
  hero: HTMLElement;
  film: HTMLElement;
  end: HTMLElement;
  /** Server-rendered beat titles inside the film; faded by the scroll. */
  beats: HTMLElement[];
  /** "Now playing" — written from the reel's own clock. */
  caption: HTMLElement | null;
}

export interface FilmOptions {
  canvas: HTMLCanvasElement;
  els: FilmElements;
  pages: FilmPage[];
  tier: 'high' | 'mid';
  kit: GsapKit;
  onReady: () => void;
  onFail: () => void;
  /** The page the lower third should show: hovered first, then the one the camera is passing. -1 for none. */
  onFocus: (index: number) => void;
  onOpen: (index: number) => void;
}

export interface Film {
  destroy: () => void;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut3 = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Theme accents are oklch in app/globals.css; three needs sRGB. The 2D
 *  context does the conversion, so the film never carries its own copy of a
 *  brand colour. */
function readAccents(slugs: string[]): THREE.Color[] {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden';
  document.body.append(probe);
  const ctx = document.createElement('canvas').getContext('2d');
  const out = slugs.map((slug) => {
    probe.className = `theme-${slug}`;
    const value = getComputedStyle(probe).getPropertyValue('--accent').trim() || '#e8a03c';
    if (!ctx) return new THREE.Color(0xe8a03c);
    ctx.fillStyle = '#000';
    ctx.fillStyle = value;
    return new THREE.Color(ctx.fillStyle as string);
  });
  probe.remove();
  return out;
}

/** Decoded off the main thread before it is drawn: an undecoded image decodes
 *  synchronously inside `drawImage`, and seventeen of those are a long task. */
async function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

/** Hand the main thread back between setup steps, so building the film is many
 *  short tasks rather than one long one that an input would queue behind. */
const breathe = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

/** Geometry for compiling full-screen shaders ahead of use. A program's cache
 *  key records which attributes the geometry has, and the ones three draws
 *  with — PMREM's planes, the composer's quad — carry a position and no
 *  normals. A PlaneGeometry has normals, so it builds programs nothing uses. */
const warmGeometry = (): THREE.BufferGeometry =>
  new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));

interface Atlas {
  tex: THREE.CanvasTexture;
  inner: THREE.Vector2;
  grid: THREE.Vector2;
  put: (i: number, img: CanvasImageSource) => void;
}

function atlas(cols: number, rows: number, tw: number, th: number, gutter: number, anisotropy: number): Atlas {
  const cw = tw + 2 * gutter;
  const ch = th + 2 * gutter;
  const c = Object.assign(document.createElement('canvas'), { width: cols * cw, height: rows * ch });
  const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return {
    tex,
    grid: new THREE.Vector2(cols, rows),
    inner: new THREE.Vector2(tw / cw, th / ch),
    put(i, img) {
      if (!x) return;
      const col = i % cols;
      const row = Math.floor(i / cols);
      // Stretch into the gutter first, so a blurred (mip-biased) sample at the
      // edge of a tile reads its own colour rather than its neighbour's.
      x.drawImage(img, col * cw, row * ch, cw, ch);
      x.drawImage(img, col * cw + gutter, row * ch + gutter, tw, th);
    },
  };
}

const ATLAS_GLSL = /* glsl */ `
  vec2 auv(float idx, vec2 uv, vec2 grid, vec2 inner) {
    float col = mod(idx, grid.x), row = floor(idx / grid.x + .001);
    vec2 cell = 1. / grid, pad = cell * (1. - inner) * .5;
    return vec2(col * cell.x + pad.x + uv.x * cell.x * inner.x, 1. - (row + 1.) * cell.y + pad.y + uv.y * cell.y * inner.y);
  }`;

const OUT = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`;

const PLAIN_VS = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

export async function createFilm(o: FilmOptions): Promise<Film> {
  const { canvas, els, pages, tier, kit } = o;
  const { gsap, ScrollTrigger } = kit;
  const N = pages.length;
  const high = tier === 'high';
  const disposables: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  /* ── Renderer and pixel budget ── */
  const Q = { budget: high ? 2.3e6 : 0.95e6, scale: 1, frame: 0, reflectEvery: high ? 1 : 2, rscale: high ? 0.42 : 0.3, px: [0, 0] as [number, number] };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const maxTex = renderer.capabilities.maxTextureSize;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  RectAreaLightUniformsLib.init();

  const scene = new THREE.Scene();
  const BG = new THREE.Color(0x05060a);
  scene.background = BG;
  scene.fog = new THREE.FogExp2(BG, 0.03);
  const pmrem = new THREE.PMREMGenerator(renderer);
  // The prefilter's two shaders (GGX convolution, Gaussian blur) otherwise link
  // synchronously inside fromScene: ~0.9 s that landed on the first click.
  // PMREMGenerator builds them in its private `_allocateTargets`, which
  // fromScene reuses when the size matches, so allocate first and let
  // compileAsync link them in parallel. three is pinned (0.186); if the
  // internals ever move this does nothing and fromScene compiles as before.
  // docs/DECISIONS.md, 2026-11-04.
  try {
    const warm = pmrem as unknown as {
      _setSize(size: number): void;
      _allocateTargets(): THREE.WebGLRenderTarget;
      _blurMaterial: THREE.Material | null;
      _ggxMaterial: THREE.Material | null;
    };
    warm._setSize(256);
    const rt = warm._allocateTargets();
    const mats = [warm._blurMaterial, warm._ggxMaterial].filter((m): m is THREE.Material => m !== null);
    const flat = new THREE.Scene();
    const quad = warmGeometry();
    mats.forEach((m) => flat.add(new THREE.Mesh(quad, m)));
    // fromScene draws into a render target, and the target is part of a
    // program's cache key (output colour space, tone mapping) — compile
    // against one too or this builds programs nothing will ever use.
    renderer.setRenderTarget(rt);
    try {
      await renderer.compileAsync(flat, new THREE.OrthographicCamera());
    } finally {
      renderer.setRenderTarget(null);
      rt.dispose();
      quad.dispose();
    }
  } catch {
    /* fromScene compiles them itself */
  }
  scene.environment = keep(pmrem.fromScene(new RoomEnvironment(), 0.04)).texture;
  scene.environmentIntensity = 0.35;
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 140);

  const narrow = () => innerWidth / innerHeight < 1;
  const accents = readAccents(pages.map((p) => p.slug));

  /* ── Hall layout: five brand exhibits with room around them, then the templates ── */
  const ZS = pages.map((_, i) => (i < 5 ? -2 - i * 3.6 : -2 - 5 * 3.6 - (i - 5) * 2.1));
  const last = ZS[N - 1] ?? -40;
  const FLY_END = last + 2.6;
  const END_Z = last - 7;

  /* ── Assets: the reel, every screenshot in one atlas, the real Aether frames in another ── */
  const video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto' });
  video.setAttribute('muted', '');
  // H.264 first: hardware-decoded almost everywhere, where VP9 often is not.
  video.src = video.canPlayType('video/mp4; codecs="avc1.42E01E"') ? '/video/hub-reel.mp4' : '/video/hub-reel.webm';
  const vtex = keep(new THREE.VideoTexture(video));
  vtex.colorSpace = THREE.SRGBColorSpace;
  vtex.generateMipmaps = false;

  const tile = high && maxTex >= 4800 ? [896, 504] : [448, 252];
  const SHOTS = atlas(5, 4, tile[0]!, tile[1]!, 8, aniso);
  keep(SHOTS.tex);
  const FRAMES = high ? 45 : 30;
  const AETHER = atlas(high ? 9 : 6, 5, 320, 180, 0, 1);
  keep(AETHER.tex);
  const step = Math.round(90 / FRAMES);

  const videoReady = new Promise<void>((resolve) => {
    video.addEventListener('loadeddata', () => resolve(), { once: true });
    setTimeout(resolve, 8000);
  });
  video.load();
  await Promise.all([
    ...pages.map((p, i) => loadImage(`/img/hub/${p.slug}.webp`).then(async (img) => { await breathe(); SHOTS.put(i, img); }, () => {})),
    ...Array.from({ length: FRAMES }, (_, k) =>
      loadImage(`/sequences/aether/mobile/frame-${String(k * step + 1).padStart(4, '0')}.webp`).then(async (img) => { await breathe(); AETHER.put(k, img); }, () => {}),
    ),
    videoReady,
  ]);
  await breathe();
  SHOTS.tex.needsUpdate = true;
  AETHER.tex.needsUpdate = true;

  /* ── Seventeen screens and their frames: two draw calls ── */
  const scrGeo = keep(new THREE.PlaneGeometry(1, 1));
  const aMix = new Float32Array(N);
  const aGlow = new Float32Array(N);
  const aBlur = new Float32Array(N);
  scrGeo.setAttribute('aIdx', new THREE.InstancedBufferAttribute(new Float32Array(pages.map((_, i) => i)), 1));
  const dyn = (arr: Float32Array) => new THREE.InstancedBufferAttribute(arr, 1).setUsage(THREE.DynamicDrawUsage);
  scrGeo.setAttribute('aMix', dyn(aMix));
  scrGeo.setAttribute('aGlow', dyn(aGlow));
  scrGeo.setAttribute('aBlur', dyn(aBlur));
  const scrMat = keep(
    new THREE.ShaderMaterial({
      uniforms: {
        uVideo: { value: vtex },
        uAtlas: { value: SHOTS.tex },
        uGrid: { value: SHOTS.grid },
        uInner: { value: SHOTS.inner },
        uCount: { value: N },
        uFogD: { value: 0.03 },
        uFog: { value: BG },
        uSheen: { value: 0 },
      },
      vertexShader: /* glsl */ `attribute float aIdx, aMix, aGlow, aBlur; varying vec2 vUv; varying float vIdx, vMix, vGlow, vBlur, vDepth;
        void main(){ vUv = uv; vIdx = aIdx; vMix = aMix; vGlow = aGlow; vBlur = aBlur;
          vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `uniform sampler2D uVideo, uAtlas; uniform vec2 uGrid, uInner; uniform float uCount, uFogD, uSheen; uniform vec3 uFog;
        varying vec2 vUv; varying float vIdx, vMix, vGlow, vBlur, vDepth;
        ${ATLAS_GLSL}
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec3 b = texture2D(uAtlas, auv(vIdx, vUv, uGrid, uInner), vBlur).rgb; vec3 col = b;
          if (vMix < .999) {
            vec3 a = texture2D(uVideo, vec2((vIdx + vUv.x) / uCount, vUv.y)).rgb;
            float edge = vUv.y * .55 + h(floor(vUv * vec2(26., 15.))) * .45, front = vMix * 1.15;
            float k = 1. - smoothstep(front - .12, front, edge);
            float seam = smoothstep(.07, 0., abs(edge - front + .06)) * step(.001, vMix);
            col = mix(a, b, k) + seam * vec3(.55, .75, 1.) * 2.;
          }
          col *= vGlow; col += smoothstep(.22, 0., abs(vUv.x * .7 - vUv.y * .3 - uSheen)) * .04 * vGlow;
          vec2 d = min(vUv, 1. - vUv); col *= smoothstep(0., .008, d.y) * smoothstep(0., .015, d.x);
          col = mix(col, uFog, 1. - exp(-uFogD * uFogD * vDepth * vDepth));
          gl_FragColor = vec4(col, 1.);
          ${OUT}
        }`,
    }),
  );
  const screens = new THREE.InstancedMesh(scrGeo, scrMat, N);
  screens.frustumCulled = false;
  const frameGeo = keep(new THREE.BoxGeometry(1.025, 1.04, 0.05).translate(0, 0, -0.03));
  const frameMat = keep(new THREE.MeshStandardMaterial({ color: 0x0b0d12, metalness: 0.9, roughness: 0.28 }));
  const frames3d = new THREE.InstancedMesh(frameGeo, frameMat, N);
  frames3d.frustumCulled = false;
  scene.add(screens, frames3d);

  /* ── End of the hall: this device's frame times, and the four CI numbers as columns ── */
  const ec = Object.assign(document.createElement('canvas'), { width: 960, height: 540 });
  const ex = ec.getContext('2d');
  const etex = keep(new THREE.CanvasTexture(ec));
  etex.colorSpace = THREE.SRGBColorSpace;
  etex.generateMipmaps = false;
  etex.minFilter = THREE.LinearFilter;
  const endScreen = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), keep(new THREE.MeshBasicMaterial({ map: etex })));
  const endFrame = new THREE.Mesh(frameGeo, frameMat);
  scene.add(endScreen, endFrame);
  const CI = [2.47 / 2.5, 106 / 200, 0, 189 / 220];
  const bars = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.11, 1, 0.11).translate(0, 0.5, 0)), keep(new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.2 })), 4);
  const caps = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.2, 0.01, 0.2)), keep(new THREE.MeshBasicMaterial()), 4);
  for (let k = 0; k < 4; k++) {
    bars.setColorAt(k, new THREE.Color(0x5ee58c));
    caps.setColorAt(k, new THREE.Color(1.3, 0.6, 0.18));
  }
  scene.add(bars, caps);

  /* ── Floor: a mirror at a fraction of the frame, blurred and faded with distance ── */
  const floorShader = {
    name: 'WetFloor',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
    vertexShader: /* glsl */ `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
      void main(){ vUv = textureMatrix * vec4(position, 1.); vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vUv; varying vec3 vW;
      void main(){ vec2 uv = vUv.xy / vUv.w; float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); vec3 acc = vec3(0.);
        for (int i = 0; i < 10; i++) { float fi = float(i), a = fi * 2.39996 + n * 6.2831, r = .005 * sqrt(fi + .5); acc += texture2D(tDiffuse, uv + vec2(cos(a) * r * .45, sin(a) * r * 2.2)).rgb; }
        gl_FragColor = vec4(acc * .1 * color * smoothstep(42., 4., length(vW.xz - cameraPosition.xz)), 1.);
        ${OUT}
      }`,
  };
  const floorGeo = keep(new THREE.PlaneGeometry(120, 120));
  const floorLow = new THREE.Mesh(floorGeo, keep(new THREE.MeshStandardMaterial({ color: 0x07080b, roughness: 0.35, metalness: 0.3 })));
  const floor = new Reflector(floorGeo, { shader: floorShader, color: new THREE.Color(0.5, 0.52, 0.58), textureWidth: 256, textureHeight: 256, multisample: 0 });
  keep({ dispose: () => floor.dispose() });
  for (const f of [floor, floorLow]) {
    f.rotation.x = -Math.PI / 2;
    f.position.set(0, -1.92, -24);
    scene.add(f);
  }
  floorLow.visible = false;

  /* ── Light ── */
  const key = new THREE.RectAreaLight(0xdfe8ff, 0, 11, 0.35);
  key.position.set(0, 3.8, 3.2);
  key.lookAt(0, 0, 0);
  const follow = new THREE.PointLight(0xfff2e6, 0, 8, 1.6);
  const barMat = keep(new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
  const bar = new THREE.Mesh(keep(new THREE.BoxGeometry(3.4, 0.035, 0.035)), barMat);
  bar.position.set(0, 3.8, 3.2);
  scene.add(key, follow, bar);
  const beamMat = keep(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uOp: { value: 0 }, uTime: { value: 0 } },
      vertexShader: /* glsl */ `varying float vY; varying vec3 vN, vV; void main(){ vY = uv.y; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `uniform float uOp, uTime; varying float vY; varying vec3 vN, vV;
        void main(){ float rim = pow(abs(dot(vN, vV)), 3.), g = pow(vY, 1.8), f = .8 + .2 * sin(uTime * 1.3 + vY * 7.); gl_FragColor = vec4(vec3(.55, .7, 1.) * rim * g * f * uOp * .16, 1.); }`,
    }),
  );
  const beams = new THREE.Mesh(
    keep(mergeGeometries([-3.4, 0, 3.4].map((x, k) => new THREE.ConeGeometry(2.3, 8.4, 48, 1, true).rotateZ(-x * 0.05).translate(x, 2.3, -0.9 - (k % 2) * 0.4)))),
    beamMat,
  );
  scene.add(beams);

  const DN = high ? 900 : 450;
  const dpos = new Float32Array(DN * 3);
  const dseed = new Float32Array(DN);
  for (let i = 0; i < DN; i++) {
    dpos.set([(Math.random() - 0.5) * 22, Math.random() * 7.8, END_Z + Math.random() * (14 - END_Z)], i * 3);
    dseed[i] = Math.random();
  }
  const dgeo = keep(new THREE.BufferGeometry());
  dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  dgeo.setAttribute('aSeed', new THREE.BufferAttribute(dseed, 1));
  const dustMat = keep(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uOp: { value: 0 }, uSize: { value: 50 } },
      vertexShader: /* glsl */ `uniform float uTime, uSize; attribute float aSeed; varying float vA;
        void main(){ vec3 p = position; p.y = -1.85 + mod(p.y + uTime * (.04 + aSeed * .08), 7.8); p.x += sin(uTime * .25 + aSeed * 40.) * .35;
          vec4 mv = modelViewMatrix * vec4(p, 1.); gl_PointSize = uSize * (.35 + aSeed) / -mv.z; vA = (.25 + .75 * fract(aSeed * 13.)) * smoothstep(34., 5., -mv.z); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `uniform float uOp; varying float vA; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .94, .86) * smoothstep(.5, 0., d) * vA * uOp * .55, 1.); }`,
    }),
  );
  const dust = new THREE.Points(dgeo, dustMat);
  dust.frustumCulled = false;
  scene.add(dust);

  const TUBES = Math.ceil(-END_Z / 2.1);
  const tubes = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(3.6, 0.03, 0.1)), keep(new THREE.MeshBasicMaterial()), TUBES);
  tubes.frustumCulled = false;
  {
    const m = new THREE.Matrix4();
    for (let i = 0; i < TUBES; i++) {
      tubes.setMatrixAt(i, m.makeTranslation(0, 3.3, -1.2 - i * 2.1));
      tubes.setColorAt(i, new THREE.Color(0, 0, 0));
    }
  }
  scene.add(tubes);

  /* ── The five exhibits: each brand's discipline, standing in front of its screen ── */
  const hall = new THREE.Group();
  scene.add(hall);
  const plinths = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.9, 1, 0.9)), keep(new THREE.MeshStandardMaterial({ color: 0x0d0f14, roughness: 0.45, metalness: 0.4 })), 5);
  const rimGeo = keep(
    mergeGeometries(
      ([[0, 0.455, 0.93, 0.02], [0, -0.455, 0.93, 0.02], [0.455, 0, 0.02, 0.93], [-0.455, 0, 0.02, 0.93]] as const).map(([x, z, w, d]) =>
        new THREE.BoxGeometry(w, 0.014, d).translate(x, 0, z),
      ),
    ),
  );
  const rims = new THREE.InstancedMesh(rimGeo, keep(new THREE.MeshBasicMaterial()), 5);
  // Invisible, but raycastable: the click target for each exhibit.
  const hits = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(1.1, 2.2, 1.1)), keep(new THREE.MeshBasicMaterial({ visible: false })), 5);
  {
    const m = new THREE.Matrix4();
    for (let k = 0; k < 5; k++) {
      const z = ZS[k] ?? 0;
      plinths.setMatrixAt(k, m.makeTranslation(0, -1.42, z));
      rims.setMatrixAt(k, m.makeTranslation(0, -0.915, z));
      hits.setMatrixAt(k, m.makeTranslation(0, -0.82, z));
      rims.setColorAt(k, (accents[k] ?? new THREE.Color(1, 1, 1)).clone().multiplyScalar(1.6));
    }
  }
  hall.add(plinths, rims, hits);
  const exhibit = <T extends THREE.Object3D>(k: number, obj: T): T => {
    obj.position.set(0, -0.92, ZS[k] ?? 0);
    hall.add(obj);
    return obj;
  };

  // Aether — the real shoe turn, played as a hologram the scroll scrubs.
  const holoMat = keep(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uAtlas: { value: AETHER.tex }, uGrid: { value: AETHER.grid }, uInner: { value: AETHER.inner }, uFrame: { value: 0 }, uTime: { value: 0 } },
      vertexShader: PLAIN_VS,
      fragmentShader: /* glsl */ `uniform sampler2D uAtlas; uniform vec2 uGrid, uInner; uniform float uFrame, uTime; varying vec2 vUv; ${ATLAS_GLSL}
        void main(){ vec3 t = texture2D(uAtlas, auv(uFrame, vUv, uGrid, uInner)).rgb; float l = dot(t, vec3(.3, .59, .11));
          vec3 col = mix(t, vec3(.3, 1., .6) * l, .3) * 1.05; col *= .84 + .16 * sin(vUv.y * 420. - uTime * 6.);
          vec2 d = min(vUv, 1. - vUv); float e = smoothstep(0., .05, min(d.x, d.y)); float rim = 1. - smoothstep(0., .012, min(d.x, d.y));
          gl_FragColor = vec4(col * e + vec3(.3, 1., .6) * rim * 1.2, (.92 * e + rim));
          ${OUT}
        }`,
    }),
  );
  const holo = exhibit(0, new THREE.Group());
  const holoPanel = new THREE.Mesh(keep(new THREE.PlaneGeometry(1.06, 0.6)), holoMat);
  holoPanel.position.y = 0.45;
  const emitter = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.2, 0.24, 0.04, 40)), keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(0.08, 0.55, 0.3) })));
  emitter.position.y = 0.03;
  holo.add(holoPanel, emitter);

  // Verso — a ring of kinetic type, set in the hub's own display face.
  const PHRASE = 'LETTERS WITH A TEMPER · ';
  const chars = [...new Set(PHRASE)];
  const CELL = 128;
  const glyphC = Object.assign(document.createElement('canvas'), { width: CELL * chars.length, height: CELL });
  const gx = glyphC.getContext('2d');
  const glyphTex = keep(new THREE.CanvasTexture(glyphC));
  const ringGeo = keep(new THREE.PlaneGeometry(1, 1));
  {
    const face = getComputedStyle(els.hero.querySelector('h1') ?? document.body).fontFamily;
    await document.fonts?.ready;
    const adv: number[] = [];
    if (gx) {
      gx.fillStyle = '#fff';
      gx.textAlign = 'center';
      gx.font = `400 92px ${face}`;
      chars.forEach((c, i) => gx.fillText(c, i * CELL + CELL / 2, CELL * 0.78));
      for (const c of PHRASE) adv.push(Math.max(0.35, gx.measureText(c).width / 70));
    }
    const total = adv.reduce((a, b) => a + b, 0) || 1;
    let acc = 0;
    const ang: number[] = [];
    const cell: number[] = [];
    [...PHRASE].forEach((c, i) => {
      const w = adv[i] ?? 1;
      ang.push(((acc + w / 2) / total) * Math.PI * 2);
      acc += w;
      cell.push(chars.indexOf(c));
    });
    ringGeo.setAttribute('aAng', new THREE.InstancedBufferAttribute(new Float32Array(ang), 1));
    ringGeo.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(cell), 1));
    glyphTex.needsUpdate = true;
  }
  const ringMat = keep(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uTex: { value: glyphTex }, uCount: { value: chars.length }, uTime: { value: 0 }, uR: { value: 0.56 } },
      vertexShader: /* glsl */ `attribute float aAng, aCell; uniform float uTime, uR; varying vec2 vUv; varying float vCell, vFace;
        void main(){ vUv = uv; vCell = aCell; float a = aAng + uTime * .3, wave = sin(uTime * 2.4 + aAng * 3.);
          vec3 p = position * vec3(.19, .24, 1.); p.y *= 1. + .45 * max(wave, 0.); p.y += wave * .05;
          vec3 dir = vec3(sin(a), 0., cos(a)), right = vec3(cos(a), 0., -sin(a));
          vec3 wp = dir * uR + right * p.x + vec3(0., p.y + .46, 0.);
          vFace = (viewMatrix * modelMatrix * vec4(dir, 0.)).z; gl_Position = projectionMatrix * modelViewMatrix * vec4(wp, 1.); }`,
      fragmentShader: /* glsl */ `uniform sampler2D uTex; uniform float uCount; varying vec2 vUv; varying float vCell, vFace;
        void main(){ float a = texture2D(uTex, vec2((vCell + vUv.x) / uCount, vUv.y)).a; if (a < .02) discard;
          gl_FragColor = vec4(mix(vec3(.55, .12, .08), vec3(2.2, 1.95, 1.7), smoothstep(-.2, .4, vFace)), a);
          ${OUT}
        }`,
    }),
  );
  const ring = exhibit(1, new THREE.InstancedMesh(ringGeo, ringMat, PHRASE.length));
  ring.frustumCulled = false;

  // Tidepool — a ceramic cup of the roaster's coffee, crema turning, steam rising.
  const V2 = (x: number, y: number) => new THREE.Vector2(x, y);
  const cup = exhibit(2, new THREE.Group());
  const cupGeo = keep(
    mergeGeometries([
      new THREE.LatheGeometry([V2(0, 0), V2(0.16, 0), V2(0.2, 0.02), V2(0.215, 0.08), V2(0.222, 0.2), V2(0.226, 0.262), V2(0.214, 0.268), V2(0.2, 0.25), V2(0.195, 0.2), V2(0.19, 0.08), V2(0.17, 0.036), V2(0, 0.036)], 48).translate(0, 0.03, 0),
      new THREE.TorusGeometry(0.07, 0.016, 10, 24, Math.PI).rotateZ(-Math.PI / 2).translate(0.218, 0.18, 0),
      new THREE.LatheGeometry([V2(0, 0), V2(0.36, 0), V2(0.385, 0.022), V2(0.37, 0.032), V2(0.13, 0.014), V2(0, 0.014)], 48),
    ]),
  );
  cup.add(new THREE.Mesh(cupGeo, keep(new THREE.MeshPhysicalMaterial({ color: 0xece6dc, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 }))));
  const coffeeMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: PLAIN_VS,
      fragmentShader: /* glsl */ `uniform float uTime; varying vec2 vUv;
        void main(){ vec2 c = vUv - .5; float r = length(c) * 2., a = atan(c.y, c.x); float sw = sin(a * 3. + r * 11. - uTime * .7) * .5 + .5;
          vec3 col = mix(vec3(.05, .025, .012), vec3(.45, .27, .13), smoothstep(.5, .98, r) * .8 + sw * .2 * (1. - r));
          col += smoothstep(.05, 0., abs(r - .6 - .05 * sin(uTime * .6))) * .35; gl_FragColor = vec4(col, 1.);
          ${OUT}
        }`,
    }),
  );
  const coffee = new THREE.Mesh(keep(new THREE.CircleGeometry(0.193, 48).rotateX(-Math.PI / 2)), coffeeMat);
  coffee.position.y = 0.255;
  cup.add(coffee);
  const SN = 60;
  const spos = new Float32Array(SN * 3);
  const sseed = new Float32Array(SN);
  for (let i = 0; i < SN; i++) {
    sseed[i] = Math.random();
    spos.set([(Math.random() - 0.5) * 0.2, 0, (Math.random() - 0.5) * 0.2], i * 3);
  }
  const sgeo = keep(new THREE.BufferGeometry());
  sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3));
  sgeo.setAttribute('aSeed', new THREE.BufferAttribute(sseed, 1));
  const steamMat = keep(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 } },
      vertexShader: /* glsl */ `uniform float uTime; attribute float aSeed; varying float vA;
        void main(){ float t = fract(uTime * .18 + aSeed); vec3 p = position; p.y = .28 + t * .75; p.x += sin(t * 6. + aSeed * 20.) * .08 * t; p.z += cos(t * 5. + aSeed * 9.) * .06 * t;
          vec4 mv = modelViewMatrix * vec4(p, 1.); gl_PointSize = (40. + 140. * t) / -mv.z; vA = smoothstep(0., .2, t) * (1. - t); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `varying float vA; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.85) * smoothstep(.5, .0, d) * vA * .12, 1.); }`,
    }),
  );
  const steam = new THREE.Points(sgeo, steamMat);
  steam.frustumCulled = false;
  cup.add(steam);

  // Halcyon — the pipeline as a knot of light, commits travelling through it.
  const knot = new THREE.CatmullRomCurve3(
    Array.from({ length: 96 }, (_, k) => {
      const t = (k / 96) * Math.PI * 2;
      return new THREE.Vector3((Math.sin(t) + 2 * Math.sin(2 * t)) * 0.11, 0.42 + Math.sin(3 * t) * 0.1, (Math.cos(t) - 2 * Math.cos(2 * t)) * 0.11);
    }),
    true,
  );
  const pipeMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: PLAIN_VS,
      fragmentShader: /* glsl */ `uniform float uTime; varying vec2 vUv;
        void main(){ float p = fract(vUv.x * 4. - uTime * .28); float pulse = smoothstep(0., .015, p) * smoothstep(.09, .015, p);
          gl_FragColor = vec4(vec3(.04, .2, .26) + vec3(.4, 1.3, 1.6) * pulse * 3., 1.);
          ${OUT}
        }`,
    }),
  );
  const pipe = exhibit(3, new THREE.Group());
  pipe.add(new THREE.Mesh(keep(new THREE.TubeGeometry(knot, 240, 0.02, 8, true)), pipeMat));
  const nodes = new THREE.InstancedMesh(keep(new THREE.SphereGeometry(0.042, 16, 12)), keep(new THREE.MeshBasicMaterial()), 4);
  {
    const m = new THREE.Matrix4();
    [0, 0.25, 0.5, 0.75].forEach((t, k) => {
      const p = knot.getPointAt(t);
      nodes.setMatrixAt(k, m.makeTranslation(p.x, p.y, p.z));
      nodes.setColorAt(k, new THREE.Color(0.5, 1.8, 2.2));
    });
  }
  pipe.add(nodes);

  // Monolith — the titanium desk clock, telling the reader's actual time.
  const clock = exhibit(4, new THREE.Group());
  const block = new THREE.Mesh(keep(new RoundedBoxGeometry(0.62, 0.62, 0.3, 4, 0.06)), keep(new THREE.MeshPhysicalMaterial({ color: 0xa9adb5, metalness: 1, roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.2 })));
  block.position.y = 0.31;
  const dial = new THREE.Mesh(
    keep(new THREE.CircleGeometry(0.235, 64)),
    keep(
      new THREE.ShaderMaterial({
        vertexShader: PLAIN_VS,
        fragmentShader: /* glsl */ `varying vec2 vUv; void main(){ vec2 c = vUv - .5; float r = length(c) * 2., a = atan(c.x, c.y) / 6.28318 + .5;
          float minor = smoothstep(.06, 0., abs(fract(a * 60. + .5) - .5)) * step(.9, r) * step(r, .98);
          float major = smoothstep(.12, 0., abs(fract(a * 12. + .5) - .5)) * step(.8, r) * step(r, .98);
          gl_FragColor = vec4(vec3(.03, .032, .036) + vec3(.75) * max(minor * .5, major), 1.);
          ${OUT}
        }`,
      }),
    ),
  );
  dial.position.set(0, 0.31, 0.151);
  clock.add(block, dial);
  const hand = (len: number, w: number, color: THREE.Color) => {
    const m = new THREE.Mesh(keep(new THREE.BoxGeometry(w, len, 0.006).translate(0, len / 2 - 0.02, 0)), keep(new THREE.MeshBasicMaterial({ color })));
    m.position.set(0, 0.31, 0.157);
    clock.add(m);
    return m;
  };
  const hHour = hand(0.12, 0.016, new THREE.Color(1.6, 1.6, 1.6));
  const hMin = hand(0.19, 0.011, new THREE.Color(1.8, 1.8, 1.8));
  const hSec = hand(0.21, 0.005, new THREE.Color(3, 1.3, 0.3));
  const exhibits = [holo, ring, cup, pipe, clock];

  // The mirror skips the particles and light cones: they cost the most and read least in a reflection.
  const fxHidden: THREE.Object3D[] = [dust, beams, steam];
  const mirrorBefore = floor.onBeforeRender.bind(floor);
  floor.onBeforeRender = (r, s, c, g, m, gr) => {
    if (Q.frame % Q.reflectEvery) return;
    fxHidden.forEach((x) => (x.visible = false));
    mirrorBefore(r, s, c, g, m, gr);
    fxHidden.forEach((x) => (x.visible = true));
  };

  /* ── Post: bloom → grade (sharpen, streak, CA, grain, vignette) → ACES out ── */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.38, 0.65, 0.95);
  composer.addPass(bloom);
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uStreak: { value: 0 }, uFade: { value: 0 }, uSharp: { value: 0.2 }, uRes: { value: new THREE.Vector2(1, 1) } },
    vertexShader: PLAIN_VS,
    fragmentShader: /* glsl */ `uniform sampler2D tDiffuse; uniform float uTime, uStreak, uFade, uSharp; uniform vec2 uRes; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec2 c = vUv - .5; float d = dot(c, c); vec2 o = c * d * .01, px = 1. / uRes;
        vec3 mid = texture2D(tDiffuse, vUv).rgb;
        vec3 col = vec3(texture2D(tDiffuse, vUv + o).r, mid.g, texture2D(tDiffuse, vUv - o).b);
        // Contrast-adaptive sharpen: the frame is rendered under the screen's size and scaled up.
        vec3 n = texture2D(tDiffuse, vUv + vec2(0., px.y)).rgb, s = texture2D(tDiffuse, vUv - vec2(0., px.y)).rgb;
        vec3 e = texture2D(tDiffuse, vUv + vec2(px.x, 0.)).rgb, w = texture2D(tDiffuse, vUv - vec2(px.x, 0.)).rgb;
        vec3 mn = min(mid, min(min(n, s), min(e, w))), mx = max(mid, max(max(n, s), max(e, w)));
        float amp = clamp(min(min(mn.g, 2. - mx.g), 1.) / max(mx.g, 1e-4), 0., 1.);
        col += (col * 4. - n - s - e - w) * uSharp * sqrt(amp) * .25;
        if (uStreak > .01) { vec3 st = vec3(0.); for (int i = 1; i <= 8; i++) { float f = float(i) * .02, wt = 1. - float(i) / 9.;
          st += (max(texture2D(tDiffuse, vUv + vec2(f, 0.)).rgb - .9, 0.) + max(texture2D(tDiffuse, vUv - vec2(f, 0.)).rgb - .9, 0.)) * wt; }
          col += st * vec3(.32, .55, 1.) * uStreak * .6; }
        col = pow(max(col, 0.), vec3(1.02, 1., .97)) * vec3(1.02, 1., 1.03) * (1. - d * 1.3);
        col += (h(vUv * uRes + fract(uTime * 7.3) * 91.) - .5) * .022;
        gl_FragColor = vec4(col * uFade, 1.);
      }`,
  });
  composer.addPass(grade);
  composer.addPass(new OutputPass());

  const pixelRatio = () => Math.min(devicePixelRatio || 1, 2, Math.sqrt(Q.budget / (innerWidth * innerHeight))) * Q.scale;
  function applySize() {
    const p = pixelRatio();
    renderer.setPixelRatio(p);
    renderer.setSize(innerWidth, innerHeight, false);
    composer.setPixelRatio(p);
    composer.setSize(innerWidth, innerHeight);
    floor.getRenderTarget().setSize(Math.max(64, Math.round(innerWidth * p * Q.rscale)), Math.max(64, Math.round(innerHeight * p * Q.rscale)));
    Q.px = [Math.round(innerWidth * p), Math.round(innerHeight * p)];
    grade.uniforms.uRes!.value.set(Q.px[0], Q.px[1]);
    // Sharpen only what was upscaled.
    grade.uniforms.uSharp!.value = clamp(1 - p / Math.min(devicePixelRatio || 1, 2)) * 0.9 + 0.15;
    dustMat.uniforms.uSize!.value = 50 * p;
  }

  /* ── Choreography state: GSAP writes it, the frame reads it ── */
  const S = { intro: 0, fade: 0, glow: 0, streak: 0, beams: 0, dust: 0, bar: -10, push: 0, split: 0, arc: 0, fly: 0, end: 0 };
  let MW = 6.4, MH = 3.6, CX = 2.35, PW = 2.5, PH = 1.4;
  function dims() {
    const n = narrow();
    MW = n ? 3.4 : 6.4;
    MH = (MW * 9) / 16;
    CX = n ? 1.05 : 2.35;
    PW = n ? 1.75 : 2.5;
    PH = (PW * 9) / 16;
    camera.fov = n ? 56 : 38;
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    const es = n ? 1.15 : 1.25;
    const ex0 = n ? 0 : 0.95;
    const ey = n ? 0.75 : 0.55;
    endScreen.scale.set(PW * es, PH * es, 1);
    endScreen.position.set(ex0, ey, END_Z);
    endFrame.scale.copy(endScreen.scale);
    endFrame.position.copy(endScreen.position);
    exhibits.forEach((x) => x.scale.setScalar(n ? 0.95 : 1.15));
  }

  const ptr = { x: 0, y: 0, sx: 0, sy: 0, ndc: new THREE.Vector2(), pick: false, over: false };
  const cam = new THREE.Vector3(0, 0.2, 9);
  const look = new THREE.Vector3();
  const camT = new THREE.Vector3();
  const lookT = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const dummy = new THREE.Object3D();
  const panelPos = pages.map(() => new THREE.Vector3());
  let featured = -1;
  let hovered = -1;
  let shown = -2;
  let T = 0;
  let lean = 0;
  let nowPlaying = 0;
  const frames: number[] = [];

  function layout() {
    const sw = MW / N;
    const s = inOut3(S.split);
    const corr = S.fly > 0 && S.end < 0.5;
    const focusD = featured >= 0 ? camera.position.distanceTo(panelPos[featured]!) : 6;
    for (let i = 0; i < N; i++) {
      const c = i - (N - 1) / 2;
      const side = i % 2 ? 1 : -1;
      const a = inOut3(clamp(S.arc * 1.42 - i * 0.025));
      const swoop = Math.sin(a * Math.PI);
      const lift = hovered === i ? 1.05 : 1;
      dummy.position.set(
        lerp(lerp(c * sw, c * sw * 2.05, s), side * CX, a),
        lerp(Math.sin(i * 1.3) * 0.3 * s, 0.1 + Math.sin(i * 1.7) * 0.1, a) + swoop * 1.2,
        lerp((-Math.abs(c) * 0.2 + Math.sin(i * 2.1) * 0.35) * s, ZS[i]!, a),
      );
      dummy.rotation.set(-swoop * 0.35, lerp(c * -0.05 * s, -side * 0.58, a), lerp(Math.sin(i) * 0.05 * s, 0, a) + swoop * 0.55 * side);
      dummy.scale.set(lerp(sw - 0.004, PW, a) * lift, lerp(MH, PH, a) * lift, 1);
      dummy.updateMatrix();
      screens.setMatrixAt(i, dummy.matrix);
      frames3d.setMatrixAt(i, dummy.matrix);
      panelPos[i]!.copy(dummy.position);
      aMix[i] = clamp(S.split * 1.6 - (i / (N - 1)) * 0.6);
      const want = (hovered === i ? 1.12 : featured === i ? 1.04 : corr ? 0.58 : lerp(0.74, 0.92, clamp(S.split * 3))) * S.glow;
      aGlow[i] = lerp(aGlow[i]!, want, 0.1);
      aBlur[i] = S.arc > 0.5 && hovered !== i ? clamp(Math.abs(camera.position.distanceTo(panelPos[i]!) - focusD) * 0.28, 0, 1.6) : 0;
    }
    screens.instanceMatrix.needsUpdate = true;
    frames3d.instanceMatrix.needsUpdate = true;
    for (const name of ['aMix', 'aGlow', 'aBlur']) (scrGeo.getAttribute(name) as THREE.InstancedBufferAttribute).needsUpdate = true;
    scrMat.uniforms.uSheen!.value = cam.x * 0.08 + 0.3;
  }

  function pose(dt: number) {
    const n = narrow();
    let z = lerp(n ? 8.6 : 13.2, n ? 7.4 : 11.6, S.push);
    z = lerp(z, n ? 11 : 12.5, inOut3(S.split));
    z = lerp(z, 6.5, inOut3(S.arc));
    z = lerp(z, FLY_END, S.fly);
    z = lerp(z, END_Z + (n ? 6.6 : 5.8), S.end);
    if (S.fly > 0.003 && S.fly < 0.997 && S.end < 0.5) {
      let best = 0;
      let bd = Infinity;
      for (let i = 0; i < N; i++) {
        const d = Math.abs(z - 2 - ZS[i]!);
        if (d < bd) {
          bd = d;
          best = i;
        }
      }
      featured = best;
    } else featured = -1;
    lean = lerp(lean, featured >= 0 ? (featured % 2 ? 1 : -1) * (n ? 0.2 : 0.36) : 0, 1 - Math.exp(-dt * 2.2));
    const sway = Math.sin(S.fly * Math.PI * 3) * 0.25 * Math.sin(S.fly * Math.PI);
    const hall01 = clamp(S.arc * 2 - 1) * (1 - S.end);
    ptr.sx = lerp(ptr.sx, ptr.x, 1 - Math.exp(-dt * 3));
    ptr.sy = lerp(ptr.sy, ptr.y, 1 - Math.exp(-dt * 3));
    camT.set(lean + sway + ptr.sx * 0.2, 0.2 + 0.45 * S.split * (1 - S.arc) + 0.35 * hall01 - ptr.sy * 0.1, z);
    const io = 1 - S.intro;
    camT.x += io * 0.35;
    camT.y -= io * 0.4;
    camT.z -= io * (n ? 5.2 : 6.6);
    const hf = 1 - inOut3(clamp(S.split * 1.4));
    lookT.set(lean * 0.35 - (n ? 0 : MW * 0.5) * hf, lerp(0, -0.3, S.arc) - (n ? 1.15 : 0.62) * hf, lerp(0, z - 8, clamp(S.arc * 1.2)));
    if (S.end > 0) lookT.lerp(tmp.set(n ? 0 : -0.35, n ? -0.9 : -0.05, END_Z), S.end);
    // Lenis has already smoothed the scroll; the camera only rounds off its
    // last few frames. At dt * 5 it was a second smoothing that left the view
    // ~460 ms behind the page (docs/DECISIONS.md, 2026-10-13).
    cam.lerp(camT, 1 - Math.exp(-dt * 13));
    look.lerp(lookT, 1 - Math.exp(-dt * 13));
    camera.position.copy(cam);
    camera.lookAt(look);
    camera.rotateZ(io * 0.1 - lean * 0.045);
    follow.position.set(cam.x, cam.y + 1.4, cam.z - 2.6);
    follow.intensity = 6 * hall01;
  }

  /* ── Pointing: every screen and exhibit is a link ── */
  const ray = new THREE.Raycaster();
  function pick() {
    ptr.pick = false;
    let next = -1;
    if (ptr.over && S.fade > 0.5 && S.end < 0.6) {
      ray.setFromCamera(ptr.ndc, camera);
      if (S.arc < 0.1) {
        // The single screen of the opening shot is the page that is playing on it.
        screens.computeBoundingSphere();
        if (ray.intersectObject(screens, false).length) next = nowPlaying;
      } else {
        screens.computeBoundingSphere();
        hits.computeBoundingSphere();
        const hit = ray.intersectObjects([screens, hits], false)[0];
        // Exhibit k stands in front of page k, so both kinds of hit index pages directly.
        if (hit?.instanceId !== undefined) next = hit.instanceId;
      }
    }
    if (next !== hovered) {
      hovered = next;
      document.documentElement.classList.toggle('film-pointing', hovered >= 0);
    }
  }
  const interactive = (t: EventTarget | null) => t instanceof Element && t.closest('a, button, input, select, textarea, [role="button"], .hub-film-hud') !== null;
  const onMove = (e: PointerEvent) => {
    ptr.x = (e.clientX / innerWidth) * 2 - 1;
    ptr.y = (e.clientY / innerHeight) * 2 - 1;
    ptr.ndc.set(ptr.x, -ptr.y);
    ptr.over = e.pointerType === 'mouse' && !interactive(e.target);
    ptr.pick = true;
    lastInput = performance.now();
  };
  const onClick = (e: MouseEvent) => {
    if (hovered < 0 || interactive(e.target)) return;
    o.onOpen(hovered);
  };
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('click', onClick);

  function drawEnd() {
    if (!ex) return;
    const w = ec.width;
    const h = ec.height;
    ex.fillStyle = '#07080c';
    ex.fillRect(0, 0, w, h);
    ex.strokeStyle = 'rgba(255,255,255,.06)';
    ex.lineWidth = 1;
    ex.beginPath();
    for (let x = 0; x < w; x += 48) {
      ex.moveTo(x, 0);
      ex.lineTo(x, h);
    }
    ex.stroke();
    const y = (ms: number) => h - 60 - Math.min(1, ms / 50) * (h - 220);
    ex.setLineDash([8, 10]);
    ex.strokeStyle = 'rgba(255,190,90,.7)';
    ex.beginPath();
    ex.moveTo(0, y(16.7));
    ex.lineTo(w, y(16.7));
    ex.stroke();
    ex.setLineDash([]);
    ex.strokeStyle = '#5ee58c';
    ex.lineWidth = 3;
    ex.beginPath();
    frames.forEach((f, i) => {
      const x = w - (frames.length - 1 - i) * (w / 240);
      if (i) ex.lineTo(x, y(f));
      else ex.moveTo(x, y(f));
    });
    ex.stroke();
    const r = frames.slice(-90);
    const m = r.reduce((a, b) => a + b, 0) / Math.max(1, r.length);
    ex.fillStyle = '#eef0f5';
    ex.font = `400 112px ${getComputedStyle(els.hero.querySelector('h1') ?? document.body).fontFamily}`;
    ex.fillText(String(Math.round(1000 / m) || 60), 48, 140);
    ex.font = '19px ui-monospace, monospace';
    ex.fillStyle = 'rgba(238,240,245,.65)';
    ex.fillText(`FRAMES A SECOND · THIS DEVICE · RENDERING ${Q.px[0]}×${Q.px[1]}`, 52, 180);
    ex.fillText(`WORST ${Math.round(Math.max(...r, 0))} MS OF THE LAST 90 · DASHED = 16.7 MS`, 52, h - 22);
    etex.needsUpdate = true;
  }

  /* ── One frame ── */
  let endTick = 0;
  let uiTick = 0;
  let videoRetry = 0;
  const tubeColor = new THREE.Color();
  function render(dt: number, ms: number) {
    T += dt;
    if (ms > 0 && ms < 1000) {
      frames.push(ms);
      if (frames.length > 240) frames.shift();
    }
    if (ptr.pick) pick();
    layout();
    pose(dt);
    const focus = hovered >= 0 ? hovered : featured;
    if (focus !== shown) {
      shown = focus;
      o.onFocus(focus);
    }
    key.intensity = 9 * S.fade * (1 - S.arc * 0.7);
    key.position.x = bar.position.x = S.bar;
    barMat.color.setScalar(7 * S.fade * (1 - S.arc));
    beams.visible = S.arc < 0.98;
    beamMat.uniforms.uOp!.value = S.beams * (1 - S.arc);
    beamMat.uniforms.uTime!.value = T;
    dustMat.uniforms.uOp!.value = S.dust;
    dustMat.uniforms.uTime!.value = T;
    for (let i = 0; i < TUBES; i++) {
      const on = clamp(S.arc * 1.5 - i * 0.025);
      tubeColor.setScalar((on > 0 && on < 1 ? (Math.random() > 0.45 ? on : 0.05) : on) * (narrow() ? 2.2 : 4.5));
      tubes.setColorAt(i, tubeColor);
    }
    if (tubes.instanceColor) tubes.instanceColor.needsUpdate = true;
    tubes.scale.x = narrow() ? 0.42 : 1;
    hall.visible = S.arc > 0.35;
    if (hall.visible) {
      holoMat.uniforms.uFrame!.value = Math.floor((S.fly * FRAMES * 5 + T * 8) % FRAMES);
      holoMat.uniforms.uTime!.value = T;
      holo.rotation.y = Math.sin(T * 0.4) * 0.25;
      ringMat.uniforms.uTime!.value = T;
      coffeeMat.uniforms.uTime!.value = T;
      steamMat.uniforms.uTime!.value = T;
      pipeMat.uniforms.uTime!.value = T;
      pipe.rotation.y = T * 0.25;
      const d = new Date();
      const sec = d.getSeconds() + d.getMilliseconds() / 1000;
      const min = d.getMinutes() + sec / 60;
      const hr = (d.getHours() % 12) + min / 60;
      hSec.rotation.z = (-sec / 60) * Math.PI * 2;
      hMin.rotation.z = (-min / 60) * Math.PI * 2;
      hHour.rotation.z = (-hr / 12) * Math.PI * 2;
      clock.rotation.y = Math.sin(T * 0.3) * 0.45;
    }
    // The reel is decoded only while it is on a screen.
    const wantVideo = S.split < 0.99;
    if (wantVideo && video.paused && T > videoRetry) {
      videoRetry = T + 1;
      void video.play().catch(() => {});
    } else if (!wantVideo && !video.paused) video.pause();
    const endOn = S.fly > 0.8 || S.end > 0;
    endScreen.visible = endFrame.visible = bars.visible = caps.visible = endOn;
    if (endOn) {
      if ((endTick += ms) > 100) {
        endTick = 0;
        drawEnd();
      }
      for (let k = 0; k < 4; k++) {
        dummy.position.set((narrow() ? -0.5 : 0.55) + k * 0.32, -1.92, END_Z + 0.5);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, Math.max(0.02, (CI[k] ?? 0) * 1.2 * S.end), 1);
        dummy.updateMatrix();
        bars.setMatrixAt(k, dummy.matrix);
        dummy.position.y = -1.92 + 1.2;
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        caps.setMatrixAt(k, dummy.matrix);
      }
      bars.instanceMatrix.needsUpdate = caps.instanceMatrix.needsUpdate = true;
    }
    grade.uniforms.uTime!.value = T;
    grade.uniforms.uStreak!.value = S.streak + 0.1;
    grade.uniforms.uFade!.value = S.fade;
    if ((uiTick += ms) > 200) {
      uiTick = 0;
      if (video.duration) {
        const seg = Math.min(N - 1, Math.floor(video.currentTime / (video.duration / N)));
        if (seg !== nowPlaying || !els.caption?.dataset.i) {
          nowPlaying = seg;
          if (els.caption) {
            els.caption.dataset.i = String(seg);
            els.caption.textContent = `${String(seg + 1).padStart(2, '0')}/${N} ${pages[seg]?.name ?? ''} — ${pages[seg]?.technique ?? ''}`;
          }
        }
      }
      els.root.dataset.frames = String(Q.frame);
      els.root.dataset.px = `${Q.px[0]}x${Q.px[1]}`;
    }
    Q.frame++;
    composer.render(dt);
  }

  /* ── Pacing: 60 while anything moves, 30 at rest; resolution walks down
        (then the mirror, then bloom) when frames run long ── */
  let lastR = 0;
  let lastInput = performance.now();
  let scrolling = 0;
  const A = { acc: 0, n: 0, slow: 0, fast: 0 };
  function adapt(ms: number) {
    if (ms > 250) return;
    A.acc += ms;
    A.n++;
    if (A.n < 40) return;
    const avg = A.acc / A.n;
    A.acc = A.n = 0;
    if (avg > 19.5) {
      A.fast = 0;
      if (++A.slow < 2) return;
      A.slow = 0;
      if (Q.scale > 0.62) {
        Q.scale *= 0.86;
        applySize();
      } else if (Q.reflectEvery === 1) Q.reflectEvery = 2;
      else if (floor.visible) {
        floor.visible = false;
        floorLow.visible = true;
      } else bloom.enabled = false;
    } else if (avg < 15) {
      A.slow = 0;
      if (++A.fast >= 4 && Q.scale < 1) {
        A.fast = 0;
        Q.scale = Math.min(1, Q.scale * 1.06);
        applySize();
      }
    }
  }
  const onScroll = () => {
    scrolling = performance.now();
    lastInput = scrolling;
  };
  addEventListener('scroll', onScroll, { passive: true });

  /* ── Scroll: hero push, the film, the end ── */
  const ctx = gsap.context(() => {
    gsap.to(S, { push: 1, ease: 'none', scrollTrigger: { trigger: els.hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap
      .timeline({ scrollTrigger: { trigger: els.film, start: 'top top', end: 'bottom bottom', scrub: true } })
      .to(S, { split: 1, duration: 0.18, ease: 'none' }, 0)
      .to(S, { arc: 1, duration: 0.16, ease: 'none' }, 0.18)
      .to(S, { fly: 1, duration: 0.66, ease: 'none' }, 0.34);
    gsap.to(S, { end: 1, ease: 'power2.out', scrollTrigger: { trigger: els.end, start: 'top bottom', end: 'top 25%', scrub: true } });
    // Beat titles: in from below, held, out above — over their own stretch of the scroll.
    for (const beat of els.beats) {
      gsap
        .timeline({ scrollTrigger: { trigger: beat, start: 'top bottom', end: 'bottom top', scrub: true } })
        .fromTo(beat.firstElementChild, { autoAlpha: 0, yPercent: 30 }, { autoAlpha: 1, yPercent: 0, ease: 'power2.out', duration: 0.3 })
        .to(beat.firstElementChild, { autoAlpha: 1, duration: 0.4 })
        .to(beat.firstElementChild, { autoAlpha: 0, yPercent: -30, ease: 'power2.in', duration: 0.3 });
    }
  });
  requestAnimationFrame(() => ScrollTrigger.refresh());

  /* ── Compile everything now, so nothing compiles mid-scroll ── */
  await breathe();
  dims();
  applySize();
  // Each upload in its own task: the screenshot atlas alone is tens of megabytes.
  for (const tex of [SHOTS.tex, AETHER.tex, glyphTex, etex]) {
    renderer.initTexture(tex);
    await breathe();
  }
  const hidden = [hall, endScreen, endFrame, bars, caps, floorLow].filter((x) => !x.visible);
  hidden.forEach((x) => (x.visible = true));
  // Compile against what the composer will actually draw to. A program's cache
  // key includes the output colour space and tone mapping, which differ between
  // the canvas and a render target: compiled against the canvas, every scene
  // program was built a second time on the first real frame (27 programs, ~1.3 s
  // of synchronous linking mid-scroll), and the bloom, grade and output passes
  // were never compiled ahead at all. docs/DECISIONS.md, 2026-11-04.
  const fxQuad = warmGeometry();
  const passScene = (screen: boolean) => {
    const s = new THREE.Scene();
    composer.passes.forEach((pass, i) => {
      if ((i === composer.passes.length - 1) !== screen) return;
      const found = new Set<THREE.Material>();
      for (const v of Object.values(pass)) for (const m of Array.isArray(v) ? v : [v]) if (m instanceof THREE.Material) found.add(m);
      found.forEach((m) => s.add(new THREE.Mesh(fxQuad, m)));
    });
    return s;
  };
  const compileTo = async (target: THREE.WebGLRenderTarget | null, objects: THREE.Object3D[]) => {
    renderer.setRenderTarget(target);
    try {
      for (const o of objects) await renderer.compileAsync(o, camera);
    } catch {
      for (const o of objects) renderer.compile(o, camera);
    } finally {
      renderer.setRenderTarget(null);
    }
  };
  await compileTo(composer.renderTarget1, [scene, passScene(false)]);
  await compileTo(null, [passScene(true)]);
  fxQuad.dispose();
  hidden.forEach((x) => (x.visible = false));
  await breathe();

  let lost = false;
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
    o.onFail();
  };
  canvas.addEventListener('webglcontextlost', onLost);

  const unregister = register(
    'hub:film',
    () => {
      if (lost) return;
      const now = performance.now();
      const idle = now - lastInput > 2500 && now - scrolling > 300;
      if (now - lastR < (idle ? 33.3 : 16.7) - 2.5) return;
      const ms = lastR ? now - lastR : 16.7;
      lastR = now;
      if (!idle) adapt(ms);
      render(Math.min(0.05, ms / 1000), ms);
    },
    { element: els.root, rootMargin: '0px' },
  );

  const onResize = () => {
    dims();
    applySize();
  };
  addEventListener('resize', onResize);
  const onVisibility = () => {
    if (document.hidden) video.pause();
  };
  document.addEventListener('visibilitychange', onVisibility);

  // The opening shot. Played only if the reader is still at the top; anyone
  // already further down gets the finished frame rather than a camera that
  // flies in behind the section they are reading.
  render(0.016, 16);
  o.onReady();
  const intro = gsap.timeline();
  if (scrollY < innerHeight * 0.3) {
    intro
      .to(S, { fade: 1, duration: 1.6, ease: 'power2.out' }, 0)
      .to(S, { intro: 1, duration: 4.6, ease: 'expo.inOut' }, 0)
      .to(S, { bar: 10, duration: 3.4, ease: 'power2.inOut' }, 0.2)
      .to(S, { streak: 1.6, duration: 0.2, ease: 'power4.in' }, 1.25)
      .to(S, { streak: 0, duration: 1.8, ease: 'expo.out' }, 1.45)
      .to(S, { glow: 1, duration: 1.3, ease: 'power2.out' }, 1.1)
      .to(S, { beams: 1, duration: 2.4, ease: 'power2.inOut' }, 1.5)
      .to(S, { dust: 1, duration: 3, ease: 'none' }, 1);
  } else Object.assign(S, { intro: 1, fade: 1, glow: 1, beams: 1, dust: 1, bar: 10 });

  return {
    destroy() {
      intro.kill();
      ctx.revert();
      unregister();
      removeEventListener('pointermove', onMove);
      removeEventListener('click', onClick);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onLost);
      document.documentElement.classList.remove('film-pointing');
      video.pause();
      video.removeAttribute('src');
      video.load();
      composer.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
