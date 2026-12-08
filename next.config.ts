import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

/** Private surfaces: never cached, indexed, framed or referred (1B/02 §Next.js exposure rules). */
const privateHeaders = [
  { key: "Cache-Control", value: "private, no-store, max-age=0" },
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Content-Security-Policy",
    value:
      "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
];

/** Every response (Phase 06, D51): no sniffing, no framing elsewhere, a modest referrer, no device
 * APIs. Private surfaces above override these with stricter values. */
const publicHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  {
    key: "Content-Security-Policy",
    value:
      "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

/**
 * Content version of the museum's runtime files (public/museum/architecture). Their URLs carry it
 * (components/astra/assets.ts), so they can be cached for a year: a re-exported building gets new
 * URLs, never a stale copy.
 */
function directoryAssetsVersion(relativeParts: string[]) {
  const root = path.join(process.cwd(), ...relativeParts);
  const hash = createHash("sha256");
  const files = (readdirSync(root, { recursive: true }) as string[])
    .map((f) => String(f).replace(/\\/g, "/"))
    .filter((f) => statSync(path.join(root, f)).isFile())
    .sort();
  for (const file of files)
    hash.update(file).update(readFileSync(path.join(root, file)));
  return hash.digest("hex").slice(0, 12);
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_MUSEUM_ASSETS: directoryAssetsVersion([
      "public",
      "museum",
      "architecture",
    ]),
    NEXT_PUBLIC_STUDIO_ASSETS: directoryAssetsVersion([
      "public",
      "studio",
      "artwork",
    ]),
  },
  async headers() {
    return [
      { source: "/:path*", headers: publicHeaders },
      {
        source: "/museum/architecture/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/studio/artwork/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/studio/immersive/:version/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      { source: "/admin", headers: privateHeaders },
      { source: "/admin/:path*", headers: privateHeaders },
      { source: "/api/auth/:path*", headers: privateHeaders },
    ];
  },
};

export default nextConfig;
