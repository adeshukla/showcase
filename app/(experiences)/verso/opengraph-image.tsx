import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from '@/lib/seo/og';
import { verso } from '@/content/experiences/verso';

export const alt = `${verso.brand} — ${verso.tagline}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({
    eyebrow: `${verso.brand} · ${verso.technique}`,
    title: verso.tagline,
    bg: '#f4efe4',
    fg: '#241f1a',
    accent: '#b8341f',
    muted: '#6b6157',
  });
}
