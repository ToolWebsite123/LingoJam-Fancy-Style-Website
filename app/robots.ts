import type { MetadataRoute } from "next";
import { buildCanonicalUrl } from "@/lib/seo/metadata";

/**
 * PRD Section 11.3 & 23.3 — Clean robots.txt referencing the canonical sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: buildCanonicalUrl("/sitemap.xml"),
  };
}

