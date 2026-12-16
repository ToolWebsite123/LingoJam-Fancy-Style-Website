import type { MetadataRoute } from "next";
import { getAllBlogPosts } from "@/content/blog/posts";
import {
  getLiveTools,
  IS_BLOG_LIVE,
  LIVE_STATIC_PAGES,
} from "@/lib/constants/tools";
import { buildCanonicalUrl } from "@/lib/seo/metadata";

/**
 * PRD Section 11.3 & 23.3 — Dynamic XML Sitemap.
 * Driven strictly by live, indexable entries in Master Tool Registry,
 * live static pages, and published blog posts (no unbuilt or noindexed URLs).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const tool of getLiveTools()) {
    entries.push({
      url: buildCanonicalUrl(tool.url),
      lastModified,
      changeFrequency: tool.url === "/" ? "weekly" : "monthly",
      priority: tool.url === "/" ? 1.0 : 0.85,
    });
  }

  for (const url of ["/tools"]) {
    entries.push({
      url: buildCanonicalUrl(url),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85,
    });
  }

  for (const page of LIVE_STATIC_PAGES) {
    entries.push({
      url: buildCanonicalUrl(page.url),
      lastModified,
      changeFrequency: "yearly",
      priority: page.url === "/about" || page.url === "/contact" ? 0.5 : 0.3,
    });
  }

  const publishedPosts = getAllBlogPosts();
  if (IS_BLOG_LIVE && publishedPosts.length > 0) {
    entries.push({
      url: buildCanonicalUrl("/blog"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    });
    for (const post of publishedPosts) {
      entries.push({
        url: buildCanonicalUrl(`/blog/${post.slug}`),
        lastModified: new Date(post.dateModified ?? post.datePublished),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
