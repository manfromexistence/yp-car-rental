import type { NextConfig } from 'next';
const config: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_MOBILE_EXPORT: '1' },
  experimental: { externalDir: true },
};
export default config;
