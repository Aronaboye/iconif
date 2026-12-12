import type { NextConfig } from "next";

// API Spring Boot (ADR-016) : le navigateur appelle /api sur la même origine, Next.js relaie.
const API = process.env.API_URL ?? "http://localhost:8097";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API}/api/:path*` }];
  },
};

export default nextConfig;
