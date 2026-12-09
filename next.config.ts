import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Existing configuration
  cacheComponents: true,
  partialPrefetching: true,

  // Turbopack configuration
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // Security headers for gallery files
  async headers() {
    return [
      {
        source: "/gallery/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Content-Disposition",
            value: "inline",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
