import type { Metadata } from "next";
import {
  getStyleToolConfig,
  type LiveStyleToolSlug,
} from "@/content/tools";
import {
  getGamingPageConfig,
  type Phase4GamingSlug,
} from "@/content/tools/phase4-gaming";
import {
  getTranslatorPageConfig,
  type Phase5TranslatorSlug,
} from "@/content/tools/phase5-translators";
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

/** Generates unique Metadata API objects for every dedicated Gaming Name Generator page. */
export function buildGamingMetadata(slug: Phase4GamingSlug): Metadata {
  const config = getGamingPageConfig(slug);
  const metadata = buildPageMetadata({
    title: config.seoTitle,
    description: config.seoDescription,
    path: config.url,
    ogImage: config.ogImage,
  });
  return { ...metadata, title: { absolute: config.seoTitle } };
}

/** Generates unique Metadata API objects for every dedicated Translator/Converter page. */
export function buildTranslatorMetadata(slug: Phase5TranslatorSlug): Metadata {
  const config = getTranslatorPageConfig(slug);
  return buildPageMetadata({
    title: config.seoTitle,
    description: config.seoDescription,
    path: config.url,
    ogImage: config.ogImage,
  });
}

/** Backwards-compatible alias used by Phase 2 MVP tool routes */
export const buildMvpToolMetadata = buildToolMetadata;

