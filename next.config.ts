import type { NextConfig } from "next";

// Staging host. Every response carries noindex/nofollow, and robots.ts disallows
// all agents, so an accidental crawl of the review site cannot reach an index.
// Both exist because a crawler that ignores robots.txt still honours the header.
const stagingHeaders = [
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Next's hydration bootstrap is an inline script; Tailwind ships a stylesheet
      // but Next inlines critical CSS, so both need 'unsafe-inline' here.
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self'",
      "connect-src 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: stagingHeaders }];
  },
};

export default nextConfig;
