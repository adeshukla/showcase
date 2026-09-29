'use client';

/**
 * FitBench — two measurements, and the frame is rebuilt underneath you.
 *
 * The first of four control panels over the same drawing. This one only
 * changes *size*: the seat tube, the reach and the stack all follow from a
 * body, and the seat post visibly grows and shrinks because saddle height is
 * a number rather than a preference.
 *
 * Reach follows the **torso** (height minus inseam) and not the height,
 * which is the one genuinely non-obvious thing in bike fit and the reason a
 * shop tape measure is not enough: two riders of the same height with six
 * centimetres of difference in leg length need different frames, and a size
 * chart indexed on height alone will give them the same one.
 *
 * State is two numbers. Everything else on screen is derived on render —
 * there is no second source of truth to fall out of step with the drawing.
 */

import { useState } from 'react';
import Control from './Control';
import FrameDrawing from './FrameDrawing';
import { buildFrame, fitFrom, type Geometry } from './frame';

export interface Range {
  min: number;
  max: number;
  step: number;
  initial: number;
}

export default function FitBench({
  height,
  inseam,
  note,
}: {
  height: Range;
  inseam: Range;
  note: string;
}) {
  const [cm, setCm] = useState(height.initial);
  const [leg, setLeg] = useState(inseam.initial);

  // Keep the inseam physically possible: it cannot exceed the rider.
  const legMax = Math.min(inseam.max, Math.round(cm * 0.56));
  const inseamCm = Math.min(leg, legMax);
  const fit = fitFrom(cm, inseamCm);

  const geometry: Geometry = {
    head: 73,
    seat: 73.5,
    reach: fit.reach,
    stack: fit.stack,
    chainstay: 412,
    drop: 72,
    headTube: Math.round(fit.stack * 0.26),
    offset: 47,
    seatTube: fit.seatTube,
    saddle: fit.saddle,
    wheel: 350,
  };
  const frame = buildFrame(geometry);

  const readout = [
    { label: 'Size', value: fit.label, unit: '' },
    { label: 'Seat tube', value: fit.seatTube, unit: ' mm' },
    { label: 'Saddle height', value: fit.saddle, unit: ' mm' },
    { label: 'Standover', value: Math.round(frame.standover), unit: ' mm' },
  ];

  return (
    <div data-bench="fit" className="mt-14 grid gap-[clamp(2rem,5vw,4rem)] lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-9">
        <Control
          label="Rider height"
          value={cm}
          min={height.min}
          max={height.max}
          step={height.step}
          unit=" cm"
          onChange={setCm}
        />
        <Control
          label="Inside leg"
          value={inseamCm}
          min={inseam.min}
          max={legMax}
          step={inseam.step}
          unit=" cm"
          hint={note}
          onChange={setLeg}
        />

        <dl className="grid grid-cols-2 gap-x-5 gap-y-6 border-t border-[var(--rule)] pt-7">
          {readout.map((row) => (
            <div key={row.label}>
              <dt className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
                {row.label}
              </dt>
              <dd className="mt-1.5 font-[family-name:var(--font-mono)] text-[length:var(--text-xl)] leading-none tabular-nums">
                {row.value}
                <span className="text-[length:var(--text-sm)] text-[var(--accent)]">{row.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <FrameDrawing
        geometry={geometry}
        main="var(--fg)"
        accent="var(--accent)"
        annotate="fit"
        className="w-full self-start"
        title={`A ${fit.label} frame for a rider of ${cm} centimetres with an ${inseamCm} centimetre inside leg: ${fit.seatTube} millimetre seat tube, saddle ${fit.saddle} millimetres above the bottom bracket.`}
      />
    </div>
  );
}
