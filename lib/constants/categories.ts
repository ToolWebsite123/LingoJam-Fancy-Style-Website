import type { StyleCategoryMeta } from "@/types/style";

/**
 * PRD Section 3.5 — Official generator style categories in display order.
 * Counts are computed dynamically from the central style registry (never hardcoded).
 */
export const STYLE_CATEGORIES: readonly StyleCategoryMeta[] = [
  {
    id: "all",
    label: "All Styles",
    description: "Browse every available Unicode text style in one place.",
  },
  {
    id: "popular",
    label: "Popular",
    description: "Most widely used fancy fonts for bios, captions, and usernames.",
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
    label: "Small Text",
    description: "Compact small caps, superscript, subscript, and tiny styles.",
  },
  {
    id: "aesthetic",
    label: "Aesthetic",
    description: "Soft, spaced, vaporwave, and curated profile styles.",
  },
  {
    id: "decorative",
    label: "Decorative",
    description: "Framed styles with stars, hearts, brackets, flowers, arrows, and crowns.",
  },
  {
    id: "glitch",
    label: "Glitch",
    description: "Controlled Zalgo and glitch styles capped at 10 combining marks per character.",
  },
  {
    id: "symbols",
    label: "Symbols",
    description: "Ornate gaming and aesthetic symbol wrappers that also preserve non-Latin text.",
  },
  {
    id: "monospace",
    label: "Monospace",
    description: "Clean fixed-width typewriter Unicode typography.",
  },
  {
    id: "special",
    label: "Special",
    description: "Vaporwave, fullwidth, upside down, mirror, and reversed text effects.",
  },
] as const;
