import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { hostname: 'tmssl.akamaized.net' },
      { hostname: 'www.brandfirm.nl' },
      { hostname: 'a.espncdn.com' },
    ],
  },
  async redirects() {
    // The giveaway lives on seizoenkaartwinnen.nl now
    return [
      { source: '/winactie', destination: 'https://seizoenkaartwinnen.nl/', permanent: true },
      { source: '/winactie/:path*', destination: 'https://seizoenkaartwinnen.nl/:path*', permanent: true },
    ]
  },
};

export default nextConfig;
