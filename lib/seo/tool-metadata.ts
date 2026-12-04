import type { Metadata } from "next";
import {
  getStyleToolConfig,
  type LiveStyleToolSlug,
} from "@/content/tools";
import { buildPageMetadata } from "@/lib/seo/metadata";

/**
 * Generates consistent unique Metadata API objects for every dedicated style/platform tool page.
 */
export function buildToolMetadata(slug: LiveStyleToolSlug): Metadata {
  const config = getStyleToolConfig(slug);
  return buildPageMetadata({
    title: config.seoTitle,
    description: config.seoDescription,
    path: config.url,
    ogImage: config.ogImage,
  });
}

/** Backwards-compatible alias used by Phase 2 MVP tool routes */
export const buildMvpToolMetadata = buildToolMetadata;

