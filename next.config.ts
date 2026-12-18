import type { NextConfig } from 'next';
const config: NextConfig = {
  // Keep the local production build separate from the dev server.
  distDir: process.env.NODE_ENV === 'production' && process.env.NETLIFY !== 'true'
    ? '.next-production'
    : '.next',
  poweredByHeader: false,
};
export default config;
