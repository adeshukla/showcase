import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Vertical } from '@/content/types';
import Footer from '@/components/chrome/Footer';
import ProgressRail from '@/components/chrome/ProgressRail';
import Aurora from '@/components/chrome/Aurora';
import JsonLd from '@/components/chrome/JsonLd';
import { verticalJsonLd } from '@/lib/seo/jsonld';

/**
 * Wraps every industry template: theme class, progress rail, back link, and a
 * banner saying what this page is.
 *
 * The banner is the difference between this and `ExperienceShell`. A brand
 * experience is self-evidently a showpiece; a vertical is dressed as a working
 * business site, and a page that convincingly impersonates a real restaurant or
 * estate agency has to say plainly that the business is invented and the page
 * is a template. Not in the footer — at the top, before anyone reads a price.
 */
export default function VerticalShell({
  vertical,
  children,
}: {
  vertical: Vertical;
  children: ReactNode;
}) {
  return (
    <div
      className={`experience-shell theme-${vertical.theme} min-h-svh bg-[var(--bg)] text-[var(--fg)]`}
    >
      <JsonLd data={verticalJsonLd(vertical)} />
      <Aurora />
      <ProgressRail />

      <Link
        prefetch={false}
        href="/"
        className="fixed top-4 left-[var(--spacing-gutter)] z-40 rounded-full border border-[var(--rule)] bg-[var(--bg)]/80 px-4 py-2 text-[length:var(--text-2xs)] tracking-[0.12em] uppercase backdrop-blur-sm"
      >
        <span aria-hidden="true">&larr;</span> Motion Lab
      </Link>

      <main id="main" className="relative z-10">
        {children}

        <aside className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pb-[var(--spacing-section)]">
          <div className="rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)] p-7">
            <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--accent)] uppercase">
              {vertical.industry} template
            </p>
            <p className="mt-4 max-w-[68ch] text-[var(--muted)]">
              <strong className="text-[var(--fg)]">{vertical.brand} does not exist.</strong>{' '}
              {vertical.premise} Every price, address and telephone number on this page is invented,
              and nothing here can be bought or booked.
            </p>
          </div>
        </aside>
      </main>

      <Footer concept />
    </div>
  );
}
