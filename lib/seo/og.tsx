import { ImageResponse } from 'next/og';

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = 'image/png';

export interface OgInput {
  eyebrow: string;
  title: string;
  /** Any CSS colour. Pass the theme's own tokens so share cards stay on-brand. */
  bg: string;
  fg: string;
  accent: string;
  muted?: string;
}

/**
 * Shared Open Graph card. Each route's `opengraph-image.tsx` calls this with its
 * own theme colours — cheap, and it keeps the cards visually part of the site.
 *
 * No custom font is loaded: fetching a font file per card generation costs more
 * than it buys on a card nobody zooms into.
 */
export function ogImage({ eyebrow, title, bg, fg, accent, muted }: OgInput) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: bg,
          color: fg,
          padding: 72,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 14, height: 14, borderRadius: 999, background: accent }} />
          <div
            style={{
              fontSize: 26,
              letterSpacing: 4,
              textTransform: 'uppercase',
              color: muted ?? accent,
            }}
          >
            {eyebrow}
          </div>
        </div>

        <div style={{ fontSize: 82, lineHeight: 1.05, letterSpacing: -2, maxWidth: 940 }}>
          {title}
        </div>

        <div style={{ display: 'flex', fontSize: 24, color: muted ?? accent }}>
          showcase.devstash.me
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
