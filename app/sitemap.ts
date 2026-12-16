import type { MetadataRoute } from "next";
import { getAllBlogPosts } from "@/content/blog/posts";
import {
  getLiveTools,
  IS_BLOG_LIVE,
  LIVE_STATIC_PAGES,
} from "@/lib/constants/tools";
import { buildCanonicalUrl } from "@/lib/seo/metadata";
import { publicTranslatorSlugs } from "@/lib/translator/db";

/**
 * PRD Section 11.3 & 23.3 — Dynamic XML Sitemap.
 * Driven strictly by live, indexable entries in Master Tool Registry,
 * live static pages, and published blog posts (no unbuilt or noindexed URLs).
 */
// Refresh hourly so newly published public translators appear in /t/*.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  for (const url of ["/tools", "/translators", "/create-translator"]) {
    entries.push({
      url: buildCanonicalUrl(url),
      lastModified,
      changeFrequency: "monthly",
      priority: url === "/tools" ? 0.85 : 0.8,
    });
  }

  // Public (listed) translators only — unlisted ones stay out of the sitemap.
  // Graceful fallback: if the DB binding is unavailable, skip /t/* entries.
  try {
    const translators = await publicTranslatorSlugs();
    for (const t of translators) {
      entries.push({
        url: buildCanonicalUrl(`/t/${t.slug}`),
        lastModified: t.updatedAt ? new Date(t.updatedAt) : lastModified,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  } catch {
    /* no DB (local/build) — static entries above still ship */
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
