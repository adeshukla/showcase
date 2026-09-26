import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Experience } from '@/content/types';
import Footer from '@/components/chrome/Footer';
import ProgressRail from '@/components/chrome/ProgressRail';
import Aurora from '@/components/chrome/Aurora';

/** Wraps every experience: theme class, progress rail, back link, concept
 *  marker. docs/03-design-system.md §6. */
export default function ExperienceShell({
  experience,
  children,
}: {
  experience: Experience;
  children: ReactNode;
}) {
  return (
    <div className={`experience-shell theme-${experience.theme} min-h-svh bg-[var(--bg)] text-[var(--fg)]`}>
      <Aurora />
      <ProgressRail />

      <Link prefetch={false}
        href="/"
        className="fixed top-4 left-[var(--spacing-gutter)] z-40 rounded-full border border-[var(--rule)] bg-[var(--bg)]/80 px-4 py-2 text-[length:var(--text-2xs)] tracking-[0.12em] uppercase backdrop-blur-sm"
      >
        <span aria-hidden="true">&larr;</span> Motion Lab
      </Link>

      <main id="main" className="relative z-10">{children}</main>

      <Footer concept />
    </div>
  );
}
