import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // Prevent worker thread memory saturation during static generation
  },
};

export default nextConfig;
