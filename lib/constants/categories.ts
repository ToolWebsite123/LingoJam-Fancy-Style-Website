import type { StyleCategoryMeta } from "@/types/style";

/**
 * PRD v1.7 Section 3.5 — Complete registry-backed generator categories.
 * Counts are computed dynamically from the central TEXT_STYLES registry (never hardcoded).
 */
export const STYLE_CATEGORIES: readonly StyleCategoryMeta[] = [
  {
    id: "all",
    label: "All Styles",
    description: "All available Unicode text styles.",
  },
  {
    id: "popular",
    label: "Popular",
    description: "The 15 most widely used styles for bios, posts, and usernames.",
  },
  {
    id: "bold",
    label: "Bold",
    description: "Heavyweight serif, sans-serif, italic, and Fraktur bold styles.",
  },
  {
    id: "italic",
    label: "Italic",
    description: "Slanted serif, sans-serif, and bold italic Unicode text.",
  },
  {
    id: "cursive",
    label: "Cursive",
    description: "Flowing handwriting-inspired Unicode letterforms.",
  },
  {
    id: "script",
    label: "Script",
    description: "Calligraphy Mathematical Script and sparkle script styles.",
  },
  {
    id: "gothic",
    label: "Gothic",
    description: "Blackletter, Fraktur, and double-struck dramatic styles.",
  },
  {
    id: "blackletter",
    label: "Blackletter",
    description: "Classic Old-English Fraktur and Bold Fraktur letterforms.",
  },
  {
    id: "bubble",
    label: "Bubble",
    description: "Enclosed circular, parenthesized, and squared characters.",
  },
  {
    id: "small-text",
    label: "Small Text",
    description: "Compact small caps, superscript, subscript, and tiny styles.",
  },
  {
    id: "superscript",
    label: "Superscript",
    description: "Raised miniature Unicode letters, digits, and tiny text.",
  },
  {
    id: "subscript",
    label: "Subscript",
    description: "Lowered Unicode subscript digits and letters.",
  },
  {
    id: "double-struck",
    label: "Double Struck",
    description: "Outlined blackboard-bold Unicode characters for letters and digits.",
  },
  {
    id: "monospace",
    label: "Monospace",
    description: "Fixed-width typewriter Unicode letters and digits.",
  },
  {
    id: "vaporwave",
    label: "Vaporwave",
    description: "Wide-spaced aesthetic fullwidth retro typography.",
  },
  {
    id: "glitch",
    label: "Glitch",
    description: "Distorted combining-mark glitch effects capped safely at <= 10 marks.",
  },
  {
    id: "zalgo",
    label: "Zalgo",
    description: "Stacked creepy Zalgo combining marks capped safely at <= 10 marks.",
  },
  {
    id: "special",
    label: "Special",
    description: "Upside down, mirror, reversed, clean sans, and specialty styles.",
  },
  {
    id: "decorative",
    label: "Decorative",
    description: "Framed styles with stars, hearts, brackets, flowers, arrows, and crowns.",
  },
  {
    id: "symbols",
    label: "Symbols",
    description: "Ornate gaming and aesthetic symbol wrappers that preserve non-Latin text.",
  },
] as const;

/**
 * Curated pill-tab category IDs displayed above the generator style grid.
 * Exposes all Phase A Unicode style families directly in 1 click.
 */
export const GENERATOR_CATEGORY_TAB_IDS = [
  "all",
  "popular",
  "bold",
  "italic",
  "cursive",
  "gothic",
  "bubble",
  "small-text",
  "superscript",
  "subscript",
  "double-struck",
  "monospace",
  "vaporwave",
  "glitch",
  "zalgo",
  "decorative",
  "symbols",
] as const;

export const GENERATOR_CATEGORY_TABS: readonly StyleCategoryMeta[] =
  GENERATOR_CATEGORY_TAB_IDS.map((id) => {
    const match = STYLE_CATEGORIES.find((cat) => cat.id === id);
    if (!match) {
      throw new Error(`Missing category metadata for "${id}"`);
    }
    return match;
  });
