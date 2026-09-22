import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from '@/lib/seo/og';
import { aether } from '@/content/experiences/aether';

export const alt = `${aether.brand} — ${aether.tagline}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({
    eyebrow: `${aether.brand} · ${aether.technique}`,
    title: aether.tagline,
    bg: '#0a0d0c',
    fg: '#f4f6f5',
    accent: '#4fd99a',
    muted: '#7d8783',
  });
}
