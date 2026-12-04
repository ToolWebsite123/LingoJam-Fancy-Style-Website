import {
  toAestheticSpaced,
  toBold,
  toBoldFraktur,
  toBoldItalic,
  toBoldSans,
  toBoldScript,
  toBubble,
  toCursiveAesthetic,
  toDoubleStruck,
  toFraktur,
  toFullwidth,
  toGlitch,
  toItalic,
  toMirrorText,
  toMonospace,
  toNegativeCircle,
  toNegativeSquared,
  toParenthesized,
  toReversedText,
  toSansBoldItalic,
  toSansItalic,
  toSansSerif,
  toScript,
  toSmallCaps,
  toSquared,
  toSubscript,
  toSuperscript,
  toTinyText,
  toUpsideDown,
  toVaporwave,
  toZalgo,
  wrapWithDecoration,
} from "@/lib/unicode/transforms";
import type { StyleCategoryId, TextStyle } from "@/types/style";

const EXAMPLE_INPUT = "Fancy Text";

/** Number of most popular styles shown first before "Show all styles (N)" */
export const INITIAL_POPULAR_DISPLAY_COUNT = 15;

function createStyle(
  config: Omit<TextStyle, "example"> & { exampleInput?: string },
): TextStyle {
  const { exampleInput, ...rest } = config;
  return {
    ...rest,
    example: rest.transform(exampleInput ?? EXAMPLE_INPUT),
  };
}

/**
 * SINGLE CENTRAL STYLE REGISTRY (PRD v1.3 Sections 3.2, 4.1, 4.2 & 12.4)
 *
 * The first 15 entries are the 15 most popular styles (tagged "popular"), so the
 * default "All" list surfaces the top 15 styles first followed by
 * "Show all styles (N)" revealing the rest.
 */
export const TEXT_STYLES: readonly TextStyle[] = [
  // =========================================================================
  // TOP 15 MOST POPULAR STYLES (shown first in "All" and in "Popular" tab)
  // =========================================================================
  createStyle({
    id: "bold",
    name: "Bold",
    category: "bold",
    categories: ["popular"],
    slug: "/bold-font-generator",
    description: "Classic heavyweight Mathematical Bold serif Unicode letters and digits.",
    compatibilityNotes:
      "Works on most modern devices for Latin letters and digits 0-9. Appearance varies by OS font fallback.",
    transform: toBold,
  }),
  createStyle({
    id: "bold-sans",
    name: "Bold Sans",
    category: "bold",
    categories: ["popular"],
    slug: "/bold-font-generator",
    description: "Clean modern sans-serif bold Unicode characters ideal for bios and headlines.",
    compatibilityNotes:
      "Supports Latin letters and digits 0-9. Punctuation and non-Latin scripts remain unchanged.",
    transform: toBoldSans,
  }),
  createStyle({
    id: "italic",
    name: "Italic",
    category: "italic",
    categories: ["popular"],
    slug: "/italic-font-generator",
    description: "Classic slanted serif Unicode letters with proper U+210E italic 'h' handling.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z. Numbers and symbols remain in plain form.",
    transform: toItalic,
  }),
  createStyle({
    id: "bold-italic",
    name: "Bold Italic",
    category: "bold",
    categories: ["italic", "popular"],
    slug: "/italic-font-generator",
    description: "Expressive slanted serif bold Unicode letters for emphasis.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z. Numbers, punctuation, and emoji stay unchanged.",
    transform: toBoldItalic,
  }),
  createStyle({
    id: "script",
    name: "Cursive Script",
    category: "cursive",
    categories: ["popular", "script"],
    slug: "/cursive-font-generator",
    description: "Delicate calligraphy script Unicode letters using standard Letterlike code points.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z. Some platforms render Letterlike glyphs slightly differently.",
    transform: toScript,
  }),
  createStyle({
    id: "bold-script",
    name: "Bold Cursive",
    category: "cursive",
    categories: ["popular", "script"],
    slug: "/cursive-font-generator",
    description: "Thick flowing handwriting-style Unicode script for stand-out bios.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z with contiguous Mathematical Bold Script glyphs.",
    transform: toBoldScript,
  }),
  createStyle({
    id: "gothic",
    name: "Gothic (Fraktur)",
    category: "gothic",
    categories: ["popular", "blackletter"],
    slug: "/gothic-font-generator",
    description: "Classic Old-English-style blackletter Fraktur Unicode alphabet.",
    compatibilityNotes:
      "Visual Unicode transformation for Latin letters only — not a historical language translator.",
    transform: toFraktur,
  }),
  createStyle({
    id: "bold-fraktur",
    name: "Bold Gothic",
    category: "gothic",
    categories: ["bold", "popular", "blackletter"],
    slug: "/gothic-font-generator",
    description: "Heavy blackletter Fraktur Unicode characters with dramatic strokes.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z. May display differently across older Android or gaming clients.",
    transform: toBoldFraktur,
  }),
  createStyle({
    id: "double-struck",
    name: "Double-Struck",
    category: "gothic",
    categories: ["popular", "double-struck"],
    slug: "/gothic-font-generator",
    description: "Outlined blackboard-bold Unicode characters for letters and digits.",
    compatibilityNotes:
      "Supports Latin A-Z, a-z, and digits 0-9 using standard Unicode Double-Struck mappings.",
    transform: toDoubleStruck,
  }),
  createStyle({
    id: "bubble",
    name: "Bubble",
    category: "bubble",
    categories: ["popular"],
    slug: "/bubble-text-generator",
    description: "Open circular enclosed Unicode letters and numbers.",
    compatibilityNotes:
      "Supports Latin letters and digits 0-9. Punctuation and emoji are preserved cleanly.",
    transform: toBubble,
  }),
  createStyle({
    id: "negative-circle",
    name: "Filled Bubble",
    category: "bubble",
    categories: ["popular"],
    slug: "/bubble-text-generator",
    description: "Solid dark circled letters and numbers for bold badge-style labels.",
    compatibilityNotes:
      "Unicode defines uppercase negative circles only; lowercase letters map to uppercase circles.",
    transform: toNegativeCircle,
  }),
  createStyle({
    id: "small-caps",
    name: "Small Caps",
    category: "small-text",
    categories: ["popular"],
    slug: "/small-caps-generator",
    description: "Crisp miniature uppercase Unicode letterforms for refined headings and bios.",
    compatibilityNotes:
      "Converts lowercase a-z into small capitals while preserving uppercase letters and numbers.",
    transform: toSmallCaps,
  }),
  createStyle({
    id: "monospace",
    name: "Monospace",
    category: "special",
    categories: ["popular", "monospace"],
    slug: "/monospace-font-generator",
    description: "Clean fixed-width typewriter Unicode letters and digits.",
    compatibilityNotes:
      "Supports Latin A-Z, a-z, and digits 0-9 with consistent character widths.",
    transform: toMonospace,
  }),
  createStyle({
    id: "vaporwave",
    name: "Vaporwave",
    category: "special",
    categories: ["popular", "vaporwave"],
    slug: "/vaporwave-text-generator",
    description: "Retro wide-spaced fullwidth aesthetic typography.",
    compatibilityNotes:
      "Transforms printable ASCII characters to fullwidth forms with balanced letter spacing.",
    transform: toVaporwave,
  }),
  createStyle({
    id: "symbol-wings",
    name: "Royal Wings",
    category: "symbols",
    categories: ["popular"],
    slug: "/fancy-symbols",
    description: "Ornate Javanese wing brackets popular in stylish profiles and gaming tags.",
    compatibilityNotes:
      "Preserves your exact text (including Urdu and Arabic). Bracket rendering varies on older devices.",
    transform: (input: string) => wrapWithDecoration(input, "꧁ ", " ꧂"),
    supportsNonLatinDecoration: true,
  }),

  // =========================================================================
  // ADDITIONAL STYLES (revealed by "Show all styles (N)" or category tabs)
  // =========================================================================
  createStyle({
    id: "sans-bold-italic",
    name: "Sans Bold Italic",
    category: "bold",
    categories: ["italic"],
    slug: "/bold-font-generator",
    description: "Dynamic sans-serif bold italic letters with crisp modern geometry.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z. Unsupported characters are preserved as typed.",
    transform: toSansBoldItalic,
  }),
  createStyle({
    id: "sans-italic",
    name: "Sans Italic",
    category: "italic",
    slug: "/italic-font-generator",
    description: "Minimal slanted sans-serif Unicode typography for clean captions.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z. Preserves numbers, whitespace, punctuation, and emoji.",
    transform: toSansItalic,
  }),
  createStyle({
    id: "cursive-sparkle",
    name: "Sparkle Cursive",
    category: "cursive",
    categories: ["decorative", "script"],
    slug: "/cursive-font-generator",
    description: "Flowing cursive script framed with subtle sparkle accents.",
    compatibilityNotes:
      "Latin letters convert to script; non-Latin text and emoji remain preserved inside the frame.",
    transform: toCursiveAesthetic,
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "parenthesized",
    name: "Parenthesized",
    category: "bubble",
    slug: "/bubble-text-generator",
    description: "Characters enclosed inside crisp compact Unicode parentheses.",
    compatibilityNotes:
      "Supports Latin A-Z, a-z, and digits 1-9. Digit 0 has no Unicode glyph and stays 0.",
    transform: toParenthesized,
  }),
  createStyle({
    id: "squared",
    name: "Squared",
    category: "bubble",
    slug: "/bubble-text-generator",
    description: "Clean boxed outline Unicode uppercase letter tiles.",
    compatibilityNotes:
      "Unicode defines uppercase squared letters only; numbers and punctuation remain unchanged.",
    transform: toSquared,
  }),
  createStyle({
    id: "negative-squared",
    name: "Filled Squared",
    category: "bubble",
    slug: "/bubble-text-generator",
    description: "High-contrast solid squared letter tiles.",
    compatibilityNotes:
      "Some mobile apps may display certain letters (like A, B, O, P) with emoji styling.",
    transform: toNegativeSquared,
  }),
  createStyle({
    id: "superscript",
    name: "Superscript",
    category: "small-text",
    categories: ["superscript"],
    slug: "/small-text-generator",
    description: "Raised miniature Unicode letters, numbers, and basic math signs.",
    compatibilityNotes:
      "Most Latin letters and all digits 0-9 convert; 'q'/'Q' remains unchanged for cross-OS readability.",
    transform: toSuperscript,
  }),
  createStyle({
    id: "subscript",
    name: "Subscript",
    category: "small-text",
    categories: ["subscript"],
    slug: "/small-text-generator",
    description: "Lowered Unicode subscript digits and officially defined subscript letters.",
    compatibilityNotes:
      "Unicode defines only a subset of subscript letters; unsupported letters are preserved unchanged.",
    transform: toSubscript,
  }),
  createStyle({
    id: "tiny-text",
    name: "Tiny Text",
    category: "small-text",
    categories: ["superscript"],
    slug: "/small-text-generator",
    description: "Compact miniature text pairing small caps with raised lowercase glyphs.",
    compatibilityNotes:
      "Designed for compact profile tags; readability depends on screen size and OS font.",
    transform: toTinyText,
  }),
  createStyle({
    id: "aesthetic-spaced",
    name: "Spaced Small Caps",
    category: "small-text",
    categories: ["special"],
    description: "Airy letter-spaced small capitals crafted for minimalist bios.",
    compatibilityNotes:
      "Adds spaces between Latin characters without splitting emoji or connected Urdu/Arabic words.",
    transform: toAestheticSpaced,
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "clean-sans",
    name: "Clean Sans",
    category: "special",
    description: "Minimal Mathematical Sans-Serif Unicode alphabet for subtle profile styling.",
    compatibilityNotes:
      "Supports Latin A-Z, a-z, and digits 0-9 cleanly across modern browsers.",
    transform: toSansSerif,
  }),
  createStyle({
    id: "fullwidth",
    name: "Fullwidth",
    category: "special",
    categories: ["vaporwave"],
    slug: "/vaporwave-text-generator",
    description: "East-Asian fullwidth Latin characters, digits, and punctuation.",
    compatibilityNotes:
      "Converts standard ASCII characters cleanly; non-ASCII text and emoji pass through unchanged.",
    transform: toFullwidth,
  }),
  createStyle({
    id: "upside-down",
    name: "Upside Down",
    category: "special",
    slug: "/upside-down-text",
    description: "Flips letters upside down and reverses grapheme order cleanly.",
    compatibilityNotes:
      "Approximate Unicode inversions for Latin letters, digits, and common punctuation.",
    transform: toUpsideDown,
  }),
  createStyle({
    id: "mirror-text",
    name: "Mirror Text",
    category: "special",
    slug: "/mirror-text-generator",
    description: "Horizontally mirrored Unicode approximation with safe grapheme reversal.",
    compatibilityNotes:
      "Uses closest horizontal-mirror Unicode equivalents; some letters have approximate forms.",
    transform: toMirrorText,
  }),
  createStyle({
    id: "reversed-text",
    name: "Reversed Text",
    category: "special",
    slug: "/text-reverser",
    description: "Reverses character order cleanly while keeping multi-code-point emoji intact.",
    compatibilityNotes: "Works across scripts using grapheme-cluster reversal.",
    transform: toReversedText,
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "zalgo",
    name: "Zalgo",
    category: "special",
    categories: ["zalgo", "glitch"],
    slug: "/zalgo-text-generator",
    description: "Spooky stacked combining-mark effect capped safely at 6 marks per character.",
    compatibilityNotes:
      "Combining marks are strictly capped (max 10/char) for stability. Some apps strip stacked marks.",
    transform: (input: string) => toZalgo(input, 6),
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "glitch-text",
    name: "Glitch Text",
    category: "special",
    categories: ["glitch"],
    slug: "/glitch-text-generator",
    description: "Controlled distorted overlay marks capped safely for readable glitch flair.",
    compatibilityNotes:
      "Strictly capped at <= 10 combining marks per character. Skips whitespace and emoji.",
    transform: (input: string) => toGlitch(input, 3),
    usesCombiningMarks: true,
  }),

  // --- Decorative Styles (preserve original Latin, Urdu, Arabic, and emoji) ---
  createStyle({
    id: "star-decorated",
    name: "Star Decorated",
    category: "decorative",
    slug: "/decorated-text-generator",
    description: "Frames your text in classic twin shooting-star flourishes.",
    compatibilityNotes:
      "Preserves original text across all languages (including Urdu and Arabic) and emoji.",
    transform: (input: string) => wrapWithDecoration(input, "★彡 ", " 彡★"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "heart-decorated",
    name: "Heart Decorated",
    category: "decorative",
    slug: "/decorated-text-generator",
    description: "Soft heart border decoration for affectionate bios and names.",
    compatibilityNotes:
      "Preserves original text across Latin and non-Latin scripts.",
    transform: (input: string) => wrapWithDecoration(input, "♥·♡ ", " ♡·♥"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "bracket-decorated",
    name: "Bracket Decorated",
    category: "decorative",
    slug: "/decorated-text-generator",
    description: "Clean heavy lenticular brackets for structured titles and channel labels.",
    compatibilityNotes:
      "Widely supported across Discord, Instagram, WhatsApp, and mobile keyboards.",
    transform: (input: string) => wrapWithDecoration(input, "【 ", " 】"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "flower-decorated",
    name: "Flower Decorated",
    category: "decorative",
    slug: "/decorated-text-generator",
    description: "Floral sparkle garland framing any phrase or name.",
    compatibilityNotes:
      "Preserves original text in any language without altering characters.",
    transform: (input: string) => wrapWithDecoration(input, "✿.｡.:* ", " *:.｡.✿"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "arrow-decorated",
    name: "Arrow Decorated",
    category: "decorative",
    slug: "/decorated-text-generator",
    description: "Directional arrow framing for callouts, links, and section headers.",
    compatibilityNotes: "Preserves original text across all scripts.",
    transform: (input: string) => wrapWithDecoration(input, "➤ ", " ◄"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "crown-decorated",
    name: "Crown Decorated",
    category: "decorative",
    slug: "/decorated-text-generator",
    description: "Royal chess-crown accents suited for display names and tags.",
    compatibilityNotes:
      "Preserves original text across all scripts; crown glyph renders monochrome on most OSes.",
    transform: (input: string) => wrapWithDecoration(input, "♔ ", " ♔"),
    supportsNonLatinDecoration: true,
  }),

  // --- Symbol Styles (PRD Section 4.2 exact templates — safe for Urdu/Arabic/all scripts) ---
  createStyle({
    id: "symbol-corner-brackets",
    name: "Corner Brackets",
    category: "symbols",
    slug: "/fancy-symbols",
    description: "Minimal Japanese white corner brackets around your text.",
    compatibilityNotes:
      "Broadly supported across social apps and games; preserves original characters.",
    transform: (input: string) => wrapWithDecoration(input, "『", "』"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "symbol-stars",
    name: "Classic Stars",
    category: "symbols",
    slug: "/fancy-symbols",
    description: "Balanced five-point star accents on both sides.",
    compatibilityNotes:
      "Widely supported standard Unicode star symbol; preserves original characters.",
    transform: (input: string) => wrapWithDecoration(input, "★ ", " ★"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "symbol-hearts",
    name: "Outline Hearts",
    category: "symbols",
    slug: "/fancy-symbols",
    description: "Delicate outline hearts framing your text.",
    compatibilityNotes:
      "Widely supported standard Unicode heart outline; preserves original characters.",
    transform: (input: string) => wrapWithDecoration(input, "♡ ", " ♡"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "symbol-ornate",
    name: "Ornate Scrolls",
    category: "symbols",
    slug: "/fancy-symbols",
    description: "Tibetan ornamental scroll brackets for distinctive profile names.",
    compatibilityNotes:
      "Preserves original text; requires Tibetan Unicode font support on the viewer's device.",
    transform: (input: string) => wrapWithDecoration(input, "༺ ", " ༻"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "symbol-blade",
    name: "Emblem Crest",
    category: "symbols",
    slug: "/fancy-symbols",
    description: "Bold decorative emblem framing popular for clan and gamer tags.",
    compatibilityNotes:
      "Preserves original text; rendering depends on device Unicode symbol font coverage.",
    transform: (input: string) => wrapWithDecoration(input, "༒ ", " ༒"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "symbol-crown",
    name: "Gaming Crown",
    category: "symbols",
    slug: "/fancy-symbols",
    description: "Distinctive crown-like Unicode emblem for standout handles.",
    compatibilityNotes:
      "Preserves original text; verify support inside specific games before renaming.",
    transform: (input: string) => wrapWithDecoration(input, "亗 ", " 亗"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "symbol-kaomoji",
    name: "Playful Prefix",
    category: "symbols",
    slug: "/fancy-symbols",
    description: "Playful ×͜× kaomoji-style prefix paired with your original text.",
    compatibilityNotes: "Preserves original text across all languages.",
    transform: (input: string) => wrapWithDecoration(input, "×͜× ", ""),
    supportsNonLatinDecoration: true,
  }),
];

/**
 * Checks whether a style belongs to a given filter category.
 */
export function styleMatchesCategory(
  style: TextStyle,
  categoryId: StyleCategoryId,
): boolean {
  if (categoryId === "all") {
    return true;
  }

  return (
    style.category === categoryId ||
    Boolean(style.categories?.includes(categoryId))
  );
}

/**
 * Returns all styles matching a category tab from the single style registry.
 */
export function getStylesByCategory(categoryId: StyleCategoryId): TextStyle[] {
  if (categoryId === "all") {
    return [...TEXT_STYLES];
  }
  return TEXT_STYLES.filter((style) => styleMatchesCategory(style, categoryId));
}

/**
 * Computes exact live counts for each category tab directly from the registry.
 */
export function getCategoryCounts(): Record<StyleCategoryId, number> {
  const counts: Record<StyleCategoryId, number> = {
    all: TEXT_STYLES.length,
    popular: 0,
    bold: 0,
    italic: 0,
    cursive: 0,
    script: 0,
    gothic: 0,
    blackletter: 0,
    bubble: 0,
    "small-text": 0,
    superscript: 0,
    subscript: 0,
    "double-struck": 0,
    monospace: 0,
    vaporwave: 0,
    glitch: 0,
    zalgo: 0,
    special: 0,
    decorative: 0,
    symbols: 0,
  };

  for (const style of TEXT_STYLES) {
    counts[style.category] += 1;
    if (style.categories) {
      for (const extra of style.categories) {
        if (extra !== style.category) {
          counts[extra] += 1;
        }
      }
    }
  }

  return counts;
}

export function getStyleById(id: string): TextStyle | undefined {
  return TEXT_STYLES.find((style) => style.id === id);
}
