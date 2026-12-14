/**
 * Cursive-page options modelled on the top cursive competitors
 * (cursive-text-generator.net's global decoration picker, wpcalc's
 * digits/case dropdowns, example presets). Pure data + transforms so
 * they are unit-testable and scoped to the cursive page only.
 */

export interface CursiveDecoration {
  id: string;
  label: string;
  prefix: string;
  suffix: string;
}

export interface CursiveDecorationCategory {
  id: string;
  label: string;
  decorations: readonly CursiveDecoration[];
}

export const CURSIVE_DECORATION_CATEGORIES: readonly CursiveDecorationCategory[] =
  [
    {
      id: "popular",
      label: "Popular",
      decorations: [
        { id: "sparkles", label: "Sparkles", prefix: "✨ ", suffix: " ✨" },
        { id: "hearts", label: "Hearts", prefix: "♡ ", suffix: " ♡" },
        { id: "stars", label: "Stars", prefix: "★ ", suffix: " ★" },
        { id: "wing-frame", label: "Wing Frame", prefix: "꧁ ", suffix: " ꧂" },
        { id: "crown", label: "Crown", prefix: "♛ ", suffix: " ♛" },
        { id: "bow", label: "Bow", prefix: "୨୧ ", suffix: " ୨୧" },
      ],
    },
    {
      id: "royal",
      label: "Royal",
      decorations: [
        {
          id: "royal-frame",
          label: "Royal Frame",
          prefix: "꧁༺ ",
          suffix: " ༻꧂",
        },
        {
          id: "crown-frame",
          label: "Crown Frame",
          prefix: "◥꧁ ",
          suffix: " ꧂◤",
        },
        { id: "warrior", label: "Warrior", prefix: "꧁☬ ", suffix: " ☬꧂" },
        { id: "king", label: "King", prefix: "♔ ", suffix: " ♔" },
        { id: "queen", label: "Queen", prefix: "♕ ", suffix: " ♕" },
      ],
    },
    {
      id: "stars",
      label: "Stars",
      decorations: [
        {
          id: "starlight",
          label: "Starlight",
          prefix: "⋆｡°✩ ",
          suffix: " ✩°｡⋆",
        },
        { id: "star-wave", label: "Star Wave", prefix: "★彡 ", suffix: " 彡★" },
        { id: "moon", label: "Moon", prefix: "☾ ", suffix: " ☽" },
        { id: "sparkle", label: "Sparkle", prefix: "✧ ", suffix: " ✧" },
        { id: "asterisk", label: "Asterisk", prefix: "✳ ", suffix: " ✳" },
      ],
    },
    {
      id: "flowers",
      label: "Flowers",
      decorations: [
        { id: "flower", label: "Flower", prefix: "✿ ", suffix: " ✿" },
        { id: "blossom", label: "Blossom", prefix: "❀ ", suffix: " ❀" },
        { id: "petal", label: "Petal", prefix: "❁ ", suffix: " ❁" },
        { id: "butterfly", label: "Butterfly", prefix: "˚ʚ ", suffix: " ɞ˚" },
        { id: "leaf", label: "Leaf", prefix: "❧ ", suffix: " ❧" },
      ],
    },
    {
      id: "hearts",
      label: "Hearts",
      decorations: [
        { id: "soft-heart", label: "Soft Heart", prefix: "♡₊˚ ", suffix: " ˚₊♡" },
        { id: "double-heart", label: "Double Heart", prefix: "♥♥ ", suffix: " ♥♥" },
        { id: "heart-arrow", label: "Heart Arrow", prefix: "➳♡ ", suffix: " ♡➳" },
        { id: "cute-heart", label: "Cute Heart", prefix: "˚₊·♡ ", suffix: " ♡·₊˚" },
        { id: "heart-frame", label: "Heart Frame", prefix: "♡° ", suffix: " °♡" },
      ],
    },
    {
      id: "lines",
      label: "Lines",
      decorations: [
        {
          id: "retro-wave",
          label: "Retro Wave",
          prefix: "•´¯`•. ",
          suffix: " .•´¯`•",
        },
        { id: "soft-frame", label: "Soft Frame", prefix: "⊱ ", suffix: " ⊰" },
        { id: "brackets", label: "Brackets", prefix: "『", suffix: "』" },
        { id: "quote", label: "Quote", prefix: "❝ ", suffix: " ❞" },
        { id: "signature-line", label: "Signature", prefix: "— ", suffix: " —" },
      ],
    },
  ] as const;

export const ALL_CURSIVE_DECORATIONS: readonly CursiveDecoration[] =
  CURSIVE_DECORATION_CATEGORIES.flatMap((category) => category.decorations);

/** Wrap styled text in the chosen frame; "none"/unknown ids pass through. */
export function applyCursiveDecoration(
  styledText: string,
  decorationId: string,
): string {
  if (!styledText || decorationId === "none") {
    return styledText;
  }
  const decoration = ALL_CURSIVE_DECORATIONS.find(
    (item) => item.id === decorationId,
  );
  if (!decoration) {
    return styledText;
  }
  return `${decoration.prefix}${styledText}${decoration.suffix}`;
}

export type CursiveDigitsMode = "plain" | "bold" | "double-struck";

const BOLD_DIGITS = "𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗";
const DOUBLE_STRUCK_DIGITS = "𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡";

/**
 * Unicode has no cursive digits, so competitors offer bold / double-struck
 * digit sets. Only ASCII 0-9 are replaced; everything else passes through.
 */
export function applyCursiveDigits(
  text: string,
  mode: CursiveDigitsMode,
): string {
  if (mode === "plain" || !text) {
    return text;
  }
  const map = Array.from(
    mode === "bold" ? BOLD_DIGITS : DOUBLE_STRUCK_DIGITS,
  );
  // Also remap already-styled digits (bold/sans/double-struck) so the
  // digits option works on bold styles whose digits are pre-styled.
  const styledSets = [
    BOLD_DIGITS,
    "𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵",
    DOUBLE_STRUCK_DIGITS,
  ].map((set) => Array.from(set));
  return Array.from(text)
    .map((char) => {
      if (/[0-9]/.test(char)) return map[Number(char)] ?? char;
      for (const set of styledSets) {
        const idx = set.indexOf(char);
        if (idx >= 0) return map[idx] ?? char;
      }
      return char;
    })
    .join("");
}

export type CursiveCaseMode = "keep" | "lowercase" | "uppercase";

/** Case is applied to the raw input before the style transform. */
export function applyCursiveCase(
  text: string,
  mode: CursiveCaseMode,
): string {
  if (mode === "lowercase") {
    return text.toLowerCase();
  }
  if (mode === "uppercase") {
    return text.toUpperCase();
  }
  return text;
}

/** Example presets shown above the input (competitor pattern). */
export const CURSIVE_EXAMPLE_PRESETS = [
  "Love",
  "Olivia",
  "Thank you",
  "Happy Birthday",
  "Forever",
  "Emma",
] as const;
