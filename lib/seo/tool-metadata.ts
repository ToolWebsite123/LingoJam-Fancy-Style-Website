import type { Metadata } from "next";
import { getMvpToolConfig, type MvpToolSlug } from "@/content/tools/mvp-tools";
import { buildPageMetadata } from "@/lib/seo/metadata";

/**
 * Generates consistent unique Metadata API objects for every MVP tool page.
 */
export function buildMvpToolMetadata(slug: MvpToolSlug): Metadata {
  const config = getMvpToolConfig(slug);
  return buildPageMetadata({
    title: config.seoTitle,
    description: config.seoDescription,
    path: config.url,
    ogImage: config.ogImage,
  });
}

