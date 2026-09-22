import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from '@/lib/seo/og';
import { monolith } from '@/content/experiences/monolith';

export const alt = `${monolith.brand} — ${monolith.tagline}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({
    eyebrow: `${monolith.brand} · ${monolith.technique}`,
    title: monolith.tagline,
    bg: '#1b1814',
    fg: '#efebe5',
    accent: '#d8b077',
    muted: '#8d857a',
  });
}
