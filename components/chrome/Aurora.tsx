import { cn } from '@/lib/utils/cn';

/**
 * Aurora — the reason the dark pages read as empty rather than as dark.
 *
 * A Server Component with no JavaScript in it. Three very large soft radial
 * gradients drifting behind the content on a two-minute cycle. Under
 * `prefers-reduced-motion` they stop where they are; the composition is
 * unchanged, only the drift is gone.
 *
 * **Why this exists.** Of thirteen pages the two that were liked are the two
 * whose every screen carries a full-bleed photograph. The rest put a small
 * element in the middle of a large flat field, and a flat field with nothing
 * in it does not read as restraint, it reads as unfinished. Photography is not
 * the answer on a page about a CI pipeline; *depth* is, and depth does not
 * have to be an image. docs/DECISIONS.md, 2026-09-26.
 *
 * No `filter: blur()`. A blurred full-viewport element is re-rasterised on
 * every frame it moves and is exactly the sort of thing that made the hub
 * drop frames. A radial gradient is soft to begin with and costs a paint once.
 *
 * `--aura` is transparent by default and set per theme, so a theme opts in
 * rather than having to opt out, and the light themes are untouched.
 */
export default function Aurora({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('aurora', className)}>
      <span className="aurora__blob aurora__blob--a" />
      <span className="aurora__blob aurora__blob--b" />
      <span className="aurora__blob aurora__blob--c" />
    </div>
  );
}
