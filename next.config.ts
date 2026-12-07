import type {NextConfig} from 'next';
import { NUEVAS_REDIRECTS } from './src/lib/nuevas-redirects';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: false,
  },
  turbopack: {},
  // Allow access to remote image placeholder.
  images: {
    formats: ['image/avif', 'image/webp'],
    dangerouslyAllowSVG: true,
    localPatterns: [
      {
        pathname: '/api/images/**',
      },
      {
        pathname: '/db-uploads/**',
      },
      {
        pathname: '/images/**',
      },
      {
        pathname: '/logos/**',
      },
      {
        pathname: '/nuevas/**',
      },
      {
        pathname: '/iconos/**',
      },
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  output: 'standalone',
  transpilePackages: ['motion'],
  async redirects() {
    return [
      {
        source: '/nueva',
        destination: '/',
        permanent: true,
      },
      ...NUEVAS_REDIRECTS,
    ];
  },
  webpack: (config, {dev}) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify—file watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;
