import type { StyleCategoryMeta } from "@/types/style";

/**
 * PRD v1.3 Section 3.5 — Official generator category tabs in one scrollable row.
 * Counts are computed dynamically from the central style registry (never hardcoded).
 */
export const STYLE_CATEGORIES: readonly StyleCategoryMeta[] = [
  {
    id: "all",
    label: "All",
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
    description: "Flowing script and handwriting-inspired Unicode letterforms.",
  },
  {
    id: "gothic",
    label: "Gothic",
    description: "Blackletter, Fraktur, and double-struck dramatic styles.",
  },
  {
    id: "bubble",
    label: "Bubble",
    description: "Enclosed circular, parenthesized, and squared characters.",
  },
  {
    id: "small-text",
    label: "Small",
    description: "Compact small caps, superscript, subscript, and tiny styles.",
  },
  {
    id: "decorative",
    label: "Decorative",
    description: "Framed styles with stars, hearts, brackets, flowers, arrows, and crowns.",
  },
  {
    id: "special",
    label: "Special",
    description: "Monospace, vaporwave, fullwidth, glitch, zalgo, upside down, mirror, and reversed styles.",
  },
  {
    id: "symbols",
    label: "Symbols",
    description: "Ornate gaming and aesthetic symbol wrappers that preserve non-Latin text.",
  },
] as const;
