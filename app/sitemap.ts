import type { MetadataRoute } from 'next';
import { liveExperiences } from '@/content';
import { verticals } from '@/content/verticals';
import { site } from '@/content/site';

/** Route groups never appear in a URL: every path here is built from the slug
 *  alone. docs/02-architecture.md §9. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    { url: site.url, lastModified: now, changeFrequency: 'monthly', priority: 1 },
    { url: `${site.url}/about`, lastModified: now, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${site.url}/colophon`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
    ...liveExperiences.map((experience) => ({
      url: `${site.url}/${experience.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...verticals.map((vertical) => ({
      url: `${site.url}/${vertical.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
