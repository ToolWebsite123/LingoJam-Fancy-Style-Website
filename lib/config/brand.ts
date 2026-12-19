/**
 * CENTRAL BRAND CONFIGURATION — derived from lib/site-config.ts, the single
 * source of truth for brand name, domain, contact email, and social links.
 * Edit identity values there, never here.
 */
import {
  BRAND_DISPLAY_NAME,
  BRAND_NAME,
  CONTACT_EMAIL,
  SITE_URL,
} from "@/lib/site-config";

const resolvedName = BRAND_DISPLAY_NAME;
const resolvedSiteUrl = SITE_URL;
const resolvedContactEmail = CONTACT_EMAIL;

export const BRAND_CONFIG = {
  /** Approved primary brand name */
  name: resolvedName,
  /** Placeholder until Max gives the new brand name (see site-config) */
  isPlaceholderBrand: true,
  /** Short product descriptor */
  shortName: BRAND_NAME,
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
    faviconIco: "/favicon.ico?v=20261219",
    iconSvg: "/icons/logo-mark.svg?v=20261219",
    icon192: "/icons/icon-192.png?v=20261219",
    icon512: "/icons/icon-512.png?v=20261219",
    appleTouchIcon: "/icons/apple-touch-icon.png?v=20261219",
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
