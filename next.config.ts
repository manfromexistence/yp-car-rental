import type {NextConfig} from 'next';
import { existsSync } from 'node:fs';

// The optional design sandboxes are not part of every checkout.
const dockSandboxes = ['spylt-recreate', 'mono', 'theme', 'admin2', 'admin3']
  .filter(name => ['page.tsx', 'page.jsx', '(main)/page.tsx', '(external)/page.tsx'].some(file => existsSync(`app/${name}/${file}`)))
  .map(name => '/' + name);

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_DOCK_SANDBOXES: dockSandboxes.join(',') },
  distDir: process.env.YP_NEXT_DIST || '.next',
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  turbopack: {
    rules: {
      '*.svg': {
        loaders: [
          {
            loader: '@svgr/webpack',
            options: {
              icon: true,
            },
          },
        ],
        as: '*.js',
      },
    },
  },
  // Allow static export to out/ for both Web and Tauri v2 Mobile bundles.
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
  trailingSlash: true,
  transpilePackages: ['motion'],
  webpack: (config, {dev}) => {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify-file watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;
