import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildCanonicalUrl } from "@/lib/seo/metadata";

export interface FaqEntry {
  question: string;
  answer: string;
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

