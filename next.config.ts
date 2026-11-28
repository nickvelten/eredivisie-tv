import type { NextConfig } from "next";

// seizoenkaartwinnen.nl is served by this app: its home page is /winactie.
const WINACTIE_HOST = [{ type: 'host' as const, value: 'seizoenkaartwinnen.nl' }]

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { hostname: 'tmssl.akamaized.net' },
      { hostname: 'www.brandfirm.nl' },
      { hostname: 'a.espncdn.com' },
    ],
  },
  async redirects() {
    return [
      // The spelling with an s and the www variants all go to the main domain
      ...['seizoenskaartwinnen.nl', 'www.seizoenskaartwinnen.nl', 'www.seizoenkaartwinnen.nl'].map((value) => ({
        source: '/:path*',
        has: [{ type: 'host' as const, value }],
        destination: 'https://seizoenkaartwinnen.nl/:path*',
        permanent: true,
      })),
      // Once the domain resolves, eredivisie.tv/winactie can send people there (set WINACTIE_ON_DOMAIN=1)
      ...(process.env.WINACTIE_ON_DOMAIN === '1'
        ? [{ source: '/winactie', missing: WINACTIE_HOST, destination: 'https://seizoenkaartwinnen.nl/', permanent: false }]
        : []),
    ]
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/', has: WINACTIE_HOST, destination: '/winactie' },
        { source: '/robots.txt', has: WINACTIE_HOST, destination: '/winactie/robots.txt' },
        { source: '/sitemap.xml', has: WINACTIE_HOST, destination: '/winactie/sitemap.xml' },
      ],
      afterFiles: [],
      fallback: [],
    }
  },
  async headers() {
    return [
      // On eredivisie.tv the giveaway is a copy; the canonical one lives on its own domain
      { source: '/winactie/:path*', missing: WINACTIE_HOST, headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }] },
      { source: '/winactie', missing: WINACTIE_HOST, headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }] },
    ]
  },
};

export default nextConfig;
