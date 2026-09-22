import type { Metadata } from 'next';
import { site } from '@/content/site';

export interface BuildMetadataInput {
  title: string;
  description: string;
  /** Route path, always leading-slash and never containing a route-group name. */
  path: string;
  /** Omit to use the route's own generated opengraph-image. */
  image?: string;
  noindex?: boolean;
}

export function buildMetadata({
  title,
  description,
  path,
  image,
  noindex,
}: BuildMetadataInput): Metadata {
  const url = new URL(path, site.url).toString();

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      siteName: site.name,
      title,
      description,
      locale: site.locale,
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
