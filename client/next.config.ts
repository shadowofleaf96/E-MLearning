import type { NextConfig } from 'next';

const resolvedPublicApiUrl =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (process.env.BACKEND_URL &&
  !process.env.BACKEND_URL.includes('localhost') &&
  !process.env.BACKEND_URL.includes('127.0.0.1')
    ? process.env.BACKEND_URL
    : undefined);

const nextConfig: NextConfig = {
  ...(resolvedPublicApiUrl
    ? { env: { NEXT_PUBLIC_API_URL: resolvedPublicApiUrl } }
    : {}),
  outputFileTracingRoot: __dirname,
  async redirects() {
    return [
      {
        source: '/',
        destination: '/en',
        permanent: false,
      },
      {
        source:
          '/:path((?!(?:en|fr|ar|api|_next|images|locales|uploads|favicon\\.ico)(?:/|$)).*)',
        destination: '/en/:path*',
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin-allow-popups',
          },
        ],
      },
    ];
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
  // output: "export",
  reactStrictMode: true,
};

export default nextConfig;
