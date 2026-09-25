'use client';

/**
 * UiAssembly — /ledgerly's signature.
 * Owner: GSAP, through StickyStage (pin + scrub). The scrub writes `transform`
 *   and `opacity` onto about thirty elements, plus one `scaleY` per chart bar
 *   and one `translate` for the cursor. No React render during scroll.
 * Reduced motion: never pins. The interface renders assembled and complete —
 *   which is exactly the server HTML, so there is no second markup path.
 * Low tier / no JS: identical.
 *
 * **The technique: the product assembles itself.** A software page's job is to
 * answer "what is it like to use this", and the honest way to do that is to
 * build the interface in front of the reader — chrome first, then the numbers,
 * then the chart drawing itself, then a cursor crossing the screen and pressing
 * the button that matters. It is the one page on this site with no photography
 * and no 3D: every pixel is a DOM node, which is also why it costs nothing.
 *
 * Nothing here is an image of a UI. It is a real, laid-out interface — so it
 * stays sharp at any zoom, restyles with the theme, and its text is text.
 */

import { useCallback, useMemo, useRef } from 'react';
import StickyStage from '@/components/primitives/StickyStage';
import { useMotionState } from '@/lib/motion/provider';

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** Progress window for one beat of the assembly. */
const beat = (progress: number, from: number, to: number) => clamp((progress - from) / (to - from));

const NAV = ['Overview', 'Invoices', 'Cash flow', 'Chasing', 'Reconcile', 'Reports'];

const CARDS = [
  { key: 'Outstanding', value: 37305, prefix: '£', note: '+4 this week' },
  { key: 'Overdue', value: 9450, prefix: '£', note: '1 invoice' },
  { key: 'Collected, 30d', value: 61880, prefix: '£', note: '+18%' },
  { key: 'Days to pay', value: 21, prefix: '', note: '−6 vs last quarter' },
];

const BARS = [38, 52, 44, 61, 58, 73, 66, 81, 77, 94, 88, 100];
const MONTHS = ['A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D', 'J', 'F', 'M'];

const ROWS = [
  ['INV-2043', 'Feldspar Studio', '£9,450.00', 'Overdue'],
  ['INV-2044', 'Ash & Iron', '£720.00', 'Sent'],
  ['INV-2045', 'Cobblestone Ltd', '£15,300.00', 'Draft'],
  ['INV-2046', 'Rye Mill', '£2,640.00', 'Sent'],
];

export default function UiAssembly() {
  const sidebar = useRef<HTMLDivElement>(null);
  const navItems = useRef<(HTMLElement | null)[]>([]);
  const header = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const numbers = useRef<(HTMLElement | null)[]>([]);
  const chart = useRef<HTMLDivElement>(null);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const rows = useRef<(HTMLElement | null)[]>([]);
  const cursor = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLDivElement>(null);
  const toast = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);

  const { reducedMotion, tier, ready } = useMotionState();
  const enabled = ready && !reducedMotion && tier !== 'low';

  const captions = useMemo(
    () => [
      [0.0, 'An empty frame. Nothing in this section is a screenshot.'],
      [0.16, 'Chrome first — the nav is where the product’s shape lives.'],
      [0.34, 'Then the four numbers a business actually opens this for.'],
      [0.52, 'The year, drawn rather than dropped in.'],
      [0.7, 'The invoices behind those numbers.'],
      [0.86, 'And the one button that does the work you were dreading.'],
    ],
    [],
  );

  const onProgress = useCallback(
    (progress: number) => {
      const set = (el: HTMLElement | null, opacity: number, transform: string) => {
        if (!el) return;
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = transform;
      };

      // 1. Sidebar slides in from the left.
      const sb = beat(progress, 0.04, 0.16);
      set(sidebar.current, sb, `translate3d(${(-100 * (1 - sb)).toFixed(2)}%, 0, 0)`);
      navItems.current.forEach((item, i) => {
        const t = beat(progress, 0.08 + i * 0.012, 0.18 + i * 0.012);
        set(item, t, `translate3d(${(-12 * (1 - t)).toFixed(1)}px, 0, 0)`);
      });

      // 2. Header.
      const hd = beat(progress, 0.16, 0.26);
      set(header.current, hd, `translate3d(0, ${(-14 * (1 - hd)).toFixed(1)}px, 0)`);

      // 3. Stat cards stagger up, and their numbers count as they arrive.
      cards.current.forEach((card, i) => {
        const t = beat(progress, 0.26 + i * 0.03, 0.4 + i * 0.03);
        set(card, t, `translate3d(0, ${(18 * (1 - t)).toFixed(1)}px, 0) scale(${(0.97 + 0.03 * t).toFixed(3)})`);
        const el = numbers.current[i];
        const card_ = CARDS[i];
        if (el && card_) {
          const shown = Math.round(card_.value * t);
          el.textContent = card_.prefix + shown.toLocaleString('en-GB');
        }
      });

      // 4. The chart panel arrives, then each bar grows from its own baseline.
      const ch = beat(progress, 0.44, 0.54);
      set(chart.current, ch, `translate3d(0, ${(18 * (1 - ch)).toFixed(1)}px, 0)`);
      bars.current.forEach((bar, i) => {
        const t = beat(progress, 0.5 + i * 0.016, 0.62 + i * 0.016);
        if (bar) {
          bar.style.transform = `scaleY(${Math.max(0.001, t).toFixed(4)})`;
          bar.style.opacity = t > 0 ? '1' : '0';
        }
      });

      // 5. Table rows.
      rows.current.forEach((row, i) => {
        const t = beat(progress, 0.66 + i * 0.022, 0.78 + i * 0.022);
        set(row, t, `translate3d(${(-10 * (1 - t)).toFixed(1)}px, 0, 0)`);
      });

      // 6. A cursor crosses to the button and presses it; a toast confirms.
      const move = beat(progress, 0.82, 0.93);
      const press = beat(progress, 0.93, 0.96);
      if (cursor.current) {
        cursor.current.style.opacity = move > 0 ? '1' : '0';
        cursor.current.style.transform = `translate3d(${(-260 + 260 * move).toFixed(1)}px, ${(120 - 120 * move).toFixed(1)}px, 0)`;
      }
      if (button.current) {
        button.current.style.transform = `scale(${(1 - 0.06 * press).toFixed(3)})`;
      }
      const tst = beat(progress, 0.95, 1);
      set(toast.current, tst, `translate3d(0, ${(14 * (1 - tst)).toFixed(1)}px, 0)`);

      // The running commentary, so the reader is told what they are watching.
      if (caption.current) {
        const current = [...captions].reverse().find(([at]) => progress >= (at as number));
        if (current) caption.current.textContent = current[1] as string;
      }
    },
    [captions],
  );

  const frame = (
    // `assembly-frame` puts a faint dot grid behind everything. Before the
    // pin starts, the frame is genuinely empty — which is the honest first
    // state of an assembly, and which read as a broken image. Graph paper says
    // "nothing has been drawn here yet" where blank says "this failed to
    // load". It is a background-image, so it costs nothing.
    <div className="assembly-frame relative mx-auto flex h-[clamp(22rem,62svh,34rem)] w-full max-w-[64rem] overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] shadow-[0_30px_80px_-50px_rgb(0_0_0/0.4)]">
      {/* Sidebar */}
      <div
        ref={sidebar}
        style={enabled ? { opacity: 0, transform: 'translate3d(-100%,0,0)' } : undefined}
        className="hidden w-[13rem] flex-none bg-[var(--fg)] p-5 text-[var(--bg)] sm:block"
      >
        <p className="flex items-center gap-2 text-[length:var(--text-sm)] font-semibold">
          <span className="block h-4 w-4 rounded-[5px] bg-[var(--accent)]" />
          Ledgerly
        </p>
        <ul className="mt-7 space-y-1">
          {NAV.map((item, i) => (
            <li
              key={item}
              ref={(el) => {
                navItems.current[i] = el;
              }}
              style={enabled ? { opacity: 0 } : undefined}
              className={`rounded-md px-2.5 py-1.5 text-[length:var(--text-xs)] ${
                i === 0 ? 'bg-[var(--bg)]/15' : 'opacity-70'
              }`}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Main */}
      <div className="relative flex min-w-0 flex-1 flex-col gap-3 p-4 sm:p-5">
        <div
          ref={header}
          style={enabled ? { opacity: 0 } : undefined}
          className="flex items-center justify-between"
        >
          <p className="text-[length:var(--text-lg)] font-semibold">Overview</p>
          <div
            ref={button}
            className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[length:var(--text-2xs)] text-[var(--accent-fg)]"
          >
            New invoice
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {CARDS.map((card, i) => (
            <li
              key={card.key}
              ref={(el) => {
                cards.current[i] = el;
              }}
              style={enabled ? { opacity: 0 } : undefined}
              className="rounded-lg border border-[var(--rule)] bg-[var(--bg)] p-3"
            >
              <p className="text-[length:var(--text-2xs)] tracking-[0.08em] text-[var(--muted)] uppercase">
                {card.key}
              </p>
              <p
                ref={(el) => {
                  numbers.current[i] = el;
                }}
                className="mt-1.5 text-[length:var(--text-xl)] tabular-nums"
              >
                {card.prefix}
                {card.value.toLocaleString('en-GB')}
              </p>
              <p className="mt-1 text-[length:var(--text-2xs)] text-[var(--accent)]">{card.note}</p>
            </li>
          ))}
        </ul>

        <div
          ref={chart}
          style={enabled ? { opacity: 0 } : undefined}
          className="min-h-0 flex-1 rounded-lg border border-[var(--rule)] bg-[var(--bg)] p-3"
        >
          <p className="text-[length:var(--text-2xs)] tracking-[0.08em] text-[var(--muted)] uppercase">
            Collected, 12 months
          </p>
          <ol className="mt-2 flex h-[calc(100%-1.75rem)] items-end gap-1.5">
            {BARS.map((height, i) => (
              <li key={MONTHS[i]} className="flex h-full flex-1 flex-col justify-end">
                {/* Height is set once and never animated — the growth is a
                    `scaleY` on the compositor (CLAUDE.md §2.3). Both live on the
                    same element: the first version put the height on a child,
                    whose percentage resolved against a parent that had none, so
                    every bar collapsed to a stub. */}
                <span
                  ref={(el) => {
                    bars.current[i] = el;
                  }}
                  data-month={MONTHS[i]}
                  style={{
                    height: `${height}%`,
                    minHeight: '4px',
                    ...(enabled ? { transform: 'scaleY(0.001)', opacity: 0 } : null),
                  }}
                  className="block w-full origin-bottom rounded-t-[3px] bg-[var(--accent)]"
                />
              </li>
            ))}
          </ol>
        </div>

        <ul className="hidden gap-0 lg:block">
          {ROWS.map((row, i) => (
            <li
              key={row[0]}
              ref={(el) => {
                rows.current[i] = el;
              }}
              style={enabled ? { opacity: 0 } : undefined}
              className="flex items-baseline justify-between border-t border-[var(--rule)] py-1.5 text-[length:var(--text-2xs)]"
            >
              <span className="tabular-nums">{row[0]}</span>
              <span className="text-[var(--muted)]">{row[1]}</span>
              <span className="tabular-nums">{row[2]}</span>
              <span className="text-[var(--accent)]">{row[3]}</span>
            </li>
          ))}
        </ul>

        {/* Cursor + toast, both decorative. */}
        <div
          ref={cursor}
          aria-hidden="true"
          style={enabled ? { opacity: 0 } : { display: 'none' }}
          className="pointer-events-none absolute top-6 right-6 h-4 w-4 rotate-[-20deg]"
        >
          <svg viewBox="0 0 16 16" className="h-full w-full fill-[var(--fg)] stroke-[var(--bg)]">
            <path d="M1 1l5.5 13 2-5.5L14 6.5z" strokeWidth="1.2" />
          </svg>
        </div>
        <div
          ref={toast}
          aria-hidden="true"
          style={enabled ? { opacity: 0 } : { display: 'none' }}
          className="pointer-events-none absolute right-5 bottom-5 rounded-lg border border-[var(--rule)] bg-[var(--fg)] px-3 py-2 text-[length:var(--text-2xs)] text-[var(--bg)]"
        >
          Invoice sent · chasing starts in 14 days
        </div>
      </div>
    </div>
  );

  if (!enabled) {
    return (
      <div className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)]">
        {frame}
      </div>
    );
  }

  return (
    <StickyStage height={460} scrub={0.9} onProgress={onProgress}>
      <div className="flex h-svh w-full flex-col items-center justify-center gap-7 px-[var(--spacing-gutter)]">
        {frame}
        <p
          ref={caption}
          aria-hidden="true"
          className="h-6 text-center text-[length:var(--text-sm)] text-[var(--muted)]"
        >
          An empty frame. Nothing in this section is a screenshot.
        </p>
      </div>
    </StickyStage>
  );
}
