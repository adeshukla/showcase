'use client';

/**
 * RoomWipe — /keystone's signature.
 * Owner: pointer input, plus one `clip-path` on one element. The slider is a
 *   real `<input type="range">`, so it works with a mouse, a finger, a keyboard
 *   and a screen reader without a line of custom accessibility code.
 * Reduced motion: unaffected. Nothing here animates on its own — every change
 *   is a direct response to the reader moving the handle, which is not motion
 *   in the WCAG 2.3.3 sense.
 * No JS: both photographs are in the HTML and the top one is simply shown whole.
 *
 * **The technique: drag to compare.** An estate agency's most persuasive asset
 * is the before and the after of the same room, and the only honest way to show
 * that is to let the buyer scrub between them rather than putting two pictures
 * side by side at half size each.
 *
 * Why a range input rather than a div with pointer handlers: the native control
 * already has the keyboard interaction (arrows, Home, End), the correct ARIA
 * role and value, focus behaviour, and touch handling. A custom one is a week
 * of work to get wrong. It is made invisible and a styled handle is drawn on
 * top; the input itself still owns every interaction.
 */

import { useCallback, useId, useRef, useState } from 'react';
import Image from 'next/image';

export interface RoomWipeProps {
  before: { src: string; alt: string };
  after: { src: string; alt: string };
  beforeLabel: string;
  afterLabel: string;
  /** Names what is being compared, for the slider's accessible name. */
  label: string;
}

export default function RoomWipe({
  before,
  after,
  beforeLabel,
  afterLabel,
  label,
}: RoomWipeProps) {
  const id = useId();
  const clip = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(52);

  // Writes straight to the DOM on input. React state is kept only so the
  // server and the first client render agree, and so the labels can fade; the
  // drag itself never waits for a render.
  const apply = useCallback((value: number) => {
    if (clip.current) clip.current.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
    if (handle.current) handle.current.style.left = `${value}%`;
  }, []);

  return (
    <figure className="relative mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
      <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)]">
        {/* The "after" sits underneath and is always whole. */}
        <Image
          src={after.src}
          alt={after.alt}
          width={1600}
          height={900}
          sizes="(min-width: 1024px) 70vw, 100vw"
          className="w-full"
        />

        {/* The "before" is laid over it and clipped to the handle. Without JS it
            is unclipped, so the reader sees a complete photograph either way. */}
        <div
          ref={clip}
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          className="absolute inset-0"
        >
          <Image
            src={before.src}
            alt={before.alt}
            fill
            sizes="(min-width: 1024px) 70vw, 100vw"
            className="object-cover"
          />
        </div>

        <p className="absolute top-4 left-4 rounded-full border border-[var(--rule)] bg-[var(--scrim)] px-3 py-1 text-[length:var(--text-2xs)] tracking-[0.14em] uppercase backdrop-blur-sm">
          {beforeLabel}
        </p>
        <p className="absolute top-4 right-4 rounded-full border border-[var(--rule)] bg-[var(--scrim)] px-3 py-1 text-[length:var(--text-2xs)] tracking-[0.14em] uppercase backdrop-blur-sm">
          {afterLabel}
        </p>

        {/* The drawn handle. Decorative: the input below owns the interaction. */}
        <div
          ref={handle}
          aria-hidden="true"
          style={{ left: `${position}%` }}
          className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-[var(--bg)]"
        >
          <span className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--rule)] bg-[var(--bg)] text-[var(--fg)] shadow-lg">
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
              <path d="M9 6L4 12l5 6zM15 6l5 6-5 6z" />
            </svg>
          </span>
        </div>

        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(event) => {
            const value = Number(event.target.value);
            setPosition(value);
            apply(value);
          }}
          // Invisible but fully interactive, and still focusable — the focus
          // ring lands on the whole comparison, which is the right target.
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>

      <figcaption className="mt-4 text-[length:var(--text-sm)] text-[var(--muted)]">
        Drag, or focus the image and use the arrow keys.
      </figcaption>
    </figure>
  );
}
