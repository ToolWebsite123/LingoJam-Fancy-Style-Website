import type {
  NavigationSectionId,
  ToolRegistryEntry,
} from "@/types/generator";
import { BRAND_NAME, TEXT_STYLE_COUNT } from "@/lib/site-config";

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
    name: `${BRAND_NAME} Home`,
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
      `Transform normal text into ${TEXT_STYLE_COUNT} stylish Unicode fonts instantly in your browser.`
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
    name: "Gothic & Old English Font Generator",
    url: "/gothic-font-generator",
    category: "Font Styles",
    primaryKeyword: "gothic font generator",
    phase: 2,
    isLive: true,
    navSection: "font-generator",
    shortDescription: "Turn letters into Gothic Fraktur and old english text blackletter Unicode characters.",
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
    name: "Upside Down Text Generator",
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
    name: "Fancy Symbols Generator",
    url: "/fancy-symbols",
    category: "Symbols",
    primaryKeyword: "fancy symbols",
    phase: 2,
    isLive: true,
    navSection: "text-styles",
    shortDescription: "Copy hearts, stars, arrows, crowns, and aesthetic Unicode symbols in one click.",
  },
  {
    id: "instagram-fonts",
    name: "Instagram Font Generator",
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
    name: "Discord Font Generator",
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
    name: "Zalgo & Glitch Text Generator",
    url: "/zalgo-text-generator",
    category: "Special Styles",
    primaryKeyword: "zalgo text generator",
    phase: 3,
    isLive: true,
    navSection: "text-styles",
    shortDescription: "Create spooky Zalgo and glitch combining-mark text with Light, Medium, and Crazy intensity.",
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
    name: "Mirror & Reverse Text Generator",
    url: "/mirror-text-generator",
    category: "Text Styles",
    primaryKeyword: "mirror text generator",
    phase: 3,
    isLive: true,
    navSection: "text-styles",
    shortDescription: "Reverse letters, reverse words, or mirror text with flipped Unicode characters.",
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
    id: "tiktok-fonts",
    name: "TikTok Font Generator",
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
    name: "WhatsApp Font Generator",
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
    name: "Facebook Font Generator",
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
    name: "X Font Generator",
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
    name: "PUBG & BGMI Stylish Name Generator",
    url: "/pubg-stylish-name",
    category: "Gaming",
    primaryKeyword: "pubg stylish name",
    phase: 4,
    isLive: true,
    navSection: "gaming-names",
    shortDescription: "Generate bold and symbol-framed player names for PUBG Mobile and BGMI.",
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
    id: "text-repeater",
    name: "Text Repeater Generator",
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
    name: "Custom Style Generator",
    url: "/custom-style-builder",
    category: "Font Styles",
    primaryKeyword: "custom fancy text builder",
    phase: 5,
    isLive: true,
    navSection: "font-generator",
    shortDescription:
      "144 custom style presets from 36 alphabets, plus frames, symbols and word mixing.",
  },
  // Part B — Urdu stylish text + multi-platform Bio Builder (Live)
  {
    id: "urdu-stylish-text",
    name: "Urdu Stylish Text Generator",
    url: "/urdu-stylish-text",
    category: "Text Styles",
    primaryKeyword: "urdu stylish text",
    phase: 6,
    isLive: true,
    navSection: "text-styles",
    shortDescription:
      "Decorate Urdu names and phrases with kashida stretching, frames and Islamic ornaments in an RTL editor.",
  },
  {
    id: "bio-builder",
    name: "Bio Builder",
    url: "/bio-builder",
    category: "Social Media",
    primaryKeyword: "bio builder",
    phase: 6,
    isLive: true,
    navSection: "social-media",
    shortDescription:
      "Build a fancy bio line by line for Instagram, TikTok, Free Fire and more, with live preview and character counters.",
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
  { label: "Terms of Use", url: "/terms" },
  { label: "Disclaimer", url: "/disclaimer" },
  { label: "Accessibility", url: "/accessibility" },
];

export function getLiveTools(): ToolRegistryEntry[] {
  return MASTER_TOOL_REGISTRY.filter((tool) => tool.isLive);
}

/**
 * True number of live tools. The registry also contains the home page
 * (url "/"), which is not a tool, so it is excluded — that home entry is
 * why a naive registry/category sum reads one higher than the tool count.
 * Internal/tests only — the count is not displayed in the UI.
 */
export const TOOL_COUNT = MASTER_TOOL_REGISTRY.filter(
  (tool) => tool.isLive && tool.url !== "/",
).length;

/** Live tools grouped by nav section (home excluded), in nav order. */
export interface ToolSection {
  id: NavigationSectionId;
  label: string;
  tools: ToolRegistryEntry[];
}

export function getToolSections(): ToolSection[] {
  return NAVIGATION_ORDER.filter((id) => id !== "home" && id !== "blog")
    .map((id) => ({
      id,
      label: NAVIGATION_SECTION_LABELS[id],
      tools: getLiveToolsBySection(id),
    }))
    .filter((section) => section.tools.length > 0);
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

