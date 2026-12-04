/**
 * CENTRAL BRAND CONFIGURATION — Single Source of Truth
 *
 * Update the brand name, domain, contact email, tagline, and logo details
 * here to update the entire site (Header, Footer, Metadata, Sitemap,
 * Web Manifest, and Schema.org structured data) in one place.
 *
 * NOTE: "NovaText" is a temporary placeholder. Per PRD v1.2 (Section 22 #41),
 * the final brand name and logo must be approved before Phase 1 is closed.
 */

const DEFAULT_BRAND_NAME = "NovaText";
const DEFAULT_SITE_URL = "http://localhost:3000";
const DEFAULT_CONTACT_EMAIL = "hello@example.com";

function normalizeSiteUrl(rawUrl: string | undefined): string {
  const candidate = rawUrl?.trim();
  if (!candidate) {
    return DEFAULT_SITE_URL;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return DEFAULT_SITE_URL;
    }
    return parsed.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

function sanitizeText(raw: string | undefined, fallback: string): string {
  const value = raw?.trim();
  return value && value.length > 0 ? value : fallback;
}

const resolvedName = sanitizeText(
  process.env.NEXT_PUBLIC_BRAND_NAME,
  DEFAULT_BRAND_NAME,
);
const resolvedSiteUrl = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
const resolvedContactEmail = sanitizeText(
  process.env.NEXT_PUBLIC_CONTACT_EMAIL,
  DEFAULT_CONTACT_EMAIL,
);

export const BRAND_CONFIG = {
  /** Primary brand name (placeholder until approved before Phase 1 completion) */
  name: resolvedName,
  /** Indicates whether the working placeholder brand is still active */
  isPlaceholderBrand: resolvedName === DEFAULT_BRAND_NAME,
  /** Short product descriptor */
  shortName: resolvedName,
  tagline: "Modern Fancy Text Generator & Unicode Typography Studio",
  description:
    "Transform your normal text into beautiful fancy, aesthetic and Unicode styles instantly. Copy with one click for Instagram, Discord, TikTok, WhatsApp and gaming profiles.",
  /** Canonical origin with no trailing slash */
  siteUrl: resolvedSiteUrl,
  /** Public contact email (displayed on /contact in Phase 2+) */
  contactEmail: resolvedContactEmail,
  /** PRD Section 2.2 core brand tokens */
  themeColor: "#0B1020",
  backgroundColor: "#0B1020",
  accentColor: "#8B5CF6",
  /** Logo mark settings (single place to update wordmark and accessible text) */
  logo: {
    monogram: resolvedName.slice(0, 2).toUpperCase(),
    ariaLabel: `${resolvedName} — Home`,
    alt: `${resolvedName} logo`,
  },
  /** Open Graph and app icon asset paths */
  assets: {
    faviconIco: "/favicon.ico",
    iconSvg: "/icons/logo-mark.svg",
    icon192: "/icons/icon-192.png",
    icon512: "/icons/icon-512.png",
    appleTouchIcon: "/icons/apple-touch-icon.png",
    defaultOgImage: "/og/default.png",
    manifest: "/manifest.webmanifest",
  },
  /** Example input strings for the "Example" button in the generator */
  sampleTexts: [
    "Create stylish text!",
    "Aesthetic Bio 2026 ✨",
    "Hello World 123",
    "Gaming Legend ★",
  ] as const,
} as const;

export type BrandConfig = typeof BRAND_CONFIG;

