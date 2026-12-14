import type {
  NavigationSectionId,
  ToolRegistryEntry,
} from "@/types/generator";
import { TEXT_STYLES } from "@/lib/unicode/registry";

/**
 * PRD Section 10.8 — Authoritative Master Tool Registry.
 *
 * Rules:
 * 1. Single source of truth for every canonical tool route and phase.
 * 2. Every tool URL is root-level (route groups never appear in public URLs).
 * 3. No duplicate canonical URLs or competing primary keywords.
 * 4. Navigation, sitemap, and internal links must only expose entries with isLive === true.
 * 5. Never set isLive to true until the route is fully implemented and tested in its phase.
 */
export const MASTER_TOOL_REGISTRY: readonly ToolRegistryEntry[] = [
  // Phase 2 (MVP Launch) — Clean Homepage Hub + Dedicated Full Fancy Text Generator
  {
    id: "main-fancy-text-generator",
    name: "LingoJam Home",
    url: "/",
    category: "Main Generator",
    primaryKeyword: "creative text tools",
    phase: 2,
    isLive: true,
    navSection: "home",
    shortDescription:
      "Discover simple tools to transform, customize, and enhance your text effortlessly.",
  },
  {
    id: "fancy-text-generator",
    name: "Fancy Text Generator",
    url: "/fancy-text-generator",
    category: "Font Styles",
    primaryKeyword: "fancy text generator",
    phase: 2,
    isLive: true,
    navSection: "font-generator",
    shortDescription:
      `Transform normal text into ${TEXT_STYLES.length} stylish Unicode fonts instantly in your browser.`
  },
  {
    id: "cursive-font-generator",
    name: "Cursive Font Generator",
    url: "/cursive-font-generator",
    category: "Font Styles",
    primaryKeyword: "cursive font generator",
    phase: 2,
    isLive: true,
    navSection: "font-generator",
    shortDescription: "Generate flowing script and handwriting-style Unicode text.",
  },
  {
    id: "bold-font-generator",
    name: "Bold Font Generator",
    url: "/bold-font-generator",
    category: "Font Styles",
    primaryKeyword: "bold font generator",
    phase: 2,
    isLive: true,
    navSection: "font-generator",
    shortDescription: "Convert text into bold serif, sans-serif, and Fraktur Unicode styles.",
  },
  {
    id: "italic-font-generator",
    name: "Italic Font Generator",
    url: "/italic-font-generator",
    category: "Font Styles",
    primaryKeyword: "italic font generator",
    phase: 2,
    isLive: true,
    navSection: "font-generator",
    shortDescription: "Create slanted italic and bold-italic Unicode text for posts and bios.",
  },
  {
    id: "gothic-font-generator",
    name: "Gothic Font Generator",
    url: "/gothic-font-generator",
    category: "Font Styles",
    primaryKeyword: "gothic font generator",
    phase: 2,
    isLive: true,
    navSection: "font-generator",
    shortDescription: "Turn letters into Fraktur, blackletter, and gothic Unicode characters.",
  },
  {
    id: "bubble-text-generator",
    name: "Bubble Text Generator",
    url: "/bubble-text-generator",
    category: "Font Styles",
    primaryKeyword: "bubble text generator",
    phase: 2,
    isLive: true,
    navSection: "font-generator",
    shortDescription: "Wrap characters in circles, dark bubbles, parentheses, and squares.",
  },
  {
    id: "small-text-generator",
    name: "Small Text Generator",
    url: "/small-text-generator",
    category: "Font Styles",
    primaryKeyword: "small text generator",
    phase: 2,
    isLive: true,
    navSection: "font-generator",
    shortDescription: "Shrink text into superscript, subscript, and compact tiny characters.",
  },
  {
    id: "upside-down-text",
    name: "Upside Down Text",
    url: "/upside-down-text",
    category: "Text Styles",
    primaryKeyword: "upside down text",
    phase: 2,
    isLive: true,
    navSection: "text-styles",
    shortDescription: "Flip letters upside down and reverse order for playful messages.",
  },
  {
    id: "fancy-symbols",
    name: "Fancy Symbols",
    url: "/fancy-symbols",
    category: "Symbols",
    primaryKeyword: "fancy symbols",
    phase: 2,
    isLive: true,
    navSection: "text-styles",
    shortDescription: "Frame any name or phrase with aesthetic Unicode symbols and borders.",
  },
  {
    id: "instagram-fonts",
    name: "Instagram Fonts",
    url: "/instagram-fonts",
    category: "Social Media",
    primaryKeyword: "instagram fonts",
    phase: 2,
    isLive: true,
    navSection: "social-media",
    shortDescription: "Copy-and-paste Unicode styles tailored for Instagram bios and captions.",
  },
  {
    id: "discord-fonts",
    name: "Discord Fonts",
    url: "/discord-fonts",
    category: "Social Media",
    primaryKeyword: "discord fonts",
    phase: 2,
    isLive: true,
    navSection: "social-media",
    shortDescription: "Style Discord nicknames, server channels, and profile bios with Unicode.",
  },

  // Phase 3 — Post-Launch Core Enhancements (Live)
  {
    id: "small-caps-generator",
    name: "Small Caps Generator",
    url: "/small-caps-generator",
    category: "Font Styles",
    primaryKeyword: "small caps generator",
    phase: 3,
    isLive: true,
    navSection: "font-generator",
    shortDescription: "Convert lowercase text into crisp small capital Unicode letters.",
  },
  {
    id: "zalgo-text-generator",
    name: "Zalgo Text Generator",
    url: "/zalgo-text-generator",
    category: "Special Styles",
    primaryKeyword: "zalgo text generator",
    phase: 3,
    isLive: true,
    navSection: "text-styles",
    shortDescription: "Create spooky stacked combining-mark text with safe mark limits.",
  },
  {
    id: "glitch-text-generator",
    name: "Glitch Text Generator",
    url: "/glitch-text-generator",
    category: "Special Styles",
    primaryKeyword: "glitch text generator",
    phase: 3,
    isLive: true,
    navSection: "text-styles",
    shortDescription: "Generate distorted glitch effects using controlled Unicode marks.",
  },
  {
    id: "vaporwave-text-generator",
    name: "Vaporwave Text Generator",
    url: "/vaporwave-text-generator",
    category: "Special Styles",
    primaryKeyword: "vaporwave text generator",
    phase: 3,
    isLive: true,
    navSection: "text-styles",
    shortDescription: "Transform text into wide aesthetic fullwidth vaporwave spacing.",
  },
  {
    id: "monospace-font-generator",
    name: "Monospace Font Generator",
    url: "/monospace-font-generator",
    category: "Font Styles",
    primaryKeyword: "monospace font generator",
    phase: 3,
    isLive: true,
    navSection: "font-generator",
    shortDescription: "Turn normal text into clean fixed-width typewriter Unicode glyphs.",
  },
  {
    id: "mirror-text-generator",
    name: "Mirror Text Generator",
    url: "/mirror-text-generator",
    category: "Text Styles",
    primaryKeyword: "mirror text generator",
    phase: 3,
    isLive: true,
    navSection: "text-styles",
    shortDescription: "Create horizontally mirrored Unicode text approximations.",
  },
  {
    id: "decorated-text-generator",
    name: "Decorated Text Generator",
    url: "/decorated-text-generator",
    category: "Text Styles",
    primaryKeyword: "decorated text generator",
    phase: 3,
    isLive: true,
    navSection: "text-styles",
    shortDescription: "Add stars, hearts, crowns, brackets, and floral borders around text.",
  },

  // Phase 4 — Platform & Gaming Tools (Live)
  {
    id: "instagram-bio-fonts",
    name: "Instagram Bio Fonts",
    url: "/instagram-bio-fonts",
    category: "Social Media",
    primaryKeyword: "instagram bio fonts",
    phase: 4,
    isLive: true,
    navSection: "social-media",
    shortDescription: "Curated Unicode styles built for clean Instagram bio layouts.",
  },
  {
    id: "tiktok-fonts",
    name: "TikTok Fonts",
    url: "/tiktok-fonts",
    category: "Social Media",
    primaryKeyword: "tiktok fonts",
    phase: 4,
    isLive: true,
    navSection: "social-media",
    shortDescription: "Stylish Unicode fonts for TikTok usernames, bios, and comments.",
  },
  {
    id: "whatsapp-fonts",
    name: "WhatsApp Fonts",
    url: "/whatsapp-fonts",
    category: "Social Media",
    primaryKeyword: "whatsapp fonts",
    phase: 4,
    isLive: true,
    navSection: "social-media",
    shortDescription: "Fancy Unicode styles for WhatsApp chats, statuses, and about lines.",
  },
  {
    id: "facebook-fonts",
    name: "Facebook Fonts",
    url: "/facebook-fonts",
    category: "Social Media",
    primaryKeyword: "facebook fonts",
    phase: 4,
    isLive: true,
    navSection: "social-media",
    shortDescription: "Eye-catching Unicode typography for Facebook posts and profiles.",
  },
  {
    id: "x-fonts",
    name: "X Fonts",
    url: "/x-fonts",
    category: "Social Media",
    primaryKeyword: "x fonts",
    phase: 4,
    isLive: true,
    navSection: "social-media",
    shortDescription: "Clean Unicode fonts for X display names, bios, and posts.",
  },
  {
    id: "free-fire-stylish-name",
    name: "Free Fire Stylish Name Generator",
    url: "/free-fire-stylish-name",
    category: "Gaming",
    primaryKeyword: "free fire stylish name",
    phase: 4,
    isLive: true,
    navSection: "gaming-names",
    shortDescription: "Create decorated nicknames and clan tags for Free Fire profiles.",
  },
  {
    id: "pubg-stylish-name",
    name: "PUBG Stylish Name Generator",
    url: "/pubg-stylish-name",
    category: "Gaming",
    primaryKeyword: "pubg stylish name",
    phase: 4,
    isLive: true,
    navSection: "gaming-names",
    shortDescription: "Generate bold and symbol-framed player names for PUBG.",
  },
  {
    id: "bgmi-stylish-name",
    name: "BGMI Stylish Name Generator",
    url: "/bgmi-stylish-name",
    category: "Gaming",
    primaryKeyword: "bgmi stylish name",
    phase: 4,
    isLive: true,
    navSection: "gaming-names",
    shortDescription: "Build stylish in-game names and squad tags for BGMI.",
  },
  {
    id: "roblox-username-generator",
    name: "Roblox Username Generator",
    url: "/roblox-username-generator",
    category: "Gaming",
    primaryKeyword: "roblox username generator",
    phase: 4,
    isLive: true,
    navSection: "gaming-names",
    shortDescription: "Create display name ideas and stylish profiles for Roblox.",
  },
  {
    id: "gaming-name-generator",
    name: "Gaming Nickname Generator",
    url: "/gaming-name-generator",
    category: "Gaming",
    primaryKeyword: "gaming nickname generator",
    phase: 4,
    isLive: true,
    navSection: "gaming-names",
    shortDescription: "Generate creative gaming handles with prefixes, suffixes, and symbols.",
  },
  {
    id: "clan-name-generator",
    name: "Clan Name Generator",
    url: "/clan-name-generator",
    category: "Gaming",
    primaryKeyword: "clan name generator",
    phase: 4,
    isLive: true,
    navSection: "gaming-names",
    shortDescription: "Design memorable clan tags and guild names with Unicode framing.",
  },

  // Phase 5 — Translators & Converters (Live)
  {
    id: "morse-code-translator",
    name: "Morse Code Translator",
    url: "/morse-code-translator",
    category: "Translators",
    primaryKeyword: "morse code translator",
    phase: 5,
    isLive: true,
    navSection: "text-translators",
    shortDescription: "Translate plain text into International Morse Code and back.",
  },
  {
    id: "pig-latin-translator",
    name: "Pig Latin Translator",
    url: "/pig-latin-translator",
    category: "Translators",
    primaryKeyword: "pig latin translator",
    phase: 5,
    isLive: true,
    navSection: "text-translators",
    shortDescription: "Convert English words and sentences into Pig Latin instantly.",
  },
  {
    id: "old-english-text-generator",
    name: "Old English Style Converter",
    url: "/old-english-text-generator",
    category: "Translators",
    primaryKeyword: "old english text generator",
    phase: 5,
    isLive: true,
    navSection: "text-translators",
    shortDescription:
      "Convert Latin letters into Gothic/Blackletter visual Unicode characters (not Anglo-Saxon language translation).",
  },
  {
    id: "text-reverser",
    name: "Text Reverser",
    url: "/text-reverser",
    category: "Translators",
    primaryKeyword: "reverse text generator",
    phase: 5,
    isLive: true,
    navSection: "text-translators",
    shortDescription: "Reverse entire strings, words, or lines cleanly with Unicode support.",
  },
  {
    id: "binary-text-converter",
    name: "Binary Text Converter",
    url: "/binary-text-converter",
    category: "Translators",
    primaryKeyword: "binary text converter",
    phase: 5,
    isLive: true,
    navSection: "text-translators",
    shortDescription: "Encode UTF-8 text into binary 0s and 1s and decode back to text.",
  },
  {
    id: "unicode-text-converter",
    name: "Unicode Text Converter",
    url: "/unicode-text-converter",
    category: "Translators",
    primaryKeyword: "unicode text converter",
    phase: 5,
    isLive: true,
    navSection: "text-translators",
    shortDescription: "Inspect code points and convert text across Unicode representations.",
  },
  {
    id: "text-repeater",
    name: "Text Repeater",
    url: "/text-repeater",
    category: "Translators",
    primaryKeyword: "text repeater",
    phase: 5,
    isLive: true,
    navSection: "text-translators",
    shortDescription: "Repeat text cleanly with customizable separators and safe caps.",
  },
  {
    id: "custom-style-builder",
    name: "Custom Style Builder",
    url: "/custom-style-builder",
    category: "Text Styles",
    primaryKeyword: "custom fancy text builder",
    phase: 5,
    isLive: true,
    navSection: "text-styles",
    shortDescription:
      "Combine borders, prefixes, suffixes, accent symbols, and Unicode alphabets live.",
  },
  {
    id: "social-bio-previewer",
    name: "Live Social Bio Previewer",
    url: "/social-bio-previewer",
    category: "Social Media",
    primaryKeyword: "social bio previewer",
    phase: 5,
    isLive: true,
    navSection: "social-media",
    shortDescription:
      "Preview fancy Unicode text on Instagram Bio, TikTok Profile, and Gaming ID layouts.",
  },
];

/**
 * PRD Section 2.5 — Main desktop navigation structure.
 * An item is only rendered when at least one live working page exists in that section.
 */
export interface NavigationItem {
  id: NavigationSectionId;
  label: string;
  href: string;
}

const NAVIGATION_SECTION_LABELS: Record<NavigationSectionId, string> = {
  home: "Home",
  "font-generator": "Font Generator",
  "text-styles": "Text Styles",
  "social-media": "Social Media",
  "gaming-names": "Gaming Names",
  "text-translators": "Text Translators",
  blog: "Blog",
};

const NAVIGATION_ORDER: readonly NavigationSectionId[] = [
  "home",
  "font-generator",
  "text-styles",
  "social-media",
  "gaming-names",
  "text-translators",
  "blog",
];

/** Live in Phase 3 now that the first 3 Unicode guides are published (PRD Section 10.7). */
export const IS_BLOG_LIVE = true;

export interface StaticPageEntry {
  label: string;
  url: string;
}

/**
 * PRD Section 10.1 & 19 (Phase 2) — Live indexable static & legal pages.
 * Drives Footer links and /sitemap.xml from one authoritative list.
 */
export const LIVE_STATIC_PAGES: readonly StaticPageEntry[] = [
  { label: "About", url: "/about" },
  { label: "Contact", url: "/contact" },
  { label: "Privacy Policy", url: "/privacy-policy" },
  { label: "Cookie Policy", url: "/cookie-policy" },
  { label: "Terms", url: "/terms" },
  { label: "Disclaimer", url: "/disclaimer" },
  { label: "Accessibility", url: "/accessibility" },
];

export function getLiveTools(): ToolRegistryEntry[] {
  return MASTER_TOOL_REGISTRY.filter((tool) => tool.isLive);
}

export function getToolByUrl(url: string): ToolRegistryEntry | undefined {
  return MASTER_TOOL_REGISTRY.find((tool) => tool.url === url);
}

export function getLiveToolsBySection(
  section: NavigationSectionId,
): ToolRegistryEntry[] {
  return MASTER_TOOL_REGISTRY.filter(
    (tool) => tool.isLive && tool.navSection === section,
  );
}

/**
 * Returns only navigation items backed by at least one live, working page.
 * Guarantees zero dead links or links to unbuilt later-phase sections.
 */
export function getLiveNavigationItems(): NavigationItem[] {
  const items: NavigationItem[] = [];

  for (const sectionId of NAVIGATION_ORDER) {
    if (sectionId === "blog") {
      if (IS_BLOG_LIVE) {
        items.push({
          id: "blog",
          label: NAVIGATION_SECTION_LABELS.blog,
          href: "/blog",
        });
      }
      continue;
    }

    const liveSectionTools = getLiveToolsBySection(sectionId);
    const firstLive = liveSectionTools[0];
    if (firstLive) {
      items.push({
        id: sectionId,
        label: NAVIGATION_SECTION_LABELS[sectionId],
        href: firstLive.url,
      });
    }
  }

  return items;
}

