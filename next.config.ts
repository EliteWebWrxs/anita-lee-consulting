import type { NextConfig } from "next";
import { NOINDEX_PATH_PREFIXES } from "./lib/seo/private-paths";

const PRIVATE_HEADERS = [
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Cache-Control", value: "private, no-store, max-age=0" },
];

/** Vercel preview and development deployments must never be indexed (docs/seo-plan.md 5.2). */
const isNonProductionDeployment = Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";

const nextConfig: NextConfig = {
  experimental: {
    // Enables forbidden() for "signed in but not enrolled" (real 403 status).
    authInterrupts: true,
  },
  images: {
    // AVIF first, then WebP (docs/design-spec.md 3.1).
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" }],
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
