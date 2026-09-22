import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from '@/lib/seo/og';
import { halcyon } from '@/content/experiences/halcyon';

export const alt = `${halcyon.brand} — ${halcyon.tagline}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({
    eyebrow: `${halcyon.brand} · ${halcyon.technique}`,
    title: halcyon.tagline,
    bg: '#0d1014',
    fg: '#f2f4f6',
    accent: '#5cc8d8',
    muted: '#7d858d',
  });
}
