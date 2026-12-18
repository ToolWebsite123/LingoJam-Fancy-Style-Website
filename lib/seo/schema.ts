import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildCanonicalUrl } from "@/lib/seo/metadata";

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface BreadcrumbItem {
  label: string;
  href: string;
}

/**
 * PRD Section 11.4 — Schema.org structured data generators.
 * Never fabricates reviews, ratings, or unbuilt features (such as Phase 3 search).
 */

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND_CONFIG.name,
    url: buildCanonicalUrl("/"),
    logo: buildCanonicalUrl(BRAND_CONFIG.assets.icon512),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: BRAND_CONFIG.contactEmail,
      },
    ],
  };
}

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND_CONFIG.name,
    url: buildCanonicalUrl("/"),
    description: BRAND_CONFIG.description,
  };
}

export function buildWebApplicationSchema(options: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: options.name,
    description: options.description,
    url: buildCanonicalUrl(options.path),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: {
      "@type": "Organization",
      name: BRAND_CONFIG.name,
      url: buildCanonicalUrl("/"),
    },
  };
}

export function buildBreadcrumbSchema(items: readonly BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: buildCanonicalUrl(item.href),
    })),
  };
}

export interface CollectionPageItem {
  name: string;
  href: string;
}

/** CollectionPage whose mainEntity is an ItemList of every listed page. */
export function buildCollectionPageSchema(options: {
  name: string;
  description: string;
  path: string;
  items: readonly CollectionPageItem[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: options.name,
    description: options.description,
    url: buildCanonicalUrl(options.path),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: options.items.length,
      itemListElement: options.items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: buildCanonicalUrl(item.href),
      })),
    },
  };
}

export function buildArticleSchema(options: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified?: string;
  imagePath?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: options.headline,
    description: options.description,
    mainEntityOfPage: buildCanonicalUrl(options.path),
    datePublished: options.datePublished,
    dateModified: options.dateModified ?? options.datePublished,
    image: buildCanonicalUrl(
      options.imagePath ?? BRAND_CONFIG.assets.defaultOgImage,
    ),
    author: {
      "@type": "Organization",
      name: BRAND_CONFIG.name,
      url: buildCanonicalUrl("/"),
    },
    publisher: {
      "@type": "Organization",
      name: BRAND_CONFIG.name,
      url: buildCanonicalUrl("/"),
      logo: {
        "@type": "ImageObject",
        url: buildCanonicalUrl(BRAND_CONFIG.assets.icon512),
      },
    },
  };
}

export function buildFaqSchema(faqs: readonly FaqEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
