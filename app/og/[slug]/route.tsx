import { notFound } from 'next/navigation';
import { ogImage } from '@/lib/seo/og';
import { getVertical, verticals } from '@/content/verticals';

/** One share card for all twelve industry templates, served at /og/<slug>.
 *  (A file-convention opengraph-image would need twelve copies of this file.) */
export const dynamicParams = false;

export function generateStaticParams() {
  return verticals.map((v) => ({ slug: v.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const v = getVertical((await params).slug);
  if (!v) notFound();
  return ogImage({
    eyebrow: `${v.brand} · ${v.industry} template`,
    title: v.hero.headline,
    bg: '#14120f',
    fg: '#f3efe6',
    accent: '#d98c4a',
    muted: '#9a9385',
  });
}
