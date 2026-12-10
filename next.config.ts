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
        pathname: '/api/blob/**',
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
      {
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  output: 'standalone',
  transpilePackages: ['motion'],
  async headers() {
    const scriptSrc =
      process.env.NODE_ENV === 'development'
        ? "'self' 'unsafe-inline' 'unsafe-eval' https://edge.zernio-edge.com https://connect.facebook.net"
        : "'self' 'unsafe-inline' https://edge.zernio-edge.com https://connect.facebook.net";

    const csp = [
      "default-src 'self'",
      `script-src ${scriptSrc}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://picsum.photos https://lh3.googleusercontent.com https://*.public.blob.vercel-storage.com https://www.facebook.com",
      "font-src 'self' data:",
      "connect-src 'self' https://edge.zernio-edge.com https://zernio.com https://www.facebook.com https://connect.facebook.net",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join('; ');

    return [
      {
        source: '/(logos|images|iconos|nuevas)/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/((?!api/images/|db-uploads/).*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Content-Security-Policy', value: csp },
        ],
      },
    ];
  },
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
