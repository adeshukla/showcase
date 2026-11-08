import type { Metadata, Viewport } from 'next';
import './globals.css';
import { MotionProvider } from '@/lib/motion/provider';
import SiteChrome from '@/components/chrome/SiteChrome';
import { site } from '@/content/site';

/**
 * Root layout. Deliberately loads **no fonts** — each route group loads its own
 * pairing, which is how the "2 families per route" budget is enforced
 * structurally (docs/03-design-system.md §2). The token layer falls back to
 * system faces until a group applies its own.
 */
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s — ${site.name}` },
  description: site.description,
  authors: [{ name: site.author.name, url: site.author.url }],
  creator: site.author.name,
};

export const viewport: Viewport = {
  themeColor: '#0b0d10',
  colorScheme: 'dark light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-scroll-behavior: Next.js turns the CSS `scroll-behavior: smooth`
    // off while it moves the page between routes. Without it, the jump to the
    // top of a new page was itself smooth-scrolled, from the old page's
    // position: every page opened on its last section and rewound.
    // docs/DECISIONS.md, 2026-10-19.
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <MotionProvider>
          <SiteChrome />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
