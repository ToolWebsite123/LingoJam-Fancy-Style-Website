import type { ConcreteStyleCategoryId, StyleCategoryId, StyleCategoryMeta } from "@/types/style";

/**
 * Organized generator style categories (11 registry categories + dynamic Favorites = 12 total).
 * Counts are computed dynamically from the central TEXT_STYLES registry (never hardcoded).
 */
export const STYLE_CATEGORIES: readonly StyleCategoryMeta[] = [
  {
    id: "all",
    label: "All Styles",
    description: "Browse the complete collection of Unicode text transformations.",
  },
  {
    id: "popular",
    label: "Popular",
    description: "The most widely used styles for bios, posts, and usernames.",
  },
  {
    id: "bold-italic",
    label: "Bold & Italic",
    description: "Serif, sans-serif, bold italic, clean sans, and lined emphasis styles.",
  },
  {
    id: "cursive-script",
    label: "Cursive & Script",
    description: "Flowing calligraphy script, bold cursive, swash, and sparkle script styles.",
  },
  {
    id: "gothic-medieval",
    label: "Gothic & Medieval",
    description: "Blackletter, Fraktur, Bold Gothic, Double-Struck, and Nordic Runic styles.",
  },
  {
    id: "bubble-circle",
    label: "Bubble & Circle",
    description: "Circled, negative circled, parenthesized, squared, enclosed, and regional styles.",
  },
  {
    id: "small-text",
    label: "Small Text",
    description: "Small caps, uniform small text, tiny text, superscript, and subscript styles.",
  },
  {
    id: "aesthetic",
    label: "Aesthetic",
    description: "Vaporwave, fullwidth, monospace, spaced, underline, strike, and specialty styles.",
  },
  {
    id: "decorative",
    label: "Decorative",
    description: "Hearts, stars, flowers, crowns, bows, line decorations, and expressive frames.",
  },
  {
    id: "symbols-borders",
    label: "Symbols & Borders",
    description: "Ornate wings, brackets, ribbons, and borders that preserve all languages.",
  },
  {
    id: "gaming-names",
    label: "Gaming Names",
    description: "Royal frames, warrior tags and clan-ready wrappers for Free Fire, PUBG and BGMI names.",
  },
  {
    id: "glitch-zalgo",
    label: "Glitch & Zalgo",
    description: "Zalgo, glitch, combining marks, cursed gothic, and flipped distortion effects.",
  },
] as const;

/**
 * Ordered registry category IDs shown in the desktop sidebar and mobile/tablet strip.
 * (The UI inserts the dynamic "Favorites" filter right after "Popular".)
 */
export const GENERATOR_CATEGORY_TAB_IDS = [
  "all",
  "popular",
  "bold-italic",
  "cursive-script",
  "gothic-medieval",
  "bubble-circle",
  "small-text",
  "aesthetic",
  "decorative",
  "symbols-borders",
  "glitch-zalgo",
  "gaming-names",
] as const;

export const GENERATOR_CATEGORY_TABS: readonly StyleCategoryMeta[] =
  GENERATOR_CATEGORY_TAB_IDS.map((id) => {
    const match = STYLE_CATEGORIES.find((cat) => cat.id === id);
    if (!match) {
      throw new Error(`Missing category metadata for "${id}"`);
    }
    return match;
  });

/**
 * Concise, user-friendly category labels displayed on style cards/rows
 * and matched by the instant Style Search filter.
 */
export const STYLE_CATEGORY_BADGE_LABELS: Readonly<
  Record<ConcreteStyleCategoryId, string>
> = {
  popular: "Popular",
  "bold-italic": "Bold & Italic",
  "cursive-script": "Cursive",
  "gothic-medieval": "Gothic",
  "bubble-circle": "Bubble",
  "small-text": "Small Text",
  aesthetic: "Aesthetic",
  decorative: "Cute & Decorative",
  "symbols-borders": "Symbols",
  "glitch-zalgo": "Glitch & Zalgo",
  "gaming-names": "Gaming Names",
};

export function getStyleCategoryLabel(category: ConcreteStyleCategoryId): string {
  return STYLE_CATEGORY_BADGE_LABELS[category];
}

/**
 * Curated top-level category filter pills for the Generated Styles section.
 * Maps directly onto existing registry categories without duplicating any styles.
 */
export const GENERATED_STYLES_FILTER_PILLS: readonly {
  id: StyleCategoryId | "favorites" | "recent" | "safe";
  label: string;
}[] = [
  { id: "all", label: "All Styles" },
  { id: "popular", label: "Popular" },
  { id: "gaming-names", label: "Gaming Names" },
  { id: "favorites", label: "Favorites" },
  { id: "recent", label: "Recently Copied" },
  { id: "safe", label: "Safe styles ✓" },
  { id: "bold-italic", label: "Bold & Italic" },
  { id: "cursive-script", label: "Cursive" },
  { id: "gothic-medieval", label: "Gothic" },
  { id: "decorative", label: "Cute & Decorative" },
  { id: "small-text", label: "Small Text" },
  { id: "symbols-borders", label: "Symbols" },
  { id: "glitch-zalgo", label: "Glitch & Zalgo" },
] as const;
