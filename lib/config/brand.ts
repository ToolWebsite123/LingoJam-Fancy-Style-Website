/**
 * CENTRAL BRAND CONFIGURATION — Single Source of Truth (PRD v1.7)
 *
 * All brand text, domain, contact email, tagline, and logo details live here
 * so Header, Footer, Metadata, Sitemap, Manifest, and Schema.org stay synced.
 */

const DEFAULT_BRAND_NAME = "LingoJam";
const DEFAULT_SITE_URL = "https://lingojam.online";
const DEFAULT_CONTACT_EMAIL = "hello@lingojam.online";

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
  /** Approved primary brand name */
  name: resolvedName,
  /** Final brand approved per PRD v1.7 */
  isPlaceholderBrand: false,
  /** Short product descriptor */
  shortName: resolvedName,
  tagline: "Modern Fancy Text Generator & Unicode Typography Studio",
  description:
    "Transform ordinary text into beautiful Unicode fonts and stylish copy-paste text for Instagram, TikTok, Discord, gaming, and more.",
  /** Canonical origin with no trailing slash */
  siteUrl: resolvedSiteUrl,
  /** Public contact email (displayed on /contact) */
  contactEmail: resolvedContactEmail,
  /** Core brand tokens (Maroon, Soft Pink & White identity) */
  themeColor: "#800F3A",
  backgroundColor: "#FFFFFF",
  accentColor: "#800F3A",
  /** Logo mark settings */
  logo: {
    monogram: "LJ",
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
  /** Sample input phrases */
  sampleTexts: [
    "Your Name",
    "Aesthetic Bio 2026 ✨",
    "Hello World 123",
    "Gaming Legend ★",
  ] as const,
} as const;

export type BrandConfig = typeof BRAND_CONFIG;
