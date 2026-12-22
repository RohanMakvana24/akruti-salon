import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{
      source: '/blog/best-ladies-salon-in-rajkot-jyoti-nagar',
      destination: '/blog/best-ladies-salon-in-rajkot-indira-circle',
      permanent: true,
    }];
  },
  output: 'standalone',
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
};

export default nextConfig;
