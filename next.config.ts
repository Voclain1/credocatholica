import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // Prevent worker thread memory saturation during static generation
  },
  // Note: /_next/static hashed assets are already served immutable by
  // Next/Vercel; a custom Cache-Control there only triggers a Next warning.
  async headers() {
    return [
      {
        // Public brand/OG/hero images: cache at the CDN for a day
        // (stale-while-revalidate for a week) instead of revalidating
        // against the origin on every crawler hit.
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        // Root-level brand SVGs (logo, favicon, brand mark).
        source: '/:file(.*\\.svg)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/og/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
