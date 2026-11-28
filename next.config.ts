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
    // The giveaway moved to its own site (switch to seizoenkaartwinnen.nl once DNS resolves)
    return [{ source: '/winactie/:path*', destination: 'https://seizoenkaartwinnen.vercel.app/', permanent: false }]
  },
};

export default nextConfig;
