import { site } from '@/content/site';
import type { Experience } from '@/content/types';
import { stripMarks } from '@/lib/utils/marks';

type Json = Record<string, unknown>;

export function websiteJsonLd(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    url: site.url,
    description: site.description,
    author: { '@type': 'Person', name: site.author.name, url: site.author.url },
  };
}

export function creativeWorkJsonLd(experience: Experience): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: `${experience.brand} — ${site.name}`,
    headline: stripMarks(experience.hero.headline),
    description: experience.meta.description,
    url: new URL(`/${experience.slug}`, site.url).toString(),
    genre: experience.technique,
    creator: { '@type': 'Person', name: site.author.name, url: site.author.url },
    about: 'Concept work. The brand depicted is fictional and does not exist.',
    isAccessibleForFree: true,
  };
}
