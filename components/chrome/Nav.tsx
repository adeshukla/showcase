import Link from 'next/link';
import { site } from '@/content/site';

/**
 * Nav
 * Owner: nobody. This is a Server Component with no JavaScript at all.
 *
 * It used to hide on scroll-down via Motion. That put `motion/react` in the
 * shared bundle of every route — 41 KB of JS and roughly 150 ms of LCP on the
 * mobile profile — for a nicety on the chrome. Cut, per the escalation rule in
 * docs/05-performance-and-accessibility.md §7. See docs/DECISIONS.md.
 */
export default function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--rule)] bg-[var(--bg)]/80 backdrop-blur-sm">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-[var(--container-content)] items-center justify-between gap-4 px-[var(--spacing-gutter)] py-3"
      >
        <Link
          prefetch={false}
          href="/"
          className="font-[family-name:var(--font-display)] text-[length:var(--text-sm)] tracking-tight"
        >
          {site.shortName}
        </Link>

        <ul className="flex items-center gap-[clamp(1rem,3vw,2rem)] text-[length:var(--text-xs)]">
          <li>
            <Link
              prefetch={false}
              href="/about"
              className="text-[var(--muted)] hover:text-[var(--fg)]"
            >
              About
            </Link>
          </li>
          <li>
            <Link
              prefetch={false}
              href="/colophon"
              className="text-[var(--muted)] hover:text-[var(--fg)]"
            >
              Colophon
            </Link>
          </li>
          <li>
            <a
              href={site.author.url}
              className="text-[var(--muted)] hover:text-[var(--fg)]"
              rel="noreferrer"
            >
              devstash.me
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
