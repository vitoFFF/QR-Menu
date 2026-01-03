import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  /* PWA: To enable PWA, you can use 'next-pwa' or similar and wrap this config */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;
