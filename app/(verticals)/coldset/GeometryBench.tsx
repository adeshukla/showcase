'use client';

/**
 * GeometryBench — three numbers, and it is a different bicycle.
 *
 * The second control panel over the same drawing, and the one the page is
 * really for. The fit bench changed the frame's *size*; this changes its
 * *shape*, and nothing about the rider.
 *
 * **Trail is the output worth having.** It is not a number anybody sets — it
 * falls out of the head angle, the fork offset and the wheel — and it
 * predicts how a bike steers better than any single figure a manufacturer
 * prints. Under about 50 mm the steering is quick and needs watching; over
 * about 65 mm it tracks straight and resists being turned. So the drawing
 * draws the steering axis down to the ground and marks the gap, because a
 * number nobody can picture is not an argument.
 *
 * The presets exist because three sliders is two more than most readers want
 * to think about cold. Pressing one moves all three, and then they are free
 * to argue with it — which is exactly the conversation a builder has.
 *
 * The handling dot moves on `transform` only, and the transition is dropped
 * entirely under `prefers-reduced-motion` by the rule in globals.css.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { loadGsap } from '@/lib/motion/load-gsap';
import { useReducedMotionPref } from '@/lib/motion/provider';
import Control from './Control';
import FrameDrawing from './FrameDrawing';
import { buildFrame, type Geometry } from './frame';

export interface Preset {
  id: string;
  label: string;
  head: number;
  reach: number;
  chainstay: number;
  offset: number;
}
export interface Range {
  min: number;
  max: number;
  step: number;
  initial: number;
}

/** Where a value sits in a range, clamped, as 0–1. */
const at = (v: number, lo: number, hi: number) => Math.min(1, Math.max(0, (v - lo) / (hi - lo)));

export default function GeometryBench({
  presets,
  head,
  reach,
  chainstay,
}: {
  presets: readonly Preset[];
  head: Range;
  reach: Range;
  chainstay: Range;
}) {
  const [ha, setHa] = useState(head.initial);
  const [re, setRe] = useState(reach.initial);
  const [cs, setCs] = useState(chainstay.initial);
  const [offset, setOffset] = useState(presets[0]?.offset ?? 47);
  const [preset, setPreset] = useState<string | null>(presets[0]?.id ?? null);

  const reduced = useReducedMotionPref();
  const tweenRef = useRef<{ kill: () => void } | null>(null);
  useEffect(() => () => tweenRef.current?.kill(), []);

  /**
   * A preset **morphs** the frame rather than snapping it.
   *
   * This is the single most useful half-second on the page: pressing
   * "Touring" and watching the head angle slacken, the back end grow and the
   * handling dot slide across is the difference between reading that the
   * geometry changed and seeing what changing it does. Dragging a slider
   * stays instant — direct manipulation must never lag the thumb — so the
   * tween is only ever on the presets, which is where the reader has asked
   * for a jump rather than made one.
   */
  const apply = useCallback(
    (p: Preset) => {
      setPreset(p.id);
      setOffset(p.offset);

      if (reduced) {
        setHa(p.head);
        setRe(p.reach);
        setCs(p.chainstay);
        return;
      }

      tweenRef.current?.kill();
      void loadGsap().then(({ gsap }) => {
        // Tweening a plain object and writing the results into state: the
        // drawing is a pure function of these three numbers, so animating
        // them animates everything derived from them — the frame, the trail,
        // the wheelbase, the dot and the sentence underneath it — with one
        // tween and no second source of truth.
        const from = { head: ha, reach: re, chainstay: cs };
        tweenRef.current = gsap.to(from, {
          head: p.head,
          reach: p.reach,
          chainstay: p.chainstay,
          duration: 0.7,
          ease: 'power3.inOut',
          onUpdate: () => {
            setHa(Math.round(from.head * 2) / 2);
            setRe(Math.round(from.reach));
            setCs(Math.round(from.chainstay));
          },
        });
      });
    },
    [reduced, ha, re, cs],
  );

  /** Any hand movement takes it off the preset — it is no longer that bike —
   *  and kills a tween in flight so the slider cannot fight it. */
  const nudge = (set: (v: number) => void) => (v: number) => {
    tweenRef.current?.kill();
    set(v);
    setPreset(null);
  };

  const geometry: Geometry = {
    head: ha,
    seat: 73.5,
    reach: re,
    stack: 570,
    chainstay: cs,
    drop: 72,
    headTube: 150,
    offset,
    seatTube: 540,
    saddle: 742,
    wheel: 350,
  };
  const frame = buildFrame(geometry);
  const trail = Math.round(frame.trail);

  // x: quick ← trail → stable. y: planted ← chainstay → lively (inverted,
  // because up should mean livelier and a long back end is not).
  const dotX = at(trail, 38, 78) * 100;
  const dotY = (1 - at(cs, 390, 450)) * 100;

  return (
    <div data-bench="geometry" className="mt-14 grid gap-[clamp(2rem,5vw,4rem)] lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-9">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.16em] text-[var(--muted)] uppercase">
            Start from
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => apply(p)}
                aria-pressed={preset === p.id}
                className="coldset-chip"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <Control
          label="Head angle"
          value={ha}
          min={head.min}
          max={head.max}
          step={head.step}
          unit="°"
          onChange={nudge(setHa)}
        />
        <Control
          label="Reach"
          value={re}
          min={reach.min}
          max={reach.max}
          step={reach.step}
          unit=" mm"
          onChange={nudge(setRe)}
        />
        <Control
          label="Chainstay"
          value={cs}
          min={chainstay.min}
          max={chainstay.max}
          step={chainstay.step}
          unit=" mm"
          onChange={nudge(setCs)}
        />
      </div>

      <div className="grid content-start gap-8">
        <FrameDrawing
          geometry={geometry}
          main="var(--fg)"
          accent="var(--accent)"
          annotate="geometry"
          className="w-full"
          title={`A frame with a ${ha} degree head angle, ${re} millimetre reach and ${cs} millimetre chainstays, giving ${trail} millimetres of trail and a ${Math.round(frame.wheelbase)} millimetre wheelbase.`}
        />

        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
          <dl className="grid grid-cols-3 gap-4 self-start border-t border-[var(--rule)] pt-6">
            {[
              { label: 'Trail', value: trail, unit: ' mm' },
              { label: 'Wheelbase', value: Math.round(frame.wheelbase), unit: ' mm' },
              { label: 'Standover', value: Math.round(frame.standover), unit: ' mm' },
            ].map((row) => (
              <div key={row.label}>
                <dt className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
                  {row.label}
                </dt>
                <dd className="mt-1.5 font-[family-name:var(--font-mono)] text-[length:var(--text-lg)] leading-none tabular-nums">
                  {row.value}
                  <span className="text-[length:var(--text-xs)] text-[var(--accent)]">
                    {row.unit}
                  </span>
                </dd>
              </div>
            ))}
          </dl>

          {/* The handling plot. Two axes and one dot — the smallest honest
              picture of a trade-off, and it moves the instant a slider does. */}
          <figure className="border-t border-[var(--rule)] pt-6">
            <div
              aria-hidden="true"
              className="relative aspect-[4/3] w-full border border-[var(--rule)] bg-[var(--bg-raised)]"
              style={{
                backgroundImage:
                  'linear-gradient(0deg, var(--rule) 0 1px, transparent 1px 100%), linear-gradient(90deg, var(--rule) 0 1px, transparent 1px 100%)',
                backgroundSize: '25% 25%',
              }}
            >
              <span
                className="coldset-dot absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)]"
                style={{ left: `${dotX}%`, top: `${dotY}%` }}
              />
              <span className="absolute top-1.5 left-2 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] uppercase">
                Lively
              </span>
              <span className="absolute bottom-1.5 left-2 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] uppercase">
                Planted
              </span>
              <span className="absolute right-2 bottom-1.5 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] uppercase">
                Stable
              </span>
              <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)] uppercase">
                Quick
              </span>
            </div>
            <figcaption className="mt-2 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--muted)]">
              {trail < 50
                ? 'Quick. Wants watching in a crosswind.'
                : trail > 65
                  ? 'Stable. Will hold a line all day and resist being thrown about.'
                  : 'Neutral. What most road frames are, and for good reason.'}
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  );
}
