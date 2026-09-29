import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from '@/lib/seo/og';
import { site } from '@/content/site';

export const alt = `${site.name} — seventeen landing pages, seventeen animation techniques`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({
    eyebrow: site.shortName,
    title: 'Ten techniques. One performance budget.',
    bg: '#0b0d10',
    fg: '#f5f6f7',
    accent: '#e0a355',
    muted: '#8a8f98',
  });
}
