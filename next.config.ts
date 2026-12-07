import type { NextConfig } from "next";
import { NOINDEX_PATH_PREFIXES } from "./lib/seo/private-paths";

const PRIVATE_HEADERS = [
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Cache-Control", value: "private, no-store, max-age=0" },
];

/** Vercel preview and development deployments must never be indexed (docs/seo-plan.md 5.2). */
const isNonProductionDeployment = Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";

const nextConfig: NextConfig = {
  // proxy.ts strips trailing slashes itself (one 301), so an old WordPress URL
  // like `/privacy-2/` goes straight to `/privacy` instead of 308 → 301.
  // `trailingSlash` stays false (docs/seo-plan.md 5.4, 5.7).
  skipTrailingSlashRedirect: true,
  experimental: {
    // Enables forbidden() for "signed in but not enrolled" (real 403 status).
    authInterrupts: true,
  },
  images: {
    // AVIF first, then WebP (docs/design-spec.md 3.1).
    formats: ["image/avif", "image/webp"],
    // One quality for every image: 85 keeps faces and text crisp on 2x screens
    // (75, the default, looked soft). Any `quality` prop is coerced to this.
    qualities: [85],
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" }],
  },
  async redirects() {
    return [
      { source: "/studio/website/:path*", destination: "/studio/:path*", permanent: false },
      { source: "/studio/courses/:path*", destination: "/studio/:path*", permanent: false },
    ];
  },
  async headers() {
    return [
      ...NOINDEX_PATH_PREFIXES.flatMap((prefix) => [
        { source: prefix, headers: PRIVATE_HEADERS },
        { source: `${prefix}/:path*`, headers: PRIVATE_HEADERS },
      ]),
      ...(isNonProductionDeployment
        ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]
        : []),
    ];
  },
};

export default nextConfig;
