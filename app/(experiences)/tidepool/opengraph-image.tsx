import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from '@/lib/seo/og';
import { tidepool } from '@/content/experiences/tidepool';

export const alt = `${tidepool.brand} — ${tidepool.tagline}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({
    eyebrow: `${tidepool.brand} · ${tidepool.technique}`,
    title: tidepool.tagline,
    bg: '#ece2d4',
    fg: '#332a22',
    accent: '#3f7fa8',
    muted: '#6f6355',
  });
}
