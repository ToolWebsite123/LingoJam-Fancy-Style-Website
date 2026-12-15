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

/**
 * Wrap styled text in the chosen frame; "none"/unknown ids pass through.
 * Never double-wraps: text already carrying this exact frame is returned
 * unchanged (the double-wrap bug found in the Discord audit).
 */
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
  if (
    styledText.startsWith(decoration.prefix) &&
    styledText.endsWith(decoration.suffix) &&
    styledText.length > decoration.prefix.length + decoration.suffix.length
  ) {
    return styledText;
  }
  return `${decoration.prefix}${styledText}${decoration.suffix}`;
}

export type CursiveDigitsMode =
  | "plain"
  | "bold"
  | "double-struck"
  | "superscript"
  | "subscript"
  | "digit-by-digit"
  | "whole-numbers";

const BOLD_DIGITS = "𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗";
const DOUBLE_STRUCK_DIGITS = "𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡";
const SUPERSCRIPT_DIGITS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const SUBSCRIPT_DIGITS = "₀₁₂₃₄₅₆₇₈₉";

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
  if (mode === "digit-by-digit" || mode === "whole-numbers") {
    return applyEnclosedDigits(text, mode);
  }
  const map = Array.from(
    mode === "bold"
      ? BOLD_DIGITS
      : mode === "superscript"
        ? SUPERSCRIPT_DIGITS
        : mode === "subscript"
          ? SUBSCRIPT_DIGITS
          : DOUBLE_STRUCK_DIGITS,
  );
  // Also remap already-styled digits (bold/sans/double-struck) so the
  // digits option works on bold styles whose digits are pre-styled.
  const styledSets = [
    BOLD_DIGITS,
    "𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵",
    DOUBLE_STRUCK_DIGITS,
    SUPERSCRIPT_DIGITS,
    SUBSCRIPT_DIGITS,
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

/**
 * Bubble digits modes (bubble page Decorate panel):
 * - "digit-by-digit": every number becomes circled digits one by one
 *   (10 -> ①⓪); whole enclosed glyphs already in the text expand too.
 * - "whole-numbers": a number with a single enclosed glyph uses it
 *   (10 -> ⑩), keeping the style's own family — circled 0-20,
 *   parenthesized 1-20, negative circled 1-10, double-circled 1-10,
 *   dingbat 1-10. Larger numbers (and leading-zero numbers like 007)
 *   stay digit by digit in that family. Plain/styled digit runs
 *   (squared styles leave digits plain) become circled.
 */
type EnclosedDigitFamily =
  | "circled"
  | "parenthesized"
  | "negative"
  | "double"
  | "dingbat"
  | "negative-dingbat";

const WHOLE_NUMBER_MAX: Record<EnclosedDigitFamily, number> = {
  circled: 20,
  parenthesized: 20,
  negative: 10,
  double: 10,
  dingbat: 10,
  "negative-dingbat": 10,
};

function wholeNumberGlyph(
  family: EnclosedDigitFamily,
  value: number,
): string | null {
  if (value === 0) {
    return family === "negative" ? "\u24FF" : "\u24EA"; // ⓿ / ⓪
  }
  if (value < 1 || value > WHOLE_NUMBER_MAX[family]) return null;
  const start =
    family === "circled"
      ? 0x2460
      : family === "parenthesized"
        ? 0x2474
        : family === "negative"
          ? 0x2776
          : family === "double"
            ? 0x24f5
            : family === "dingbat"
              ? 0x2780
              : 0x278a;
  return String.fromCodePoint(start + value - 1);
}

/** Single-digit glyph in a family (0 falls back where Unicode has none). */
function digitGlyph(family: EnclosedDigitFamily, digit: number): string {
  if (digit === 0) {
    // Parenthesized/double/dingbat have no zero: parenthesized keeps
    // plain 0 (matching the style), the rest use circled ⓪.
    if (family === "parenthesized") return "0";
    return family === "negative" || family === "negative-dingbat"
      ? "\u24FF"
      : "\u24EA";
  }
  return wholeNumberGlyph(family, digit) ?? String(digit);
}

interface DigitGlyphInfo {
  /** Digit string this glyph stands for ("7", or "10" for ⑩) */
  digits: string;
  family: EnclosedDigitFamily | null;
  /** Zero glyphs do not decide the family (⓵⓪ is double, ❶⓿ negative) */
  neutral: boolean;
}

function digitGlyphInfo(char: string): DigitGlyphInfo | null {
  if (/[0-9]/.test(char)) return { digits: char, family: null, neutral: char === "0" };
  const cp = char.codePointAt(0) ?? 0;
  const ranges: readonly (readonly [number, number, EnclosedDigitFamily])[] = [
    [0x2460, 20, "circled"],
    [0x2474, 20, "parenthesized"],
    [0x2776, 10, "negative"],
    [0x24f5, 10, "double"],
    [0x2780, 10, "dingbat"],
    [0x278a, 10, "negative-dingbat"],
  ];
  for (const [start, max, family] of ranges) {
    if (cp >= start && cp < start + max) {
      return { digits: String(cp - start + 1), family, neutral: false };
    }
  }
  if (cp === 0x24ea) return { digits: "0", family: "circled", neutral: true };
  if (cp === 0x24ff) return { digits: "0", family: "negative", neutral: true };
  // Bold / bold-sans / double-struck styled digits -> circled family.
  for (const set of [BOLD_DIGITS, "𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵", DOUBLE_STRUCK_DIGITS]) {
    const idx = Array.from(set).indexOf(char);
    if (idx >= 0) return { digits: String(idx), family: null, neutral: idx === 0 };
  }
  return null;
}

function applyEnclosedDigits(
  text: string,
  mode: "digit-by-digit" | "whole-numbers",
): string {
  const chars = Array.from(text);
  let output = "";
  let i = 0;
  while (i < chars.length) {
    // Leave digits that already carry an enclosing combining mark
    // (halo/boxed/diamond styles) or sit in keycap/lenticular brackets.
    const nextCp = chars[i + 1]?.codePointAt(0) ?? 0;
    if (
      !digitGlyphInfo(chars[i]!) ||
      (nextCp >= 0x20dd && nextCp <= 0x20df) ||
      chars[i - 1] === "[" ||
      chars[i - 1] === "【"
    ) {
      output += chars[i];
      i += 1;
      continue;
    }
    // Maximal run of digit glyphs (any family / plain / styled).
    const run: DigitGlyphInfo[] = [];
    while (i < chars.length) {
      const info = digitGlyphInfo(chars[i]!);
      if (!info) break;
      run.push(info);
      i += 1;
    }
    const digits = run.map((info) => info.digits).join("");
    const family: EnclosedDigitFamily =
      run.find((info) => info.family && !info.neutral)?.family ?? "circled";
    if (mode === "digit-by-digit") {
      output += Array.from(digits)
        .map((d) => digitGlyph(family, Number(d)))
        .join("");
      continue;
    }
    const value = Number(digits);
    const hasLeadingZero = digits.length > 1 && digits.startsWith("0");
    const whole = hasLeadingZero ? null : wholeNumberGlyph(family, value);
    output +=
      whole ??
      Array.from(digits)
        .map((d) => digitGlyph(family, Number(d)))
        .join("");
  }
  return output;
}
