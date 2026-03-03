import type { NextConfig } from "next";

/**
 * Validate environment variables at build time.
 * This import throws if any required env var is missing/invalid.
 * Intentionally runs before Next.js config is returned.
 */
import "./lib/env";

const nextConfig: NextConfig = {
  // Security: disable X-Powered-By header
  poweredByHeader: false,

  // Strict mode for React
  reactStrictMode: true,

  // Compression
  compress: true,

  // Images: allow external domains as needed
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },

  // Transpile workspace packages
  transpilePackages: ["@docskit/db"],

  experimental: {
    // Typed routes for compile-time route safety
    typedRoutes: true,
  },
};

export default nextConfig;
