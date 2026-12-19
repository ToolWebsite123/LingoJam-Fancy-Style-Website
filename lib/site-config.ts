/**
 * CENTRAL SITE CONFIGURATION — single source of truth for brand identity.
 *
 * Change the brand name, contact email, domain, or social profiles HERE only;
 * UI, titles, aria labels, footer, and legal pages read from this module
 * (directly, or via BRAND_CONFIG in lib/config/brand.ts which re-exports
 * these values).
 */

// Short brand/sample word used as default tool input and in compact labels.
// TODO: placeholder — Max has not given the new brand name yet.
export const BRAND_NAME = "LingoJam";

/**
 * Full public brand name (Audit Part 5): logo, footer, copyright,
 * application name, og:site_name, manifest and schema use this so the site
 * is never presented as plain "LingoJam" (lingojam.com). Not-affiliated
 * notes in content/legal stay as written.
 */
export const BRAND_DISPLAY_NAME = "LingoJam Online";

/** Existing public contact email (was already in lib/config/brand.ts). */
export const CONTACT_EMAIL = "hello@lingojam.online";

/** Apex domain, no scheme, no trailing slash. */
export const SITE_DOMAIN = "lingojam.online";

/**
 * Canonical host: www (Max, 19 Dec 2026). The apex and any http:// request
 * 301-redirect to https://www.lingojam.online (see lib/seo/canonical-host.ts
 * and proxy.ts); canonical/OG/sitemap URLs all use the www origin.
 */
export const CANONICAL_HOST = `www.${SITE_DOMAIN}`;

/** Canonical origin with no trailing slash. */
export const SITE_URL = `https://${CANONICAL_HOST}`;

/**
 * Official social profile URLs. Empty string = no profile yet; the footer
 * hides empty entries (and the whole social section when all are empty).
 * Fill in real profile URLs only — never share-intent/search URLs.
 */
export const SOCIAL = {
  facebook: "",
  instagram: "",
  youtube: "",
  pinterest: "",
  x: "",
} as const;

export type SocialNetwork = keyof typeof SOCIAL;

/** Social entries that actually have a profile URL, in display order. */
export function activeSocialLinks(): { network: SocialNetwork; url: string }[] {
  return (Object.entries(SOCIAL) as [SocialNetwork, string][])
    .filter(([, url]) => url.trim().length > 0)
    .map(([network, url]) => ({ network, url: url.trim() }));
}

/**
 * Total styles in the registry (lib/unicode/registry.ts TEXT_STYLES).
 * Kept as a constant so Header/home do not import the full 1,759-style
 * registry (transforms included) into every page's JS bundle — that was
 * the largest bootup/TBT cost in Lighthouse. A unit test asserts this
 * equals TEXT_STYLES.length; update both together.
 */
export const TEXT_STYLE_COUNT = 1759;
