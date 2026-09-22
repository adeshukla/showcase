import Link from 'next/link';
import { site } from '@/content/site';
import ConceptBadge from '@/components/chrome/ConceptBadge';

export default function Footer({ concept = false }: { concept?: boolean }) {
  return (
    <footer className="mt-[var(--spacing-section)] border-t border-[var(--rule)]">
      <div className="mx-auto flex max-w-[var(--container-content)] flex-col gap-6 px-[var(--spacing-gutter)] py-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--text-sm)]">
            {site.name}
          </p>
          <p className="text-[length:var(--text-xs)] text-[var(--muted)]">
            Built by{' '}
            <a className="underline underline-offset-4" href={site.author.url} rel="me">
              {site.author.name}
            </a>
          </p>
          {concept ? <ConceptBadge className="mt-2" /> : null}
        </div>

        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[length:var(--text-xs)]">
          <li>
            <Link prefetch={false} className="text-[var(--muted)] hover:text-[var(--fg)]" href="/">
              Hub
            </Link>
          </li>
          <li>
            <Link prefetch={false} className="text-[var(--muted)] hover:text-[var(--fg)]" href="/about">
              About
            </Link>
          </li>
          <li>
            <Link prefetch={false} className="text-[var(--muted)] hover:text-[var(--fg)]" href="/colophon">
              Colophon &amp; licences
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
