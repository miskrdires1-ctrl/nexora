import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: ['@nexora/types', '@nexora/shared'],
};

export default nextConfig;
