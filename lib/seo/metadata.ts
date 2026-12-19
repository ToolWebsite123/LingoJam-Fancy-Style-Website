import type { Metadata } from "next";
import { BRAND_CONFIG } from "@/lib/config/brand";

export interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  noIndex?: boolean;
}

/**
 * Builds an absolute canonical URL from a root-relative path.
 */
export function buildCanonicalUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (normalizedPath === "/") {
    return `${BRAND_CONFIG.siteUrl}/`;
  }
  return `${BRAND_CONFIG.siteUrl}${normalizedPath.replace(/\/+$/, "")}`;
}

/**
 * Builds consistent Next.js Metadata API objects for every page.
 */
export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const canonicalUrl = buildCanonicalUrl(input.path);
  const ogImagePath = input.ogImage ?? BRAND_CONFIG.assets.defaultOgImage;
  const ogImageUrl = `${buildCanonicalUrl(ogImagePath)}?v=20261219`;

  return {
    title: input.title,
    description: input.description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: input.noIndex
      ? {
          index: false,
          follow: true,
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-snippet": -1,
            "max-image-preview": "large",
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type: "website",
      siteName: BRAND_CONFIG.name,
      title: input.title,
      description: input.description,
      url: canonicalUrl,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${input.title} — ${BRAND_CONFIG.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [ogImageUrl],
    },
  };
}

/**
 * Escapes HTML-sensitive characters inside JSON-LD script payloads to prevent
 * script-tag injection or malformed markup.
 */
export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

