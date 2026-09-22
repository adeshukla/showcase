import type { NextConfig } from 'next';
import bundleAnalyzer from '@next/bundle-analyzer';

// Long-cache the immutable asset folders. These are versioned by folder name and
// never edited in place (docs/02-architecture.md §7).
const IMMUTABLE = ['/sequences/:path*', '/models/:path*', '/hdri/:path*', '/lottie/:path*'];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return IMMUTABLE.map((source) => ({
      source,
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    }));
  },
};

export default bundleAnalyzer({ enabled: process.env.ANALYZE === 'true' })(nextConfig);
