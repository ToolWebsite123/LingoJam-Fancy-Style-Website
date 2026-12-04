export type DevelopmentPhase = 1 | 2 | 3 | 4 | 5 | 6;

export type ToolRegistryCategory =
  | "Main Generator"
  | "Font Styles"
  | "Text Styles"
  | "Symbols"
  | "Social Media"
  | "Special Styles"
  | "Gaming"
  | "Translators";

export type NavigationSectionId =
  | "home"
  | "font-generator"
  | "text-styles"
  | "social-media"
  | "gaming-names"
  | "text-translators"
  | "blog";

/**
 * PRD Section 10.8 — Authoritative Master Tool Registry entry.
 * Drives public routes, navigation visibility, sitemaps, and future search index.
 */
export interface ToolRegistryEntry {
  id: string;
  name: string;
  /** Canonical root-level URL (e.g., "/" or "/cursive-font-generator") */
  url: string;
  category: ToolRegistryCategory;
  primaryKeyword: string;
  /** Section 19 phase number (Phase 2 = MVP Launch, Phases 3-5 = Post-Launch) */
  phase: DevelopmentPhase;
  /** Only true once the route is fully built, tested, and ready to publish */
  isLive: boolean;
  /** Optional navigation section grouping */
  navSection: NavigationSectionId;
  /** Short description for internal links and future discovery cards */
  shortDescription: string;
}

export interface GeneratorLimits {
  readonly maxInputLength: number;
  readonly maxCombiningMarksPerChar: number;
}

export interface CopyResult {
  ok: boolean;
  method: "clipboard-api" | "exec-command-fallback" | "unsupported";
  errorMessage?: string;
}

