import type { MetadataRoute } from "next";
import { getLiveTools } from "@/lib/constants/tools";
import { buildCanonicalUrl } from "@/lib/seo/metadata";

/**
 * PRD Section 11.3 & 23.3 — Dynamic XML Sitemap.
 * Driven strictly by live entries in the Master Tool Registry so unbuilt
 * or noindexed pages never appear in /sitemap.xml.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const liveTools = getLiveTools();
  const lastModified = new Date();

  return liveTools.map((tool) => ({
    url: buildCanonicalUrl(tool.url),
    lastModified,
    changeFrequency: tool.url === "/" ? "weekly" : "monthly",
    priority: tool.url === "/" ? 1.0 : 0.8,
  }));
}

