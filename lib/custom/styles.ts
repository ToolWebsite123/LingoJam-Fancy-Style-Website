import type { TextStyle } from "@/types/style";
import {
  toAestheticSpaced,
  toBold,
  toBoldFraktur,
  toBoldItalic,
  toBoldSans,
  toBoldScript,
  toBubble,
  toCurrencyStyle,
  toDoubleStruck,
  toFraktur,
  toFullwidth,
  toHaloCircled,
  toItalic,
  toMirrorText,
  toMonospace,
  toNegativeCircle,
  toNegativeSquared,
  toNordicRunic,
  toParenthesized,
  toRegionalIndicator,
  toSansBoldItalic,
  toSansItalic,
  toSansSerif,
  toScript,
  toSmallCaps,
  toSmallText,
  toSquared,
  toStrokedLatin,
  toSubscript,
  toSuperscript,
  toTinyText,
  toUpsideDown,
  toVaporwave,
  wrapWithDecoration,
} from "@/lib/unicode/transforms";
import { betweenLetters, buildDecorated } from "@/lib/decorated/decorated";

type StyleConfig = Omit<TextStyle, "example">;

/**
 * Custom Style Generator presets (redesign 17 Dec 2026): the old numbered
 * 8-step builder panel is gone; the page now follows the standard tool-page
 * structure with preset cards. 144 styles = the builder's 36 base alphabets
 * (same set as BUILDER_BASE_ALPHABET_IDS in lib/generators/custom-builder.ts,
 * duplicated here because that module imports the registry — importing it
 * back would be circular; a unit test asserts the two lists match) crossed
 * with 4 treatments:
 *   Alphabets — base alphabet as-is, no added decoration
 *   Framed    — royal wing frame ꧁༺✧ … ✧༻꧂
 *   Symbols   — star symbols ⋆✦ … ✦⋆
 *   Spaced    — letter-spaced inside · … ·
 * Framed/Symbols/Spaced carry distinguishing wraps. Alphabets is the
 * plain base alphabet with no decoration added by default, so those
 * outputs intentionally match the base styles elsewhere in the registry.
 * Further customising (frame/symbols/case/digits) happens through the
 * standard Decorate + Customize toolbar on the page.
 */

// [baseAlphabetId, displayName, transform] — popularity order for cards.
type Base = readonly [string, string, (input: string) => string];

const BASES: readonly Base[] = [
  ["bold-script", "Bold Script", toBoldScript],
  ["bold-sans", "Bold Sans", toBoldSans],
  ["script", "Script", toScript],
  ["bold", "Bold", toBold],
  ["gothic", "Gothic", toFraktur],
  ["bubble", "Bubble", toBubble],
  ["small-caps", "Small Caps", toSmallCaps],
  ["italic", "Italic", toItalic],
  ["bold-italic", "Bold Italic", toBoldItalic],
  ["clean-sans", "Clean Sans", toSansSerif],
  ["sans-italic", "Sans Italic", toSansItalic],
  ["sans-bold-italic", "Sans Bold Italic", toSansBoldItalic],
  // Registry swash-cursive = script wrapped in ღ ornaments.
  ["swash-cursive", "Swash Cursive", (s) => wrapWithDecoration(toScript(s), "ღ ", " ღ")],
  ["bold-fraktur", "Bold Gothic", toBoldFraktur],
  // Registry royal-blackletter = bold fraktur crowned with ♛.
  ["royal-blackletter", "Royal Blackletter", (s) => wrapWithDecoration(toBoldFraktur(s), "♛ ", " ♛")],
  ["double-struck", "Double-Struck", toDoubleStruck],
  ["negative-circle", "Negative Circled", toNegativeCircle],
  ["squared", "Squared", toSquared],
  ["negative-squared", "Negative Squared", toNegativeSquared],
  ["parenthesized", "Parenthesized", toParenthesized],
  ["small-text", "Small Text", toSmallText],
  ["superscript", "Superscript", toSuperscript],
  ["subscript", "Subscript", toSubscript],
  ["tiny-text", "Tiny Text", toTinyText],
  ["monospace", "Monospace", toMonospace],
  ["fullwidth", "Fullwidth", toFullwidth],
  ["vaporwave", "Vaporwave", toVaporwave],
  ["aesthetic-spaced", "Aesthetic Spaced", toAestheticSpaced],
  ["nordic-runic", "Nordic Runic", toNordicRunic],
  ["stroked-latin", "Stroked Latin", toStrokedLatin],
  ["currency-style", "Currency", toCurrencyStyle],
  ["upside-down", "Upside Down", toUpsideDown],
  ["mirror-text", "Mirror", toMirrorText],
  ["regional-indicator", "Regional", toRegionalIndicator],
  ["halo-circled", "Halo Circled", toHaloCircled],
  ["plain", "Plain", (s) => s],
];

/** The 36 base alphabet ids, in card order (set = BUILDER_BASE_ALPHABET_IDS). */
export const CUSTOM_BASE_ALPHABET_IDS: readonly string[] = BASES.map(
  ([id]) => id,
);

type TreatmentId = "alpha" | "framed" | "symbol" | "spaced";

const TREATMENTS: readonly {
  id: TreatmentId;
  label: string;
  apply: (styled: string) => string;
  note: string;
}[] = [
  {
    id: "alpha",
    label: "Custom",
    apply: (styled) => styled,
    note: "Plain base alphabet, nothing added; add a frame or symbols with the Decorate menu.",
  },
  {
    id: "framed",
    label: "Framed",
    apply: (styled) => buildDecorated(styled, "꧁༺✧ ", " ✧༻꧂"),
    note: "Royal wing frame glyphs may show as boxes in some games and older fonts — preview before a paid name change.",
  },
  {
    id: "symbol",
    label: "Symbol",
    apply: (styled) => buildDecorated(styled, "⋆✦ ", " ✦⋆"),
    note: "Star symbols are widely supported; the styled alphabet inside decides game compatibility.",
  },
  {
    id: "spaced",
    label: "Spaced",
    apply: (styled) => buildDecorated(betweenLetters(styled, " "), "· ", " ·"),
    note: "Letter spacing counts toward name and bio limits — check the length checker before pasting.",
  },
];

function customStyle(
  treatment: (typeof TREATMENTS)[number],
  [baseId, baseName, transform]: Base,
): StyleConfig {
  const name = `${treatment.label} ${baseName}`;
  return {
    id: `custom-${treatment.id}-${baseId}`,
    name,
    category: "decorative",
    categories: ["symbols-borders"],
    keywords: [
      "custom",
      "font maker",
      treatment.id,
      baseId.replace(/-/g, " "),
      name.toLowerCase(),
    ],
    slug: "/custom-style-builder",
    description: `${name} — a ready-made custom style preset you can copy and paste, then adjust with the Decorate and Customize menus.`,
    compatibilityNotes: treatment.note,
    transform: (input: string) =>
      input.trim() ? treatment.apply(transform(input)) : "",
    supportsNonLatinDecoration: true,
  };
}

/** 144 preset styles: 4 treatments × 36 base alphabets. Registry 1651 → 1795. */
export const CUSTOM_STYLES: readonly StyleConfig[] = TREATMENTS.flatMap(
  (treatment) => BASES.map((base) => customStyle(treatment, base)),
);

export const CUSTOM_CATEGORY_IDS = {
  alphabets: BASES.map(([id]) => `custom-alpha-${id}`),
  framed: BASES.map(([id]) => `custom-framed-${id}`),
  symbols: BASES.map(([id]) => `custom-symbol-${id}`),
  spaced: BASES.map(([id]) => `custom-spaced-${id}`),
} as const;
