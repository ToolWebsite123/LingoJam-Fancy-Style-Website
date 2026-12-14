import {
  toAestheticSpaced,
  toBold,
  toBoldFraktur,
  toBoldGothicUnderline,
  toBoldItalic,
  toBoldSans,
  toBoldSansUnderline,
  toBoldScript,
  toBoldStrike,
  toBoldUnderline,
  toBoxedCombining,
  toBubble,
  toCherokeeFancy,
  toCombiningMarks,
  toCurrencyStyle,
  toCursedGothic,
  toCursiveAesthetic,
  toCurvySquiggle,
  toCyberGlitch,
  toDiamondEnclosed,
  toDottedBelow,
  toDottedSpace,
  toDottedLetters,
  toDoubleStruck,
  toDoubleUnderline,
  toFraktur,
  toFullwidth,
  toGlitch,
  toHeartBetween,
  toGreekAesthetic,
  toHaloCircled,
  toItalic,
  toKeycapBrackets,
  toLenticular,
  toMirrorText,
  toMonospace,
  toNegativeCircle,
  toNegativeSquared,
  toNordicRunic,
  toOverline,
  toParenthesized,
  toPhantomGlitch,
  toRegionalIndicator,
  toReversedText,
  toSansBoldItalic,
  toSansItalic,
  toSansSerif,
  toScript,
  toSeagullUnderline,
  toSlashThrough,
  toSmallCaps,
  toSmallText,
  toSmallTextUnderline,
  toSpacedBold,
  toSpacedBoldSans,
  toSpacedBoldScript,
  toSpacedBubble,
  toSpacedDoubleStruck,
  toSpacedGothic,
  toSpacedItalic,
  toSpacedNegativeCircle,
  toSpacedScript,
  toSpacedSquared,
  toSpacedText,
  toSquared,
  toStaticWave,
  toStrikethrough,
  toStrokedLatin,
  toSubscript,
  toSuperscript,
  toTildeBelow,
  toTinyText,
  toTopBottomLine,
  toUnderline,
  toUnderlinedGothic,
  toUnderlinedScript,
  toUpsideDown,
  toVaporwave,
  toWavyStrike,
  toZalgo,
  toZenBrush,
  wrapWithDecoration,
} from "@/lib/unicode/transforms";
import type { StyleCategoryId, TextStyle } from "@/types/style";

const EXAMPLE_INPUT = "Fancy Text";

/** Number of top popular styles ordered first in the registry */
export const INITIAL_POPULAR_DISPLAY_COUNT = 20;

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
 * SINGLE CENTRAL STYLE REGISTRY (PRD Sections 3.2, 4.1, 4.2 & 12.4)
 *
 * Contains genuinely distinct Unicode transformations and decorative styles
 * organized across registry categories (+ dynamic Favorites).
 * Zero duplicate styles under different names; all existing style IDs preserved.
 * The first 20 entries are tagged "popular" so the default "All Styles" view
 * highlights the highest-impact styles immediately.
 */
export const TEXT_STYLES: readonly TextStyle[] = [
  // =========================================================================
  // TOP 20 POPULAR STYLES (ordered first for "All Styles" and "Popular")
  // =========================================================================
  createStyle({
    id: "bold",
    name: "Bold",
    category: "bold-italic",
    categories: ["popular"],
    keywords: ["bold", "serif bold", "mathematical bold", "heavy", "thick"],
    slug: "/bold-font-generator",
    description: "Classic heavyweight Mathematical Bold serif Unicode letters and digits.",
    compatibilityNotes:
      "Works on most modern devices for Latin letters and digits 0-9. Appearance varies by OS font fallback.",
    transform: toBold,
  }),
  createStyle({
    id: "bold-sans",
    name: "Bold Sans",
    category: "bold-italic",
    categories: ["popular"],
    keywords: ["bold sans", "sans bold", "sans-serif bold", "clean bold", "modern bold"],
    slug: "/bold-font-generator",
    description: "Clean modern sans-serif bold Unicode characters ideal for bios and headlines.",
    compatibilityNotes:
      "Supports Latin letters and digits 0-9. Punctuation and non-Latin scripts remain unchanged.",
    transform: toBoldSans,
  }),
  createStyle({
    id: "italic",
    name: "Italic",
    category: "bold-italic",
    categories: ["popular"],
    keywords: ["italic", "serif italic", "slanted", "emphasis"],
    slug: "/italic-font-generator",
    description: "Classic slanted serif Unicode letters with proper U+210E italic 'h' handling.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z. Numbers and symbols remain in plain form.",
    transform: toItalic,
  }),
  createStyle({
    id: "bold-italic",
    name: "Bold Italic",
    category: "bold-italic",
    categories: ["popular"],
    keywords: ["bold italic", "serif bold italic", "slanted bold"],
    slug: "/italic-font-generator",
    description: "Expressive slanted serif bold Unicode letters for emphasis.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z. Numbers, punctuation, and emoji stay unchanged.",
    transform: toBoldItalic,
  }),
  createStyle({
    id: "script",
    name: "Cursive Script",
    category: "cursive-script",
    categories: ["popular"],
    keywords: ["cursive", "script", "calligraphy", "handwriting", "elegant"],
    slug: "/cursive-font-generator",
    description: "Delicate calligraphy script Unicode letters using standard Letterlike code points.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z. Some platforms render Letterlike glyphs slightly differently.",
    transform: toScript,
  }),
  createStyle({
    id: "bold-script",
    name: "Bold Cursive",
    category: "cursive-script",
    categories: ["popular"],
    keywords: ["bold cursive", "bold script", "calligraphy", "handwriting", "signature"],
    slug: "/cursive-font-generator",
    description: "Thick flowing handwriting-style Unicode script for stand-out bios.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z with contiguous Mathematical Bold Script glyphs.",
    transform: toBoldScript,
  }),
  createStyle({
    id: "gothic",
    name: "Gothic (Fraktur)",
    category: "gothic-medieval",
    categories: ["popular"],
    keywords: ["gothic", "fraktur", "blackletter", "old english", "medieval"],
    slug: "/gothic-font-generator",
    description: "Classic Old-English-style blackletter Fraktur Unicode alphabet.",
    compatibilityNotes:
      "Visual Unicode transformation for Latin letters only — not a historical language translator.",
    transform: toFraktur,
  }),
  createStyle({
    id: "bold-fraktur",
    name: "Bold Gothic",
    category: "gothic-medieval",
    categories: ["popular", "bold-italic"],
    keywords: ["bold gothic", "bold fraktur", "blackletter", "heavy gothic", "medieval"],
    slug: "/gothic-font-generator",
    description: "Heavy blackletter Fraktur Unicode characters with dramatic strokes.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z. May display differently across older Android or gaming clients.",
    transform: toBoldFraktur,
  }),
  createStyle({
    id: "double-struck",
    name: "Double-Struck",
    category: "gothic-medieval",
    categories: ["popular", "aesthetic"],
    keywords: ["double struck", "double-struck", "blackboard bold", "outline", "hollow"],
    slug: "/gothic-font-generator",
    description: "Outlined blackboard-bold Unicode characters for letters and digits.",
    compatibilityNotes:
      "Supports Latin A-Z, a-z, and digits 0-9 using standard Unicode Double-Struck mappings.",
    transform: toDoubleStruck,
  }),
  createStyle({
    id: "bubble",
    name: "Bubble",
    category: "bubble-circle",
    categories: ["popular"],
    keywords: ["bubble", "circled", "circle", "enclosed", "round"],
    slug: "/bubble-text-generator",
    description: "Open circular enclosed Unicode letters and numbers.",
    compatibilityNotes:
      "Supports Latin letters and digits 0-9. Punctuation and emoji are preserved cleanly.",
    transform: toBubble,
  }),
  createStyle({
    id: "negative-circle",
    name: "Negative Circled",
    category: "bubble-circle",
    categories: ["popular"],
    keywords: ["negative circled", "filled bubble", "dark circle", "solid bubble"],
    slug: "/bubble-text-generator",
    description: "Solid dark circled letters and numbers for bold badge-style labels.",
    compatibilityNotes:
      "Unicode defines uppercase negative circles only; lowercase letters map to uppercase circles.",
    transform: toNegativeCircle,
  }),
  createStyle({
    id: "squared",
    name: "Squared",
    category: "bubble-circle",
    categories: ["popular"],
    keywords: ["squared", "boxed", "outline square", "tiles"],
    slug: "/bubble-text-generator",
    description: "Clean boxed outline Unicode uppercase letter tiles.",
    compatibilityNotes:
      "Unicode defines uppercase squared letters only; numbers and punctuation remain unchanged.",
    transform: toSquared,
  }),
  createStyle({
    id: "small-caps",
    name: "Small Caps",
    category: "small-text",
    categories: ["popular", "aesthetic"],
    keywords: ["small caps", "miniature", "capitals", "minimal"],
    slug: "/small-caps-generator",
    description: "Crisp miniature uppercase Unicode letterforms for refined headings and bios.",
    compatibilityNotes:
      "Converts lowercase a-z into small capitals while preserving uppercase letters and numbers.",
    transform: toSmallCaps,
  }),
  createStyle({
    id: "monospace",
    name: "Monospace",
    category: "aesthetic",
    categories: ["popular"],
    keywords: ["monospace", "typewriter", "code", "fixed width", "terminal"],
    slug: "/monospace-font-generator",
    description: "Clean fixed-width typewriter Unicode letters and digits.",
    compatibilityNotes:
      "Supports Latin A-Z, a-z, and digits 0-9 with consistent character widths.",
    transform: toMonospace,
  }),
  createStyle({
    id: "vaporwave",
    name: "Vaporwave",
    category: "aesthetic",
    categories: ["popular"],
    keywords: ["vaporwave", "fullwidth", "wide", "retro", "synthwave"],
    slug: "/vaporwave-text-generator",
    description: "Retro wide-spaced fullwidth aesthetic typography.",
    compatibilityNotes:
      "Transforms printable ASCII characters to fullwidth forms with balanced letter spacing.",
    transform: toVaporwave,
  }),
  createStyle({
    id: "underline",
    name: "Underline",
    category: "aesthetic",
    categories: ["popular", "decorative"],
    keywords: ["underline", "underlined", "combining low line"],
    description: "Clean single Unicode underline applied beneath every non-space character.",
    compatibilityNotes:
      "Uses 1 combining low line (U+0332) per character. Exact line connection varies slightly by font.",
    transform: toUnderline,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "strikethrough",
    name: "Strikethrough",
    category: "aesthetic",
    categories: ["popular", "decorative"],
    keywords: ["strikethrough", "strike", "crossed out", "line through"],
    description: "Crisp horizontal Unicode strike line across every character.",
    compatibilityNotes:
      "Uses 1 combining long stroke overlay (U+0336) per character; skips whitespace and emoji.",
    transform: toStrikethrough,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "regional-indicator",
    name: "Regional Indicator",
    category: "bubble-circle",
    categories: ["popular", "aesthetic"],
    keywords: ["regional indicator", "block letters", "blue letters", "flag alphabet"],
    description: "Bold Regional Indicator block letters spaced safely so pairs never merge into flags.",
    compatibilityNotes:
      "Uses Unicode Regional Indicator symbols (U+1F1E6–U+1F1FF) with safe spacing; renders blue on Discord/Twitter and dotted blocks on Windows.",
    transform: toRegionalIndicator,
  }),
  createStyle({
    id: "symbol-wings",
    name: "Royal Wings",
    category: "symbols-borders",
    categories: ["popular"],
    keywords: ["wings", "royal", "gaming", "border", "frame", "ornate"],
    slug: "/fancy-symbols",
    description: "Ornate Javanese wing brackets popular in stylish profiles and gaming tags.",
    compatibilityNotes:
      "Preserves your exact text (including Urdu and Arabic). Bracket rendering varies on older devices.",
    transform: (input: string) => wrapWithDecoration(input, "꧁ ", " ꧂"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "zalgo",
    name: "Zalgo",
    category: "glitch-zalgo",
    categories: ["popular"],
    keywords: ["zalgo", "creepy", "cursed", "horror", "glitch", "combining"],
    slug: "/zalgo-text-generator",
    description: "Spooky stacked combining-mark effect capped safely at 6 marks per character.",
    compatibilityNotes:
      "Combining marks are strictly capped (max 10/char) for stability. Some apps strip stacked marks.",
    transform: (input: string) => toZalgo(input, 6),
    usesCombiningMarks: true,
  }),

  // =========================================================================
  // BOLD & ITALIC FAMILY
  // =========================================================================
  createStyle({
    id: "sans-bold-italic",
    name: "Sans Bold Italic",
    category: "bold-italic",
    keywords: ["sans bold italic", "bold italic sans", "slanted bold sans"],
    slug: "/bold-font-generator",
    description: "Dynamic sans-serif bold italic letters with crisp modern geometry.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z. Unsupported characters are preserved as typed.",
    transform: toSansBoldItalic,
  }),
  createStyle({
    id: "sans-italic",
    name: "Sans Italic",
    category: "bold-italic",
    keywords: ["sans italic", "italic sans", "slanted sans", "minimal italic"],
    slug: "/italic-font-generator",
    description: "Minimal slanted sans-serif Unicode typography for clean captions.",
    compatibilityNotes:
      "Supports Latin A-Z and a-z. Preserves numbers, whitespace, punctuation, and emoji.",
    transform: toSansItalic,
  }),
  createStyle({
    id: "cursive-sparkle",
    name: "Sparkle Cursive",
    category: "cursive-script",
    categories: ["decorative", "aesthetic"],
    keywords: ["sparkle", "cursive", "script", "aesthetic"],
    slug: "/cursive-font-generator",
    description: "Flowing cursive script framed with subtle sparkle accents.",
    compatibilityNotes:
      "Latin letters convert to script; non-Latin text and emoji remain preserved inside the frame.",
    transform: toCursiveAesthetic,
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "negative-squared",
    name: "Negative Squared",
    category: "bubble-circle",
    keywords: ["negative squared", "filled squared", "solid square", "dark box"],
    slug: "/bubble-text-generator",
    description: "High-contrast solid squared letter tiles.",
    compatibilityNotes:
      "Some mobile apps may display certain letters (like A, B, O, P) with emoji styling.",
    transform: toNegativeSquared,
  }),
  createStyle({
    id: "clean-sans",
    name: "Clean Sans",
    category: "bold-italic",
    categories: ["aesthetic"],
    keywords: ["clean sans", "sans serif", "mathematical sans", "minimal"],
    description: "Minimal Mathematical Sans-Serif Unicode alphabet for subtle profile styling.",
    compatibilityNotes:
      "Supports Latin A-Z, a-z, and digits 0-9 cleanly across modern browsers.",
    transform: toSansSerif,
  }),
  createStyle({
    id: "bold-underline",
    name: "Bold Underline",
    category: "bold-italic",
    categories: ["decorative"],
    keywords: ["bold underline", "underlined bold", "headline"],
    slug: "/bold-font-generator",
    description: "Heavy Mathematical Bold serif characters paired with a crisp Unicode underline.",
    compatibilityNotes:
      "Combines Bold Serif glyphs with 1 combining low line (U+0332) per character.",
    transform: toBoldUnderline,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "bold-strike",
    name: "Bold Strikethrough",
    category: "bold-italic",
    categories: ["decorative"],
    keywords: ["bold strike", "bold strikethrough", "crossed bold"],
    slug: "/bold-font-generator",
    description: "Modern Bold Sans letters crossed with a clean horizontal strike overlay.",
    compatibilityNotes:
      "Combines Bold Sans glyphs with 1 combining long stroke (U+0336) per character.",
    transform: toBoldStrike,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "italic-spaced",
    name: "Spaced Italic",
    category: "bold-italic",
    categories: ["aesthetic"],
    keywords: ["spaced italic", "wide italic", "editorial italic"],
    slug: "/italic-font-generator",
    description: "Airy letter-spaced serif italic typography for refined quotes and headers.",
    compatibilityNotes:
      "Spaces Latin italic letters cleanly without splitting emoji or connected Urdu/Arabic text.",
    transform: toSpacedItalic,
    supportsNonLatinDecoration: true,
  }),

  // =========================================================================
  // CURSIVE & SCRIPT FAMILY
  // =========================================================================
  createStyle({
    id: "spaced-script",
    name: "Spaced Script",
    category: "cursive-script",
    categories: ["aesthetic"],
    keywords: ["spaced script", "spaced cursive", "airy calligraphy"],
    slug: "/cursive-font-generator",
    description: "Graceful spaced Mathematical Script calligraphy for minimalist bios.",
    compatibilityNotes:
      "Preserves emoji and connected Urdu/Arabic words without breaking ligatures.",
    transform: toSpacedScript,
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "underlined-script",
    name: "Underlined Script",
    category: "cursive-script",
    categories: ["decorative"],
    keywords: ["underlined script", "underlined cursive", "signature"],
    slug: "/cursive-font-generator",
    description: "Delicate cursive script accented with a continuous Unicode underline.",
    compatibilityNotes:
      "Applies 1 combining low line (U+0332) beneath each script character.",
    transform: toUnderlinedScript,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "bold-script-hearts",
    name: "Heart Cursive",
    category: "cursive-script",
    categories: ["decorative"],
    keywords: ["heart cursive", "bold script hearts", "romantic cursive"],
    slug: "/cursive-font-generator",
    description: "Bold flowing cursive framed with classic heart symbols.",
    compatibilityNotes:
      "Transforms Latin letters to Bold Script while preserving non-Latin scripts inside hearts.",
    transform: (input: string) =>
      wrapWithDecoration(toBoldScript(input), "♡ ", " ♡"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "swash-cursive",
    name: "Calligraphy Swash",
    category: "cursive-script",
    categories: ["decorative", "aesthetic"],
    keywords: ["calligraphy", "swash", "cursive", "handwriting", "ornate"],
    slug: "/cursive-font-generator",
    description: "Script lettering adorned with delicate ornamental swash flourishes.",
    compatibilityNotes:
      "Uses Georgian letter ornament (ღ) with Mathematical Script; preserves non-Latin scripts.",
    transform: (input: string) => wrapWithDecoration(toScript(input), "ღ ", " ღ"),
    supportsNonLatinDecoration: true,
  }),

  // =========================================================================
  // GOTHIC & MEDIEVAL FAMILY
  // =========================================================================
  createStyle({
    id: "gothic-spaced",
    name: "Spaced Gothic",
    category: "gothic-medieval",
    categories: ["aesthetic"],
    keywords: ["spaced gothic", "spaced fraktur", "blackletter spaced"],
    slug: "/gothic-font-generator",
    description: "Wide-tracked blackletter Fraktur for dramatic titles and banners.",
    compatibilityNotes:
      "Visual Unicode transformation for Latin letters; preserves emoji and non-Latin text.",
    transform: toSpacedGothic,
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "gothic-underline",
    name: "Underlined Gothic",
    category: "gothic-medieval",
    categories: ["decorative"],
    keywords: ["underlined gothic", "underlined fraktur", "blackletter"],
    slug: "/gothic-font-generator",
    description: "Classic Gothic Fraktur underlined with combining low-line accents.",
    compatibilityNotes:
      "Applies 1 combining low line (U+0332) per character; exact join varies by font.",
    transform: toUnderlinedGothic,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "medieval-crest",
    name: "Medieval Crest",
    category: "gothic-medieval",
    categories: ["decorative", "symbols-borders"],
    keywords: ["medieval", "crest", "cross", "blackletter", "gothic"],
    slug: "/gothic-font-generator",
    description: "Bold Fraktur lettering framed by classic heraldic medieval crosses.",
    compatibilityNotes:
      "Uses monochrome Maltese cross (✠) and Bold Fraktur; preserves non-Latin scripts.",
    transform: (input: string) =>
      wrapWithDecoration(toBoldFraktur(input), "✠ ", " ✠"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "royal-blackletter",
    name: "Royal Blackletter",
    category: "gothic-medieval",
    categories: ["decorative"],
    keywords: ["royal", "blackletter", "crown", "gothic", "medieval"],
    slug: "/gothic-font-generator",
    description: "Bold Gothic typography crowned with solid royal emblems.",
    compatibilityNotes:
      "Transforms Latin letters to Bold Fraktur; non-Latin scripts stay intact between crowns.",
    transform: (input: string) =>
      wrapWithDecoration(toBoldFraktur(input), "♛ ", " ♛"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "nordic-runic",
    name: "Nordic Runic",
    category: "gothic-medieval",
    categories: ["aesthetic"],
    keywords: ["runic", "runes", "nordic", "viking", "medieval", "ancient"],
    description: "Ancient Elder/Medieval Runic Unicode visual style for fantasy names.",
    compatibilityNotes:
      "Visual character substitution using the BMP Unicode Runic block (U+16A0–U+16EA) — not a historical language translation.",
    transform: toNordicRunic,
  }),

  // =========================================================================
  // BUBBLE & CIRCLE FAMILY
  // =========================================================================
  createStyle({
    id: "parenthesized",
    name: "Parenthesized",
    category: "bubble-circle",
    keywords: ["parenthesized", "parentheses", "brackets", "enclosed"],
    slug: "/bubble-text-generator",
    description: "Characters enclosed inside crisp compact Unicode parentheses.",
    compatibilityNotes:
      "Supports Latin A-Z, a-z, and digits 1-9. Digit 0 has no Unicode glyph and stays 0.",
    transform: toParenthesized,
  }),
  createStyle({
    id: "halo-circled",
    name: "Halo Circled",
    category: "bubble-circle",
    categories: ["aesthetic"],
    keywords: ["halo", "circled", "combining circle", "bubble", "ring"],
    slug: "/bubble-text-generator",
    description: "Letters and numbers wrapped inside Unicode Combining Enclosing Circles.",
    compatibilityNotes:
      "Uses 1 combining enclosing circle (U+20DD) on Latin letters and digits; skips spaces, emoji, and Urdu/Arabic.",
    transform: toHaloCircled,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "boxed-combining",
    name: "Boxed Tiles",
    category: "bubble-circle",
    categories: ["aesthetic"],
    keywords: ["boxed", "combining square", "keycap", "square"],
    slug: "/bubble-text-generator",
    description: "Distinct enclosing-square frames wrapped around every letter and digit.",
    compatibilityNotes:
      "Uses 1 combining enclosing square (U+20DE) on Latin letters and digits; alignment varies by OS font.",
    transform: toBoxedCombining,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "diamond-enclosed",
    name: "Diamond Enclosed",
    category: "bubble-circle",
    categories: ["aesthetic"],
    keywords: ["diamond", "enclosed", "combining diamond", "gem"],
    slug: "/bubble-text-generator",
    description: "Geometric Unicode diamond enclosures around letters and digits.",
    compatibilityNotes:
      "Uses 1 combining enclosing diamond (U+20DF) on Latin letters and digits; rendering varies by OS.",
    transform: toDiamondEnclosed,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "bubble-spaced",
    name: "Spaced Bubble",
    category: "bubble-circle",
    categories: ["aesthetic"],
    keywords: ["spaced bubble", "wide bubble", "spaced circled"],
    slug: "/bubble-text-generator",
    description: "Open circled bubble characters with airy letter spacing.",
    compatibilityNotes:
      "Supports Latin letters and digits 0-9 while keeping emoji and non-Latin text intact.",
    transform: toSpacedBubble,
    supportsNonLatinDecoration: true,
  }),

  // =========================================================================
  // SMALL TEXT FAMILY
  // =========================================================================
  createStyle({
    id: "small-text",
    name: "All Small Caps",
    category: "small-text",
    categories: ["aesthetic"],
    keywords: ["small text", "mini text", "all small caps", "compact"],
    slug: "/small-text-generator",
    description: "Uniform miniature small-capital letters across both uppercase and lowercase input.",
    compatibilityNotes:
      "Converts both A-Z and a-z to uniform miniature capitals while preserving digits and symbols.",
    transform: toSmallText,
  }),
  createStyle({
    id: "superscript",
    name: "Superscript",
    category: "small-text",
    keywords: ["superscript", "raised", "tiny", "exponent", "small"],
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
    keywords: ["subscript", "lowered", "chemical", "math", "small"],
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
    keywords: ["tiny text", "mini", "small", "micro"],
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
    categories: ["aesthetic"],
    keywords: ["spaced small caps", "aesthetic", "minimal", "wide small caps"],
    slug: "/small-caps-generator",
    description: "Airy letter-spaced small capitals crafted for minimalist bios.",
    compatibilityNotes:
      "Adds spaces between Latin characters without splitting emoji or connected Urdu/Arabic words.",
    transform: toAestheticSpaced,
    supportsNonLatinDecoration: true,
  }),

  // =========================================================================
  // AESTHETIC & SPECIAL TYPOGRAPHY FAMILY
  // =========================================================================
  createStyle({
    id: "fullwidth",
    name: "Fullwidth",
    category: "aesthetic",
    keywords: ["fullwidth", "wide", "vaporwave", "japanese width"],
    slug: "/vaporwave-text-generator",
    description: "East-Asian fullwidth Latin characters, digits, and punctuation.",
    compatibilityNotes:
      "Converts standard ASCII characters cleanly; non-ASCII text and emoji pass through unchanged.",
    transform: toFullwidth,
  }),
  createStyle({
    id: "spaced-text",
    name: "Spaced Text",
    category: "aesthetic",
    keywords: ["spaced text", "letter spacing", "wide text", "airy", "minimal"],
    description: "Clean wide-tracked plain typography with balanced spaces between glyphs.",
    compatibilityNotes:
      "Works universally across all devices; preserves emoji and connected Urdu/Arabic words.",
    transform: toSpacedText,
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "stroked-latin",
    name: "Stroked Latin",
    category: "aesthetic",
    keywords: ["stroked", "slashed", "latin extended", "edgy", "bar"],
    description: "Edgy barred and stroked Latin Extended Unicode letterforms.",
    compatibilityNotes:
      "Uses BMP Latin Extended-A/B/C/D glyphs; preserves numbers, punctuation, emoji, and non-Latin text.",
    transform: toStrokedLatin,
  }),
  createStyle({
    id: "currency-style",
    name: "Currency Style",
    category: "aesthetic",
    keywords: ["currency", "money", "symbol alphabet", "cool", "edgy"],
    description: "Distinctive stylized alphabet built from Unicode currency and symbol glyphs.",
    compatibilityNotes:
      "Uses genuine BMP currency and symbol code points (₳, ฿, ₵, €, ₣, ¥); preserves digits and emoji.",
    transform: toCurrencyStyle,
  }),
  createStyle({
    id: "double-underline",
    name: "Double Underline",
    category: "aesthetic",
    categories: ["decorative"],
    keywords: ["double underline", "underline", "combining double low line"],
    description: "Twin parallel Unicode underlines placed beneath every character.",
    compatibilityNotes:
      "Uses 1 combining double low line (U+0333) per character; skips spaces and emoji.",
    transform: toDoubleUnderline,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "slash-through",
    name: "Slash Through",
    category: "aesthetic",
    categories: ["decorative"],
    keywords: ["slash", "diagonal strike", "strikethrough", "crossed"],
    description: "Crisp diagonal slash overlay through each character.",
    compatibilityNotes:
      "Uses 1 combining long solidus overlay (U+0338) per character; skips spaces and emoji.",
    transform: toSlashThrough,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "overline",
    name: "Overline",
    category: "aesthetic",
    categories: ["decorative"],
    keywords: ["overline", "top line", "bar above", "header"],
    description: "Sleek horizontal Unicode bar floating cleanly above every character.",
    compatibilityNotes:
      "Uses 1 combining overline (U+0305) per character; skips whitespace and emoji.",
    transform: toOverline,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "top-bottom-line",
    name: "Framed Lines",
    category: "aesthetic",
    categories: ["decorative"],
    keywords: ["framed lines", "overline underline", "double bar", "border line"],
    description: "Simultaneous overline and underline framing every character like a banner.",
    compatibilityNotes:
      "Uses 2 combining marks (U+0305 + U+0332) per character, well within the <= 10 limit.",
    transform: toTopBottomLine,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "wavy-strike",
    name: "Wavy Strike",
    category: "aesthetic",
    categories: ["decorative"],
    keywords: ["wavy strike", "tilde overlay", "strikethrough", "wave"],
    description: "Playful wavy tilde overlay rippling through the center of each letter.",
    compatibilityNotes:
      "Uses 1 combining tilde overlay (U+0334) per character; skips spaces and emoji.",
    transform: toWavyStrike,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "upside-down",
    name: "Upside Down",
    category: "aesthetic",
    categories: ["glitch-zalgo"],
    keywords: ["upside down", "flipped", "inverted", "rotated"],
    slug: "/upside-down-text",
    description: "Flips letters upside down and reverses grapheme order cleanly.",
    compatibilityNotes:
      "Approximate Unicode inversions for Latin letters, digits, and common punctuation.",
    transform: toUpsideDown,
  }),
  createStyle({
    id: "mirror-text",
    name: "Mirror Text",
    category: "aesthetic",
    categories: ["glitch-zalgo"],
    keywords: ["mirror", "reflected", "backwards", "flipped"],
    slug: "/mirror-text-generator",
    description: "Horizontally mirrored Unicode approximation with safe grapheme reversal.",
    compatibilityNotes:
      "Uses closest horizontal-mirror Unicode equivalents; some letters have approximate forms.",
    transform: toMirrorText,
  }),
  createStyle({
    id: "reversed-text",
    name: "Reversed Text",
    category: "aesthetic",
    categories: ["glitch-zalgo"],
    keywords: ["reversed", "backwards", "reverse string"],
    slug: "/mirror-text-generator",
    description: "Reverses character order cleanly while keeping multi-code-point emoji intact.",
    compatibilityNotes: "Works across scripts using grapheme-cluster reversal.",
    transform: toReversedText,
    supportsNonLatinDecoration: true,
  }),

  // =========================================================================
  // DECORATIVE FAMILY (preserve original Latin, Urdu, Arabic, and emoji)
  // =========================================================================
  createStyle({
    id: "star-decorated",
    name: "Star Decorated",
    category: "decorative",
    categories: ["gaming-names"],
    keywords: ["stars decoration", "star", "shooting star", "sparkle"],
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
    keywords: ["hearts decoration", "heart", "love", "cute"],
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
    categories: ["symbols-borders"],
    keywords: ["bracket decoration", "brackets", "lenticular", "title"],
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
    keywords: ["flower decoration", "floral", "garland", "cute"],
    slug: "/decorated-text-generator",
    description: "Floral sparkle garland framing any phrase or name.",
    compatibilityNotes:
      "Preserves original text in any language without altering characters.",
    transform: (input: string) =>
      wrapWithDecoration(input, "✿.｡.:* ", " *:.｡.✿"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "arrow-decorated",
    name: "Arrow Decorated",
    category: "decorative",
    categories: ["symbols-borders"],
    keywords: ["arrow decoration", "arrows", "pointer", "callout"],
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
    keywords: ["crown decoration", "royal", "king", "queen"],
    slug: "/decorated-text-generator",
    description: "Royal chess-crown accents suited for display names and tags.",
    compatibilityNotes:
      "Preserves original text across all scripts; crown glyph renders monochrome on most OSes.",
    transform: (input: string) => wrapWithDecoration(input, "♔ ", " ♔"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "aesthetic-bow",
    name: "Coquette Bow",
    category: "decorative",
    categories: ["aesthetic", "symbols-borders"],
    keywords: ["bow", "coquette", "ribbon", "cute", "aesthetic"],
    slug: "/decorated-text-generator",
    description: "Delicate aesthetic ribbon bows framing names and soft bios.",
    compatibilityNotes:
      "Preserves original text in any language; uses widely supported Unicode bow glyphs (୨୧).",
    transform: (input: string) => wrapWithDecoration(input, "୨୧ ", " ୨୧"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "aesthetic-hearts",
    name: "Soft Hearts",
    category: "decorative",
    categories: ["aesthetic"],
    keywords: ["hearts decoration", "soft hearts", "cute", "pastel", "bio"],
    slug: "/decorated-text-generator",
    description: "Airy minimal heart-and-sparkle accents crafted for aesthetic bios.",
    compatibilityNotes:
      "Preserves original text across Latin, Urdu, Arabic, and emoji.",
    transform: (input: string) => wrapWithDecoration(input, "♡₊˚ ", " ˚₊♡"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "starlight-frame",
    name: "Starlight Frame",
    category: "decorative",
    categories: ["aesthetic"],
    keywords: ["stars decoration", "starlight", "celestial", "sparkle"],
    slug: "/decorated-text-generator",
    description: "Celestial star-cluster border popular on Instagram and TikTok profiles.",
    compatibilityNotes:
      "Preserves original text across all scripts with standard star and ring Unicode symbols.",
    transform: (input: string) => wrapWithDecoration(input, "⋆｡°✩ ", " ✩°｡⋆"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "blossom-frame",
    name: "Blossom Frame",
    category: "decorative",
    categories: ["aesthetic"],
    keywords: ["flower decoration", "blossom", "petal", "floral"],
    slug: "/decorated-text-generator",
    description: "Compact blossom accents framing names cleanly on small screens.",
    compatibilityNotes:
      "Preserves original text across all languages and emoji.",
    transform: (input: string) => wrapWithDecoration(input, "❀˖° ", " °˖❀"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "cloud-dream",
    name: "Cloud Dream",
    category: "decorative",
    categories: ["aesthetic"],
    keywords: ["cloud", "dreamy", "sky", "aesthetic", "soft"],
    slug: "/decorated-text-generator",
    description: "Soft cloud and starlight framing for serene bios and status lines.",
    compatibilityNotes:
      "Preserves original text across all languages; cloud glyph uses text presentation selector.",
    transform: (input: string) => wrapWithDecoration(input, "☁︎ ˚｡⋆ ", " ⋆｡˚ ☁︎"),
    supportsNonLatinDecoration: true,
  }),

  // =========================================================================
  // SYMBOLS & BORDERS FAMILY (safe for English, Urdu, Arabic & all scripts)
  // =========================================================================
  createStyle({
    id: "symbol-corner-brackets",
    name: "Corner Brackets",
    category: "symbols-borders",
    keywords: ["corner brackets", "bracket decoration", "japanese brackets", "minimal"],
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
    category: "symbols-borders",
    categories: ["decorative"],
    keywords: ["stars decoration", "classic stars", "five point star"],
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
    category: "symbols-borders",
    categories: ["decorative"],
    keywords: ["hearts decoration", "outline hearts", "minimal heart"],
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
    category: "symbols-borders",
    keywords: ["ornate", "scrolls", "tibetan", "border", "gaming"],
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
    category: "symbols-borders",
    keywords: ["emblem", "crest", "blade", "gaming", "clan"],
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
    category: "symbols-borders",
    categories: ["gaming-names"],
    keywords: ["gaming crown", "pro", "free fire", "pubg", "bgmi"],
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
    category: "symbols-borders",
    categories: ["gaming-names"],
    keywords: ["kaomoji", "playful", "prefix", "gaming", "cute"],
    slug: "/fancy-symbols",
    description: "Playful ×͜× kaomoji-style prefix paired with your original text.",
    compatibilityNotes: "Preserves original text across all languages.",
    transform: (input: string) => wrapWithDecoration(input, "×͜× ", ""),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "chevron-brackets",
    name: "Double Chevrons",
    category: "symbols-borders",
    categories: ["decorative"],
    keywords: ["chevrons", "guillemets", "bracket decoration", "clean border"],
    slug: "/fancy-symbols",
    description: "Crisp typographic guillemet chevrons framing headings and names.",
    compatibilityNotes:
      "Universal Latin-1 Unicode symbols (« »); works cleanly on every OS and app.",
    transform: (input: string) => wrapWithDecoration(input, "« ", " »"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "tortoise-brackets",
    name: "Tortoise Brackets",
    category: "symbols-borders",
    categories: ["decorative"],
    keywords: ["tortoise brackets", "bracket decoration", "hex brackets", "discord"],
    slug: "/fancy-symbols",
    description: "Structured geometric tortoise-shell brackets ideal for channel headers.",
    compatibilityNotes:
      "Standard CJK punctuation brackets (〔 〕); preserves original characters in any language.",
    transform: (input: string) => wrapWithDecoration(input, "〔 ", " 〕"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "border-classic",
    name: "Floral Border",
    category: "symbols-borders",
    categories: ["decorative"],
    keywords: ["decorative borders", "floral border", "divider", "banner"],
    slug: "/fancy-symbols",
    description: "Balanced double-line floral divider border for standout headers.",
    compatibilityNotes:
      "Uses standard box-drawing and flower glyphs; preserves Urdu, Arabic, and emoji.",
    transform: (input: string) => wrapWithDecoration(input, "══✿ ", " ✿══"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "border-diamond",
    name: "Diamond Border",
    category: "symbols-borders",
    categories: ["decorative"],
    keywords: ["decorative borders", "diamond border", "luxury", "divider"],
    slug: "/fancy-symbols",
    description: "Sleek diamond and heavy-line border for structured profile headers.",
    compatibilityNotes:
      "Uses widely bundled geometric diamond and box-drawing Unicode glyphs.",
    transform: (input: string) => wrapWithDecoration(input, "◈ ━━ ", " ━━ ◈"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "border-ribbon",
    name: "Ribbon Border",
    category: "symbols-borders",
    categories: ["decorative"],
    keywords: ["decorative borders", "ribbon border", "frame", "aesthetic"],
    slug: "/fancy-symbols",
    description: "Rounded ribbon frame with centered diamond stars around your text.",
    compatibilityNotes:
      "Preserves original text across all languages; box corners render cleanly on modern OSes.",
    transform: (input: string) =>
      wrapWithDecoration(input, "╭━ ⋅𖥔⋅ ", " ⋅𖥔⋅ ━╮"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "border-sparkle",
    name: "Sparkle Border",
    category: "symbols-borders",
    categories: ["decorative", "aesthetic"],
    keywords: ["decorative borders", "sparkle border", "magic", "glitter"],
    slug: "/fancy-symbols",
    description: "Shimmery cascading sparkle border for eye-catching bio headers.",
    compatibilityNotes:
      "Preserves original text in any script; uses standard BMP sparkle and punctuation symbols.",
    transform: (input: string) =>
      wrapWithDecoration(input, "✧･ﾟ: * ", " *:･ﾟ✧"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "border-music",
    name: "Music Border",
    category: "symbols-borders",
    categories: ["decorative"],
    keywords: ["decorative borders", "music", "notes", "song", "lyrics"],
    slug: "/fancy-symbols",
    description: "Melodic eighth-note border tailored for lyrics, playlists, and musician bios.",
    compatibilityNotes:
      "Uses classic monochrome Unicode musical notes (♪ ♫); preserves all scripts.",
    transform: (input: string) =>
      wrapWithDecoration(input, "♪♫•*¨* ", " *¨*•♫♪"),
    supportsNonLatinDecoration: true,
  }),

  // =========================================================================
  // GLITCH & ZALGO FAMILY (all strictly capped at <= 10 combining marks/char)
  // =========================================================================
  createStyle({
    id: "glitch-text",
    name: "Glitch Text",
    category: "glitch-zalgo",
    keywords: ["glitch", "cyberpunk", "static", "distorted", "combining"],
    slug: "/zalgo-text-generator",
    description: "Controlled distorted overlay marks capped safely for readable glitch flair.",
    compatibilityNotes:
      "Strictly capped at <= 10 combining marks per character. Skips whitespace and emoji.",
    transform: (input: string) => toGlitch(input, 3),
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "combining-marks",
    name: "Combining Marks",
    category: "glitch-zalgo",
    keywords: ["combining marks", "diacritics", "accents", "ornamental marks"],
    slug: "/zalgo-text-generator",
    description: "Rhythmic pattern of Unicode diacritic marks above and below each character.",
    compatibilityNotes:
      "Applies 2 deterministic combining marks per character (strictly <= 10 cap). Skips spaces and emoji.",
    transform: toCombiningMarks,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "zalgo-mild",
    name: "Mini Zalgo",
    category: "glitch-zalgo",
    keywords: ["mini zalgo", "mild zalgo", "light creepy", "subtle glitch"],
    slug: "/zalgo-text-generator",
    description: "Lighter eerie Zalgo effect (3 marks/char) that keeps words easy to read.",
    compatibilityNotes:
      "Strictly capped at 3 combining marks per character for clean readability.",
    transform: (input: string) => toZalgo(input, 3),
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "zalgo-max",
    name: "Heavy Zalgo",
    category: "glitch-zalgo",
    keywords: ["heavy zalgo", "max zalgo", "cursed", "intense horror"],
    slug: "/zalgo-text-generator",
    description: "Maximum-intensity Zalgo chaos right at the safe 10-marks-per-character limit.",
    compatibilityNotes:
      "Capped at exactly 10 combining marks per character per PRD safety rules to prevent lag.",
    transform: (input: string) => toZalgo(input, 10),
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "cyber-glitch",
    name: "Cyber Glitch",
    category: "glitch-zalgo",
    keywords: ["cyber glitch", "bold glitch", "hacker", "matrix", "neon"],
    slug: "/zalgo-text-generator",
    description: "Heavy Bold Sans characters paired with controlled horizontal glitch static.",
    compatibilityNotes:
      "Combines Bold Sans with 2 combining glitch marks per character (strictly <= 10 cap).",
    transform: toCyberGlitch,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "cursed-gothic",
    name: "Cursed Gothic",
    category: "glitch-zalgo",
    categories: ["gothic-medieval"],
    keywords: ["cursed gothic", "haunted fraktur", "spooky medieval", "zalgo gothic"],
    slug: "/zalgo-text-generator",
    description: "Haunted Fraktur blackletter with subtle eerie combining marks.",
    compatibilityNotes:
      "Combines Fraktur glyphs with 2 combining marks per character (strictly <= 10 cap).",
    transform: toCursedGothic,
    usesCombiningMarks: true,
  }),

  // =========================================================================
  // EXPANDED FANCY TEXT COLLECTION (+30 GENUINE DISTINCT UNICODE STYLES -> 120 TOTAL)
  // =========================================================================
  createStyle({
    id: "bold-spaced",
    name: "Spaced Bold",
    category: "bold-italic",
    categories: ["aesthetic"],
    keywords: ["spaced bold", "wide bold", "editorial bold", "tracked bold"],
    slug: "/bold-font-generator",
    description: "Heavyweight serif bold Unicode letters separated by clean editorial spacing.",
    compatibilityNotes:
      "Spaces out Mathematical Bold characters while preserving non-Latin scripts cleanly.",
    transform: toSpacedBold,
  }),
  createStyle({
    id: "sans-bold-spaced",
    name: "Spaced Bold Sans",
    category: "bold-italic",
    categories: ["aesthetic"],
    keywords: ["spaced bold sans", "wide sans bold", "headline bold", "modern spaced"],
    slug: "/bold-font-generator",
    description: "Modern sans-serif bold letters with generous letter spacing for clean headlines.",
    compatibilityNotes:
      "Applies Mathematical Sans-Serif Bold with crisp tracking; preserves emoji and non-Latin text.",
    transform: toSpacedBoldSans,
  }),
  createStyle({
    id: "bold-sans-underline",
    name: "Bold Sans Underline",
    category: "bold-italic",
    keywords: ["bold sans underline", "underlined bold", "modern underline", "headline underline"],
    slug: "/bold-font-generator",
    description: "Crisp Bold Sans characters paired with a single Unicode underline accent.",
    compatibilityNotes:
      "Uses 1 combining low-line mark per character (strictly <= 10 cap).",
    transform: toBoldSansUnderline,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "bold-italic-frame",
    name: "Editorial Bold Italic",
    category: "bold-italic",
    categories: ["symbols-borders"],
    keywords: ["editorial italic", "framed bold italic", "dash bold italic", "quote style"],
    slug: "/italic-font-generator",
    description: "Bold Italic Unicode letters framed between minimalist editorial em-dashes.",
    compatibilityNotes:
      "Combines Mathematical Bold Italic with universal em-dash framing.",
    transform: (input: string) => wrapWithDecoration(toBoldItalic(input), "— ", " —"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "cherokee-fancy",
    name: "Ornate Script",
    category: "cursive-script",
    categories: ["aesthetic"],
    keywords: ["ornate script", "cherokee fancy", "fancy cursive", "aesthetic alphabet"],
    slug: "/cursive-font-generator",
    description: "Expressive calligraphic Unicode alphabet inspired by ornate curved letterforms.",
    compatibilityNotes:
      "Uses standard BMP Unicode glyphs for broad mobile support; digits and emoji remain intact.",
    transform: toCherokeeFancy,
  }),
  createStyle({
    id: "curvy-squiggle",
    name: "Curvy Aesthetic",
    category: "cursive-script",
    categories: ["aesthetic"],
    keywords: ["curvy", "squiggle", "soft aesthetic", "wavy letters", "cute font"],
    slug: "/cursive-font-generator",
    description: "Playful rounded and curvy Unicode alphabet popular for aesthetic bios.",
    compatibilityNotes:
      "Uses standard BMP Unicode lookalike letters; preserves punctuation, digits, and non-Latin scripts.",
    transform: toCurvySquiggle,
  }),
  createStyle({
    id: "bold-script-spaced",
    name: "Spaced Bold Script",
    category: "cursive-script",
    categories: ["aesthetic"],
    keywords: ["spaced bold cursive", "wide script", "luxury calligraphy", "spaced signature"],
    slug: "/cursive-font-generator",
    description: "Bold calligraphy script letters spaced out for luxury signature headers.",
    compatibilityNotes:
      "Applies Mathematical Bold Script with clean spacing; preserves Urdu/Arabic scripts.",
    transform: toSpacedBoldScript,
  }),
  createStyle({
    id: "cursive-ribbon",
    name: "Ribbon Cursive",
    category: "cursive-script",
    categories: ["decorative"],
    keywords: ["ribbon cursive", "coquette cursive", "bow script", "cute calligraphy"],
    slug: "/cursive-font-generator",
    description: "Flowing Bold Cursive text framed with dainty coquette bow ribbons.",
    compatibilityNotes:
      "Combines Mathematical Bold Script with crisp monochrome ribbon symbols (୨୧).",
    transform: (input: string) => wrapWithDecoration(toBoldScript(input), "୨୧ ", " ୨୧"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "flower-cursive",
    name: "Flower Cursive",
    category: "cursive-script",
    categories: ["decorative", "aesthetic"],
    keywords: ["flower cursive", "floral script", "pretty cursive"],
    slug: "/cursive-font-generator",
    description: "Elegant Cursive Script framed with simple flower symbols.",
    compatibilityNotes: "Script letters convert; numbers, emoji and non-Latin text stay intact inside the frame.",
    transform: (input: string) => wrapWithDecoration(toScript(input), "✿ ", " ✿"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "moon-cursive",
    name: "Moon Cursive",
    category: "cursive-script",
    categories: ["decorative", "aesthetic"],
    keywords: ["moon cursive", "celestial script", "night cursive"],
    slug: "/cursive-font-generator",
    description: "Delicate Cursive Script framed with crescent moons.",
    compatibilityNotes: "Script letters convert; numbers, emoji and non-Latin text stay intact inside the frame.",
    transform: (input: string) => wrapWithDecoration(toScript(input), "☾ ", " ☽"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "starlight-cursive",
    name: "Starlight Cursive",
    category: "cursive-script",
    categories: ["decorative", "aesthetic"],
    keywords: ["star cursive", "starlight script", "sparkle bold cursive"],
    slug: "/cursive-font-generator",
    description: "Bold Cursive wrapped in a soft starlight frame.",
    compatibilityNotes: "Bold Script letters convert; numbers, emoji and non-Latin text stay intact inside the frame.",
    transform: (input: string) => wrapWithDecoration(toBoldScript(input), "⋆｡°✩ ", " ✩°｡⋆"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "wing-cursive",
    name: "Wing Cursive",
    category: "cursive-script",
    categories: ["decorative"],
    keywords: ["wing cursive", "framed script", "ornate cursive"],
    slug: "/cursive-font-generator",
    description: "Bold Cursive inside ornate wing brackets.",
    compatibilityNotes: "Wing brackets are rare glyphs some apps/games may not render; test before saving.",
    transform: (input: string) => wrapWithDecoration(toBoldScript(input), "꧁ ", " ꧂"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "crown-cursive",
    name: "Crown Cursive",
    category: "cursive-script",
    categories: ["decorative"],
    keywords: ["crown cursive", "royal script", "queen cursive"],
    slug: "/cursive-font-generator",
    description: "Cursive Script framed with crown symbols.",
    compatibilityNotes: "Script letters convert; numbers, emoji and non-Latin text stay intact inside the frame.",
    transform: (input: string) => wrapWithDecoration(toScript(input), "♛ ", " ♛"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "butterfly-cursive",
    name: "Butterfly Cursive",
    category: "cursive-script",
    categories: ["decorative", "aesthetic"],
    keywords: ["butterfly cursive", "cute script", "soft cursive"],
    slug: "/cursive-font-generator",
    description: "Soft Cursive Script with butterfly-wing accents.",
    compatibilityNotes: "Script letters convert; numbers, emoji and non-Latin text stay intact inside the frame.",
    transform: (input: string) => wrapWithDecoration(toScript(input), "ʚ ", " ɞ"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "quote-cursive",
    name: "Quote Cursive",
    category: "cursive-script",
    categories: ["aesthetic"],
    keywords: ["quote cursive", "quotation script", "caption cursive"],
    slug: "/cursive-font-generator",
    description: "Cursive Script set inside decorative quotation marks for captions and quotes.",
    compatibilityNotes: "Script letters convert; numbers, emoji and non-Latin text stay intact inside the quotes.",
    transform: (input: string) => wrapWithDecoration(toScript(input), "❝ ", " ❞"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "signature-cursive",
    name: "Signature Cursive",
    category: "cursive-script",
    categories: ["aesthetic"],
    keywords: ["signature cursive", "sign off script", "name signature"],
    slug: "/cursive-font-generator",
    description: "Bold Cursive with signature-style dashes for names and sign-offs.",
    compatibilityNotes: "Bold Script letters convert; numbers, emoji and non-Latin text stay intact.",
    transform: (input: string) => wrapWithDecoration(toBoldScript(input), "— ", " —"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "aesthetic-cursive",
    name: "Aesthetic Cursive",
    category: "cursive-script",
    categories: ["decorative", "aesthetic"],
    keywords: ["aesthetic cursive", "heart script", "cute calligraphy"],
    slug: "/cursive-font-generator",
    description: "Cursive Script with soft heart-sparkle accents.",
    compatibilityNotes: "Script letters convert; numbers, emoji and non-Latin text stay intact inside the frame.",
    transform: (input: string) => wrapWithDecoration(toScript(input), "♡₊˚ ", " ˚₊♡"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "double-struck-spaced",
    name: "Spaced Outline",
    category: "gothic-medieval",
    categories: ["aesthetic"],
    keywords: ["spaced outline", "spaced double struck", "wide blackboard", "hollow spaced"],
    slug: "/gothic-font-generator",
    description: "Hollow Double-Struck outline letters with wide editorial tracking.",
    compatibilityNotes:
      "Spaces out Double-Struck glyphs with full Letterlike exception support.",
    transform: toSpacedDoubleStruck,
  }),
  createStyle({
    id: "bold-gothic-underline",
    name: "Bold Gothic Underline",
    category: "gothic-medieval",
    keywords: ["bold gothic underline", "underlined blackletter", "bold fraktur underline"],
    slug: "/gothic-font-generator",
    description: "Heavy Bold Fraktur blackletter styled with a crisp single underline.",
    compatibilityNotes:
      "Uses Bold Fraktur letters with 1 combining underline mark per character.",
    transform: toBoldGothicUnderline,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "gothic-wings",
    name: "Gothic Wings",
    category: "gothic-medieval",
    categories: ["symbols-borders"],
    keywords: ["gothic wings", "blackletter wings", "gaming gothic", "royal gothic"],
    slug: "/gothic-font-generator",
    description: "Bold Fraktur medieval lettering framed inside iconic ornamental wings.",
    compatibilityNotes:
      "Pairs Bold Fraktur letters with Javanese ornamental wing brackets (꧁ ꧂).",
    transform: (input: string) => wrapWithDecoration(toBoldFraktur(input), "꧁ ", " ꧂"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "dark-scroll-gothic",
    name: "Dark Scroll",
    category: "gothic-medieval",
    categories: ["symbols-borders"],
    keywords: ["dark scroll", "gothic scroll", "medieval frame", "fantasy gothic"],
    slug: "/gothic-font-generator",
    description: "Classic Fraktur Gothic text nested inside ancient ornate scroll brackets.",
    compatibilityNotes:
      "Pairs standard Fraktur glyphs with Tibetan scroll brackets (༺ ༻).",
    transform: (input: string) => wrapWithDecoration(toFraktur(input), "༺ ", " ༻"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "squared-spaced",
    name: "Spaced Squared",
    category: "bubble-circle",
    categories: ["aesthetic"],
    keywords: ["spaced squared", "wide squares", "boxed spaced", "tile letters"],
    slug: "/bubble-text-generator",
    description: "Clean squared Unicode letter tiles separated by breathable whitespace.",
    compatibilityNotes:
      "Maps Latin letters into Enclosed Alphanumeric squares with clean spacing.",
    transform: toSpacedSquared,
  }),
  createStyle({
    id: "negative-circle-spaced",
    name: "Spaced Dark Bubble",
    category: "bubble-circle",
    categories: ["aesthetic"],
    keywords: ["spaced dark bubble", "spaced black circle", "wide negative circle"],
    slug: "/bubble-text-generator",
    description: "Solid dark circled letters and numbers with airy letter spacing.",
    compatibilityNotes:
      "Spaces out Negative Circled Latin glyphs and dingbat digits cleanly.",
    transform: toSpacedNegativeCircle,
  }),
  createStyle({
    id: "keycap-brackets",
    name: "Keycap Tiles",
    category: "bubble-circle",
    categories: ["symbols-borders"],
    keywords: ["keycap", "bracketed letters", "keyboard tiles", "retro tech"],
    slug: "/bubble-text-generator",
    description: "Wraps every letter and digit in crisp square brackets like tactile keycaps.",
    compatibilityNotes:
      "Uses universal ASCII square brackets around Latin letters/digits; works on 100% of devices.",
    transform: toKeycapBrackets,
  }),
  createStyle({
    id: "small-caps-bold-frame",
    name: "Minimal Small Caps",
    category: "small-text",
    categories: ["aesthetic"],
    keywords: ["minimal small caps", "interpunct small caps", "bio header", "clean tiny"],
    slug: "/small-caps-generator",
    description: "Crisp Small Caps letters framed gently with minimalist interpunct dots.",
    compatibilityNotes:
      "Uses high-compatibility Small Caps Unicode glyphs and middle dots (·).",
    transform: (input: string) => wrapWithDecoration(toSmallCaps(input), "· ", " ·"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "small-text-underline",
    name: "Underlined Small",
    category: "small-text",
    keywords: ["underlined small text", "tiny underline", "mini underlined"],
    slug: "/small-text-generator",
    description: "Uniform miniature lowercase text accented with a delicate single underline.",
    compatibilityNotes:
      "Applies uniform Small Text glyphs with 1 combining low-line mark per character.",
    transform: toSmallTextUnderline,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "tiny-sparkles",
    name: "Tiny Sparkle",
    category: "small-text",
    categories: ["decorative"],
    keywords: ["tiny sparkle", "mini stars", "cute small text", "aesthetic tiny"],
    slug: "/small-text-generator",
    description: "Compact miniature text framed between crisp four-point sparkle stars.",
    compatibilityNotes:
      "Combines Tiny Text characters with classic Unicode four-point stars (✦).",
    transform: (input: string) => wrapWithDecoration(toTinyText(input), "✦ ", " ✦"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "greek-aesthetic",
    name: "Greek Aesthetic",
    category: "aesthetic",
    keywords: ["greek", "greek letters", "vapor greek", "mythic font", "aesthetic"],
    slug: "/fancy-text-generator",
    description: "Mythic Greek-inspired Unicode lookalike alphabet for stylized handles and bios.",
    compatibilityNotes:
      "Uses standard BMP Greek and Latin Extended glyphs; digits, emoji, and non-Latin scripts stay intact.",
    transform: toGreekAesthetic,
  }),
  createStyle({
    id: "zen-brush",
    name: "Zen Brush",
    category: "aesthetic",
    keywords: ["zen", "japanese style", "asian style", "brushstroke", "anime font"],
    slug: "/fancy-text-generator",
    description: "Bold brushstroke-inspired stylized Unicode alphabet popular for anime and gaming tags.",
    compatibilityNotes:
      "Maps Latin letters to stylized BMP CJK/Katakana-inspired glyphs; preserves digits and emoji.",
    transform: toZenBrush,
  }),
  createStyle({
    id: "dotted-letters",
    name: "Dotted Halo",
    category: "aesthetic",
    keywords: ["dotted", "dot above", "halo dots", "minimal accent", "diacritic"],
    slug: "/fancy-text-generator",
    description: "Clean typography crowned with a delicate dot above each letter.",
    compatibilityNotes:
      "Uses 1 combining dot-above mark (U+0307) per character (strictly <= 10 cap).",
    transform: toDottedLetters,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "zigzag-underline",
    name: "Seagull Underline",
    category: "aesthetic",
    keywords: ["seagull underline", "zigzag underline", "wavy bottom", "decorative line"],
    slug: "/fancy-text-generator",
    description: "Distinctive scalloped seagull-wave accent running beneath every character.",
    compatibilityNotes:
      "Uses 1 combining seagull-below mark (U+033C) per character (strictly <= 10 cap).",
    transform: toSeagullUnderline,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "butterfly-dream",
    name: "Butterfly Dream",
    category: "decorative",
    categories: ["symbols-borders"],
    keywords: ["butterfly", "cute butterfly", "fairycore", "soft decorative", "coquette"],
    slug: "/decorated-text-generator",
    description: "Dainty monochrome Unicode butterfly motifs framing your text cleanly.",
    compatibilityNotes:
      "Uses classic monochrome Unicode butterfly symbols (ʚĭɞ); preserves all languages.",
    transform: (input: string) => wrapWithDecoration(input, "ʚĭɞ ", " ɞĭʚ"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "angel-wings",
    name: "Angel Halo",
    category: "decorative",
    categories: ["symbols-borders"],
    keywords: ["angel", "soft aesthetic", "cute hearts", "dreamy bio", "kawaii"],
    slug: "/decorated-text-generator",
    description: "Soft dotted sparkle and heart trail framing dreamy social bios.",
    compatibilityNotes:
      "Uses clean monochrome Unicode sparkles and outline hearts; preserves all scripts.",
    transform: (input: string) => wrapWithDecoration(input, "‧₊˚⋅♡ ", " ♡⋅˚₊‧"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "cherry-ribbon",
    name: "Soft Arrow Ribbon",
    category: "decorative",
    categories: ["symbols-borders"],
    keywords: ["arrow ribbon", "cute arrow", "aesthetic bio", "pinterest text", "cute"],
    slug: "/decorated-text-generator",
    description: "Delicate dotted arc and feathered arrow decoration for aesthetic captions.",
    compatibilityNotes:
      "Uses universal BMP decorative symbols; preserves English, Urdu, Arabic, and emoji.",
    transform: (input: string) => wrapWithDecoration(input, "ˏˋ°•*⁀➷ ", " ➹⁀*•°ˊˎ"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "moon-stars",
    name: "Celestial Moon",
    category: "decorative",
    categories: ["symbols-borders"],
    keywords: ["moon", "celestial", "night sky", "crescent moon", "starlight", "cute"],
    slug: "/decorated-text-generator",
    description: "Dreamy crescent moon and starlight frame for moody aesthetic profiles.",
    compatibilityNotes:
      "Uses monochrome Unicode crescent moon and star glyphs; preserves all scripts.",
    transform: (input: string) => wrapWithDecoration(input, "☾⋆｡°✩ ", " ✩°｡⋆☽"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "katana-frame",
    name: "Katana Crest",
    category: "symbols-borders",
    categories: ["bold-italic"],
    keywords: ["katana", "gaming tag", "esports", "clan name", "bold gaming"],
    slug: "/fancy-symbols",
    description: "Sharp Bold Sans text flanked by iconic esports cross-slash marks.",
    compatibilityNotes:
      "Combines Bold Sans letters with classic Japanese katakana cross marks (メ).",
    transform: (input: string) => wrapWithDecoration(toBoldSans(input), "メ ", " メ"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "royal-bracket-bold",
    name: "Royal Brackets",
    category: "symbols-borders",
    categories: ["bold-italic"],
    keywords: ["royal brackets", "bold brackets", "heavy frame", "title badge"],
    slug: "/fancy-symbols",
    description: "Heavy Mathematical Bold lettering framed inside solid lenticular brackets.",
    compatibilityNotes:
      "Combines Bold serif glyphs with clean CJK lenticular brackets (【 】).",
    transform: (input: string) => wrapWithDecoration(toBold(input), "【 ", " 】"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "static-wave",
    name: "Static Wave",
    category: "glitch-zalgo",
    keywords: ["static wave", "tilde glitch", "wavy glitch", "signal distortion"],
    slug: "/zalgo-text-generator",
    description: "Rhythmic tilde-above and underline distortion creating a subtle static wave.",
    compatibilityNotes:
      "Strictly uses 2 combining marks per character (<= 10 cap) for crisp readability.",
    transform: toStaticWave,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "phantom-glitch",
    name: "Phantom Glitch",
    category: "glitch-zalgo",
    categories: ["aesthetic"],
    keywords: ["phantom glitch", "monospace glitch", "terminal glitch", "hacker text"],
    slug: "/zalgo-text-generator",
    description: "Fixed-width Monospace terminal letters corrupted with controlled glitch marks.",
    compatibilityNotes:
      "Combines Monospace Unicode glyphs with 2 controlled glitch marks per character.",
    transform: toPhantomGlitch,
    usesCombiningMarks: true,
  }),

  // =========================================================================
  // GAMING NAMES (clan-ready wrappers; exotic symbols may show boxes in games)
  // =========================================================================
  createStyle({
    id: "gaming-royal-frame",
    name: "Royal Frame",
    category: "gaming-names",
    categories: ["popular"],
    keywords: ["royal frame", "gaming", "free fire", "pubg", "clan", "king"],
    description: "Royal wing-and-scroll frame around bold letters for clan tags.",
    compatibilityNotes: "Exotic frame glyphs (꧁ ༺ ༻ ꧂) are missing from some game fonts and may show as boxes — test before renaming.",
    transform: (input: string) => wrapWithDecoration(toBold(input), "꧁༺ ", " ༻꧂"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "gaming-warrior",
    name: "Warrior",
    category: "gaming-names",
    categories: ["popular"],
    keywords: ["warrior", "gaming", "free fire", "pubg", "bgmi", "clan"],
    description: "Warrior emblem frame around bold letters for battle-royale names.",
    compatibilityNotes: "The ☬ emblem and wing brackets may show as boxes in strict game fonts — test before renaming.",
    transform: (input: string) => wrapWithDecoration(toBold(input), "꧁☬ ", " ☬꧂"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "gaming-sniper",
    name: "Sniper",
    category: "gaming-names",
    categories: ["popular"],
    keywords: ["sniper", "gaming", "free fire", "pubg", "gun", "awm"],
    description: "Sniper-rifle ASCII-art frame around bold letters.",
    compatibilityNotes: "Block and katakana glyphs (▄ ︻ デ) may show as boxes in some games — test before renaming.",
    transform: (input: string) => wrapWithDecoration(toBold(input), "▄︻デ ", " ══━一"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "gaming-thunder",
    name: "Thunder",
    category: "gaming-names",
    keywords: ["thunder", "lightning", "gaming", "free fire", "electric"],
    description: "Lightning bolts framing bold letters for high-energy gaming names.",
    compatibilityNotes: "⚡ renders as emoji on most phones; a few games strip it. Bold letters inside are widely supported.",
    transform: (input: string) => wrapWithDecoration(toBold(input), "⚡ ", " ⚡"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "gaming-crown-frame",
    name: "Crown Frame",
    category: "gaming-names",
    categories: ["popular"],
    keywords: ["crown frame", "gaming", "king", "free fire", "pubg", "royal"],
    description: "Corner-crown wing frame around bold letters.",
    compatibilityNotes: "Corner triangles and wing brackets (◥ ꧁ ꧂ ◤) may show as boxes in some game fonts — test first.",
    transform: (input: string) => wrapWithDecoration(toBold(input), "◥꧁ ", " ꧂◤"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "gaming-god-tag",
    name: "God Tag",
    category: "gaming-names",
    categories: ["popular"],
    keywords: ["god tag", "gaming", "free fire", "pubg", "pro", "legend"],
    description: "Superscript ᴳᵒᵈ prefix with small-caps letters, a classic pro-player tag.",
    compatibilityNotes: "Superscript and small-caps letters are single-unit and render in most games; fits short name limits well.",
    transform: (input: string) => wrapWithDecoration(toSmallCaps(input), "ᴳᵒᵈ ", ""),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "gaming-pharaoh-wings",
    name: "Pharaoh Wings",
    category: "gaming-names",
    keywords: ["pharaoh", "wings", "egyptian", "gaming", "hieroglyph"],
    description: "Egyptian hieroglyph wing brackets around your name.",
    compatibilityNotes: "Hieroglyphs (𓆩 𓆪) are missing from most game and older phone fonts and often show as boxes.",
    transform: (input: string) => wrapWithDecoration(input, "𓆩 ", " 𓆪"),
    supportsNonLatinDecoration: true,
  }),

  // =========================================================================
  // AESTHETIC / CUTE ADDITIONS (Cute & Decorative)
  // =========================================================================
  createStyle({
    id: "butterfly-soft",
    name: "Butterfly",
    category: "decorative",
    categories: ["aesthetic"],
    keywords: ["butterfly", "cute", "aesthetic", "soft", "kawaii"],
    description: "Soft butterfly-wing accents framing your text.",
    compatibilityNotes: "Preserves original text across scripts; wing glyphs render in most modern apps.",
    transform: (input: string) => wrapWithDecoration(input, "˚ʚ ", " ɞ˚"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "retro-wave-frame",
    name: "Retro Wave",
    category: "decorative",
    categories: ["aesthetic"],
    keywords: ["retro", "wave", "aesthetic", "vintage", "cute"],
    description: "Retro wave flourishes on both sides of your text.",
    compatibilityNotes: "Preserves original text across scripts and emoji.",
    transform: (input: string) => wrapWithDecoration(input, "•´¯`•. ", " .•´¯`•"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "soft-frame",
    name: "Soft Frame",
    category: "decorative",
    categories: ["aesthetic"],
    keywords: ["soft frame", "minimal", "aesthetic", "cute", "brackets"],
    description: "Minimal soft brackets ⊱ ⊰ framing your text.",
    compatibilityNotes: "Preserves original text across scripts and emoji.",
    transform: (input: string) => wrapWithDecoration(input, "⊱ ", " ⊰"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "heartbeat-frame",
    name: "Heartbeat",
    category: "decorative",
    categories: ["aesthetic"],
    keywords: ["heartbeat", "heart", "love", "cute", "aesthetic"],
    description: "Heartbeat pulse lines with hearts framing your text.",
    compatibilityNotes: "Arabic-script pulse glyphs may render as boxes or reorder in some apps — preview before pasting.",
    transform: (input: string) =>
      wrapWithDecoration(input, "ﮩ٨ـﮩﮩ٨ـ♡ ", " ♡ﮩ٨ـﮩﮩ٨ـ"),
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "heart-between",
    name: "Heart Between",
    category: "decorative",
    categories: ["aesthetic"],
    keywords: ["heart between", "hearts", "cute", "love", "spaced"],
    description: "A heart between every letter, like T♥e♥x♥t.",
    compatibilityNotes: "Original letters stay intact (Urdu and emoji included); hearts render almost everywhere.",
    transform: toHeartBetween,
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "dotted-space",
    name: "Dotted Space",
    category: "decorative",
    categories: ["aesthetic"],
    keywords: ["dotted", "dots", "spaced", "aesthetic", "minimal"],
    description: "Middle dots between every letter, like T·e·x·t.",
    compatibilityNotes: "Original letters stay intact across scripts; middle dot renders everywhere.",
    transform: toDottedSpace,
    supportsNonLatinDecoration: true,
  }),
  createStyle({
    id: "lenticular-brackets",
    name: "Lenticular",
    category: "decorative",
    categories: ["bubble-circle"],
    keywords: ["lenticular", "brackets", "boxed", "tiles", "japanese"],
    description: "Each letter in its own lenticular bracket tile, like 【T】【e】【x】【t】.",
    compatibilityNotes: "Bracket tiles render in most apps; original letters (Urdu, emoji) stay intact inside tiles.",
    transform: toLenticular,
    supportsNonLatinDecoration: true,
  }),

  // =========================================================================
  // COMBINING-MARK LETTER TRANSFORMS (letters/digits only, spaces untouched)
  // =========================================================================
  createStyle({
    id: "dotted-below",
    name: "Dotted Below",
    category: "aesthetic",
    categories: ["decorative"],
    keywords: ["dotted below", "combining dot", "underline dot"],
    description: "A combining dot under every letter and digit (U+0324).",
    compatibilityNotes: "Uses 1 combining dot below (U+0324) per letter/digit; spaces, punctuation, Urdu and emoji stay unchanged. Some apps strip combining marks.",
    transform: toDottedBelow,
    usesCombiningMarks: true,
  }),
  createStyle({
    id: "tilde-below",
    name: "Tilde Below",
    category: "aesthetic",
    categories: ["decorative"],
    keywords: ["tilde below", "combining tilde", "wavy underline"],
    description: "A combining tilde under every letter and digit (U+0330).",
    compatibilityNotes: "Uses 1 combining tilde below (U+0330) per letter/digit; spaces, punctuation, Urdu and emoji stay unchanged. Some apps strip combining marks.",
    transform: toTildeBelow,
    usesCombiningMarks: true,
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
    "bold-italic": 0,
    "cursive-script": 0,
    "gothic-medieval": 0,
    "bubble-circle": 0,
    "small-text": 0,
    aesthetic: 0,
    decorative: 0,
    "symbols-borders": 0,
    "glitch-zalgo": 0,
    "gaming-names": 0,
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
