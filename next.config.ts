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
    // The giveaway moves to seizoenkaartwinnen.nl; until that site is live, old links go to the home page
    return [{ source: '/winactie/:path*', destination: '/', permanent: false }]
  },
};

export default nextConfig;
