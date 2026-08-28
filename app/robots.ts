import type { MetadataRoute } from "next";

/**
 * Staging host: nothing here should ever reach an index. Paired with the
 * X-Robots-Tag header in next.config.ts, which covers crawlers that fetch a
 * page without reading robots.txt first.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", disallow: "/" }],
  };
}
