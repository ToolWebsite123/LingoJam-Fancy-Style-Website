/**
 * PRD v1.7 Section 3.5 — Supported generator style categories.
 * "all" represents the "All Styles" view; every concrete style belongs to
 * one primary category and may also appear in additional categories
 * without duplicating canonical tool URLs (PRD Section 10.8 Rule 4).
 */
export type StyleCategoryId =
  | "all"
  | "popular"
  | "bold"
  | "italic"
  | "cursive"
  | "script"
  | "gothic"
  | "blackletter"
  | "bubble"
  | "small-text"
  | "superscript"
  | "subscript"
  | "double-struck"
  | "monospace"
  | "vaporwave"
  | "glitch"
  | "zalgo"
  | "special"
  | "decorative"
  | "symbols";

export type ConcreteStyleCategoryId = Exclude<StyleCategoryId, "all">;

export interface StyleCategoryMeta {
  id: StyleCategoryId;
  label: string;
  description: string;
}

/**
 * PRD Section 4.1 & 12.4 — Reusable central TextStyle interface.
 * Every transformation in the platform is defined once in the central style registry.
 */
export interface TextStyle {
  id: string;
  name: string;
  /** Primary display category for this style */
  category: ConcreteStyleCategoryId;
  /** Additional filter tabs where this style may also appear (never creates duplicate URLs) */
  categories?: ConcreteStyleCategoryId[];
  /** Canonical dedicated landing page slug from the Master Tool Registry, if applicable */
  slug?: string;
  description: string;
  /** Honest compatibility notes — displayed in the (i) info tooltip and dedicated tool pages */
  compatibilityNotes: string;
  /** Pure, synchronous, Unicode-safe transformation function */
  transform: (input: string) => string;
  /** Pre-computed example for unit checks and dedicated tool pages */
  example: string;
  /** Whether the style relies on combining marks (capped at <= 10 per character) */
  usesCombiningMarks?: boolean;
  /** Whether the style preserves non-Latin scripts like Urdu/Arabic by adding borders/symbols */
  supportsNonLatinDecoration?: boolean;
}
