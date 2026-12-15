import {
  enforceInputLimit,
  MAX_COMBINING_MARKS_PER_CHAR,
  splitGraphemes,
} from "@/lib/unicode/limits";
import {
  applyCharMap,
  BOLD_FRAKTUR_MAP,
  BOLD_ITALIC_SANS_MAP,
  BOLD_ITALIC_SERIF_MAP,
  BOLD_SANS_MAP,
  BOLD_SCRIPT_MAP,
  BOLD_SERIF_MAP,
  BUBBLE_MAP,
  CHEROKEE_FANCY_MAP,
  CURRENCY_STYLE_MAP,
  CURVY_SQUIGGLE_MAP,
  DOUBLE_CIRCLED_MAP,
  DOUBLE_STRUCK_MAP,
  FRAKTUR_MAP,
  FULLWIDTH_MAP,
  GREEK_AESTHETIC_MAP,
  ITALIC_SERIF_MAP,
  MIRROR_MAP,
  MONOSPACE_MAP,
  NEGATIVE_CIRCLE_MAP,
  NEGATIVE_SQUARED_MAP,
  PARENTHESIZED_MAP,
  REGIONAL_INDICATOR_MAP,
  RUNIC_MAP,
  SANS_ITALIC_MAP,
  SANS_SERIF_MAP,
  SCRIPT_MAP,
  SMALL_CAPS_MAP,
  SMALL_TEXT_MAP,
  SQUARED_MAP,
  STROKED_LATIN_MAP,
  SUBSCRIPT_FILLED_MAP,
  SUBSCRIPT_MAP,
  SUPERSCRIPT_MAP,
  TINY_TEXT_MAP,
  UPSIDE_DOWN_MAP,
  ZEN_BRUSH_MAP,
  type CharMap,
} from "@/lib/unicode/maps";

// Curated combining marks for Zalgo & Glitch effects
const ZALGO_UP_MARKS = [
  "\u0300",
  "\u0301",
  "\u0302",
  "\u0303",
  "\u0304",
  "\u0306",
  "\u0307",
  "\u0308",
  "\u030A",
  "\u030B",
  "\u030C",
  "\u030F",
  "\u0311",
  "\u033D",
  "\u033E",
  "\u0346",
] as const;

const ZALGO_MID_MARKS = [
  "\u0334",
  "\u0335",
  "\u0336",
  "\u0337",
  "\u0338",
] as const;

const ZALGO_DOWN_MARKS = [
  "\u0316",
  "\u0317",
  "\u0318",
  "\u0319",
  "\u031C",
  "\u031D",
  "\u031E",
  "\u0323",
  "\u0324",
  "\u0325",
  "\u0326",
  "\u0329",
  "\u032C",
  "\u032D",
  "\u032E",
  "\u0330",
] as const;

const GLITCH_MARKS = [
  "\u0336", // combining long stroke overlay
  "\u0334", // combining tilde overlay
  "\u0305", // combining overline
  "\u0332", // combining low line
  "\u034F", // grapheme joiner avoided — use visible marks only:
  "\u0307", // combining dot above
  "\u0323", // combining dot below
  "\u0338", // combining long solidus overlay
].filter((mark) => mark !== "\u034F");

const COMBINING_ACCENT_UP = [
  "\u030A", // combining ring above
  "\u0306", // combining breve
  "\u0303", // combining tilde
  "\u0302", // combining circumflex
  "\u0307", // combining dot above
] as const;

const COMBINING_ACCENT_DOWN = [
  "\u0323", // combining dot below
  "\u032D", // combining circumflex below
  "\u032E", // combining breve below
  "\u0325", // combining ring below
  "\u0330", // combining tilde below
] as const;

const ASCII_ALNUM_REGEX = /^[A-Za-z0-9]$/;

/**
 * Only attach combining marks to single-code-point printable non-whitespace
 * characters (avoiding whitespace, newlines, control chars, and multi-code-point emoji).
 */
function canDecorateWithCombiningMarks(cluster: string): boolean {
  const codePoints = Array.from(cluster);
  if (codePoints.length !== 1) {
    return false;
  }

  const cp = codePoints[0]?.codePointAt(0);
  if (cp === undefined) {
    return false;
  }

  // Skip whitespace and C0/C1 control characters
  if (/^\s$/.test(cluster) || cp < 0x20 || (cp >= 0x7f && cp <= 0x9f)) {
    return false;
  }

  // Skip Astral-plane symbols/emoji (U+1F000+) to prevent rendering corruption
  if (cp >= 0x1f000) {
    return false;
  }

  return true;
}

/**
 * Attaches a fixed sequence of combining marks (strictly capped <= 10/char)
 * to printable non-whitespace characters while leaving emoji and spaces intact.
 */
export function applyCombiningMarks(input: string, marks: string): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }

  const cappedMarks = Array.from(marks)
    .slice(0, MAX_COMBINING_MARKS_PER_CHAR)
    .join("");
  if (!cappedMarks) {
    return safe;
  }

  const clusters = splitGraphemes(safe);
  let output = "";
  for (const cluster of clusters) {
    if (!canDecorateWithCombiningMarks(cluster)) {
      output += cluster;
      continue;
    }
    output += `${cluster}${cappedMarks}`;
  }
  return output;
}

/**
 * Attaches a single Unicode combining enclosing shape (e.g. U+20DD circle,
 * U+20DE square, U+20DF diamond) to Latin letters and digits only so spaces,
 * punctuation, emoji, and connected Urdu/Arabic script stay intact.
 */
export function applyEnclosingMark(input: string, mark: string): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }

  const singleMark = Array.from(mark)[0] ?? "";
  if (!singleMark) {
    return safe;
  }

  const clusters = splitGraphemes(safe);
  let output = "";
  for (const cluster of clusters) {
    if (ASCII_ALNUM_REGEX.test(cluster)) {
      output += `${cluster}${singleMark}`;
    } else {
      output += cluster;
    }
  }
  return output;
}

function clampInput(input: string): string {
  if (!input) {
    return "";
  }
  return enforceInputLimit(input).value;
}

/**
 * Wraps non-empty input with decorative prefix and suffix.
 * Preserves original text (including Urdu, Arabic, emoji, punctuation, and numbers).
 */
export function wrapWithDecoration(
  input: string,
  prefix: string,
  suffix: string,
): string {
  const safe = clampInput(input);
  if (safe.length === 0) {
    return "";
  }
  return `${prefix}${safe}${suffix}`;
}

export function toBold(input: string): string {
  return applyCharMap(clampInput(input), BOLD_SERIF_MAP);
}

export function toBoldSans(input: string): string {
  return applyCharMap(clampInput(input), BOLD_SANS_MAP);
}

export function toBoldFraktur(input: string): string {
  return applyCharMap(clampInput(input), BOLD_FRAKTUR_MAP);
}

export function toBoldItalic(input: string): string {
  return applyCharMap(clampInput(input), BOLD_ITALIC_SERIF_MAP);
}

export function toSansBoldItalic(input: string): string {
  return applyCharMap(clampInput(input), BOLD_ITALIC_SANS_MAP);
}

export function toItalic(input: string): string {
  return applyCharMap(clampInput(input), ITALIC_SERIF_MAP);
}

export function toSansItalic(input: string): string {
  return applyCharMap(clampInput(input), SANS_ITALIC_MAP);
}

export function toScript(input: string): string {
  return applyCharMap(clampInput(input), SCRIPT_MAP);
}

export function toBoldScript(input: string): string {
  return applyCharMap(clampInput(input), BOLD_SCRIPT_MAP);
}

export function toCursiveAesthetic(input: string): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }
  return `✧ ${applyCharMap(safe, SCRIPT_MAP)} ✧`;
}

export function toBoldUnderline(input: string): string {
  return applyCombiningMarks(toBold(input), "\u0332");
}

export function toBoldStrike(input: string): string {
  return applyCombiningMarks(toBoldSans(input), "\u0336");
}

export function toUnderlinedScript(input: string): string {
  return applyMarkToStyledLetters(toScript(input), "\u0332");
}

/** Apply a combining mark only to styled Latin letters/digits (math
 * alphanumeric block, letterlike script capitals, ASCII digits) so Urdu,
 * punctuation, spaces and emoji pass through untouched. */
const LETTERLIKE_GLYPHS: ReadonlySet<string> = new Set(["ℬ","ℰ","ℱ","ℋ","ℐ","ℒ","ℳ","ℛ","ℯ","ℊ","ℴ","ℎ","ℭ","ℌ","ℑ","ℜ","ℨ","ℂ","ℍ","ℕ","ℙ","ℚ","ℝ","ℤ","ᑫ","ǫ","ᵩ"]);

/** Small-capital glyphs that live outside the 0x1d00 block (ʙ ɢ ʜ ɪ ʟ ǫ ʀ
 * ꜰ ꜱ ʏ) so joins/marks/brackets treat the whole small-caps alphabet as
 * styled Latin. Plain x is deliberately absent: Unicode has no small-cap x. */
const SMALL_CAPS_GLYPHS: ReadonlySet<string> = new Set([
  "ᴀ","ʙ","ᴄ","ᴅ","ᴇ","ꜰ","ɢ","ʜ","ɪ","ᴊ","ᴋ","ʟ","ᴍ","ɴ","ᴏ","ᴘ","ǫ","ʀ","ꜱ","ᴛ","ᴜ","ᴠ","ᴡ","ʏ","ᴢ",
]);

/** True for glyphs produced by the styled alphabets (math alphanumeric,
 * letterlike, enclosed bubble/square, superscript/subscript/modifier and
 * small-cap letters, ASCII digits) — never Urdu/Arabic, spaces, punctuation
 * or emoji, so combining marks and separators only touch styled Latin. */
export function isStyledGlyph(cluster: string): boolean {
  const cp = cluster.codePointAt(0) ?? 0;
  return (
    (cp >= 0x1d400 && cp <= 0x1d7ff) || // math alphanumeric
    (cp >= 0x2460 && cp <= 0x24ff) || // circled / parenthesized
    (cp >= 0x1f100 && cp <= 0x1f1ff) || // squared / negative / regional
    (cp >= 0x2070 && cp <= 0x209c) || // superscript / subscript
    (cp >= 0x1d00 && cp <= 0x1d6a) || // small caps / modifier letters
    (cp >= 0xff01 && cp <= 0xff5e) || // fullwidth forms
    cp === 0x00b2 || cp === 0x00b3 || cp === 0x00b9 || // ² ³ ¹
    LETTERLIKE_GLYPHS.has(cluster) ||
    SMALL_CAPS_GLYPHS.has(cluster) ||
    /^[0-9]$/.test(cluster)
  );
}

export function applyMarkToStyledLetters(styled: string, mark: string): string {
  let output = "";
  for (const cluster of splitGraphemes(styled)) {
    output += isStyledGlyph(cluster) ? `${cluster}${mark}` : cluster;
  }
  return output;
}

export type StyledTransform = (input: string) => string;

/** Joins consecutive styled glyphs with a separator (· ✦ ♡ …). Spaces,
 * punctuation, Urdu and emoji act as boundaries and pass through. */
export function joinStyledWith(styled: string, separator: string): string {
  const clusters = splitGraphemes(styled);
  let output = "";
  clusters.forEach((cluster, index) => {
    const prev = clusters[index - 1];
    if (index > 0 && prev !== undefined && isStyledGlyph(cluster) && isStyledGlyph(prev)) {
      output += separator;
    }
    output += cluster;
  });
  return output;
}

/** Alternates two styled alphabets letter by letter (digits included). */
export function alternateStyled(input: string, first: StyledTransform, second: StyledTransform): string {
  const safe = clampInput(input);
  let index = 0;
  return safe.replace(/[A-Za-z0-9]/g, (ch) => {
    const fn = index % 2 === 0 ? first : second;
    index += 1;
    return fn(ch);
  });
}

/** Alternates two styled alphabets word by word. */
export function wordAlternateStyled(input: string, first: StyledTransform, second: StyledTransform): string {
  const safe = clampInput(input);
  let index = 0;
  return safe.replace(/[A-Za-z0-9]+/g, (word) => {
    const fn = index % 2 === 0 ? first : second;
    index += 1;
    return fn(word);
  });
}

/** First letter of each word in one alphabet, the rest in another. */
export function initialStyled(input: string, head: StyledTransform, tail: StyledTransform): string {
  const safe = clampInput(input);
  return safe.replace(/[A-Za-z]+/g, (word) => {
    const [first, ...rest] = Array.from(word);
    return `${first ? head(first.toUpperCase()) : ""}${tail(rest.join(""))}`;
  });
}

/** Wraps every word (whitespace preserved) in a small frame. */
export function frameEachWord(styled: string, prefix: string, suffix: string): string {
  if (!styled) return "";
  return styled
    .split(/(\s+)/)
    .map((part) =>
      /^\s+$/.test(part) || part === "" || ![...part].some((ch) => isStyledGlyph(ch))
        ? part
        : `${prefix}${part}${suffix}`,
    )
    .join("");
}

/** Wraps each styled glyph in brackets, e.g. ❮𝒜❯. */
export function bracketEachStyled(styled: string, open: string, close: string): string {
  return splitGraphemes(styled)
    .map((cluster) => (isStyledGlyph(cluster) ? `${open}${cluster}${close}` : cluster))
    .join("");
}

/** Cursive line-mark variants (combining marks on script alphabets). */
export function toDoubleUnderlinedScript(input: string): string {
  return applyMarkToStyledLetters(toScript(input), "\u0333");
}

export function toOverlinedScript(input: string): string {
  return applyMarkToStyledLetters(toScript(input), "\u0305");
}

export function toWavyScript(input: string): string {
  return applyMarkToStyledLetters(toScript(input), "\u0330");
}

export function toDottedScript(input: string): string {
  return applyMarkToStyledLetters(toScript(input), "\u0324");
}

export function toUnderlinedBoldScript(input: string): string {
  return applyMarkToStyledLetters(toBoldScript(input), "\u0332");
}

export function toStruckBoldScript(input: string): string {
  return applyMarkToStyledLetters(toBoldScript(input), "\u0336");
}

/** Bold line-mark variants (combining marks on bold alphabets only). */
export function toDoubleUnderlinedBold(input: string): string {
  return applyMarkToStyledLetters(toBold(input), "\u0333");
}
export function toOverlinedBold(input: string): string {
  return applyMarkToStyledLetters(toBoldSans(input), "\u0305");
}
export function toWavyBold(input: string): string {
  return applyMarkToStyledLetters(toBold(input), "\u0330");
}
export function toDottedBold(input: string): string {
  return applyMarkToStyledLetters(toBoldSans(input), "\u0324");
}
export function toStruckBoldSerif(input: string): string {
  return applyMarkToStyledLetters(toBold(input), "\u0336");
}
export function toUnderlinedBoldItalic(input: string): string {
  return applyMarkToStyledLetters(toBoldItalic(input), "\u0332");
}
export function toSpacedBoldItalic(input: string): string {
  return toSpacedWithOptionalMap(input, BOLD_ITALIC_SERIF_MAP);
}
export function toSpacedSansBoldItalic(input: string): string {
  return toSpacedWithOptionalMap(input, BOLD_ITALIC_SANS_MAP);
}
export function toSpacedBoldGothic(input: string): string {
  return toSpacedWithOptionalMap(input, BOLD_FRAKTUR_MAP);
}
/** Bold expansion v2: more alphabet × line-mark combinations. Marks attach
 * only to styled Latin letters/digits (applyMarkToStyledLetters), so Urdu,
 * emoji, spaces and punctuation pass through untouched. */
export function toDoubleUnderlinedBoldSans(input: string): string {
  return applyMarkToStyledLetters(toBoldSans(input), "\u0333");
}
export function toWavyBoldSans(input: string): string {
  return applyMarkToStyledLetters(toBoldSans(input), "\u0330");
}
export function toSlashedBoldSans(input: string): string {
  return applyMarkToStyledLetters(toBoldSans(input), "\u0338");
}
export function toOverlinedBoldSerif(input: string): string {
  return applyMarkToStyledLetters(toBold(input), "\u0305");
}
export function toDottedBoldSerif(input: string): string {
  return applyMarkToStyledLetters(toBold(input), "\u0324");
}
export function toStruckBoldItalic(input: string): string {
  return applyMarkToStyledLetters(toBoldItalic(input), "\u0336");
}
export function toDoubleUnderlinedBoldItalic(input: string): string {
  return applyMarkToStyledLetters(toBoldItalic(input), "\u0333");
}
export function toWavyBoldItalic(input: string): string {
  return applyMarkToStyledLetters(toBoldItalic(input), "\u0330");
}
export function toUnderlinedSansBoldItalic(input: string): string {
  return applyMarkToStyledLetters(toSansBoldItalic(input), "\u0332");
}
export function toStruckSansBoldItalic(input: string): string {
  return applyMarkToStyledLetters(toSansBoldItalic(input), "\u0336");
}
export function toStruckBoldGothic(input: string): string {
  return applyMarkToStyledLetters(toBoldFraktur(input), "\u0336");
}
export function toDoubleUnderlinedBoldGothic(input: string): string {
  return applyMarkToStyledLetters(toBoldFraktur(input), "\u0333");
}
export function toDoubleUnderlinedBoldScript(input: string): string {
  return applyMarkToStyledLetters(toBoldScript(input), "\u0333");
}
export function toWavyBoldScript(input: string): string {
  return applyMarkToStyledLetters(toBoldScript(input), "\u0330");
}

/** Italic page variants: line marks on the true italic alphabets. Marks
 * attach only to styled Latin letters/digits (incl. ℎ U+210E), so Urdu,
 * emoji, spaces and punctuation pass through untouched. Unicode has no
 * italic digits, so digits stay upright (and receive marks like letters). */
export function toUnderlinedItalic(input: string): string {
  return applyMarkToStyledLetters(toItalic(input), "\u0332");
}
export function toStruckItalic(input: string): string {
  return applyMarkToStyledLetters(toItalic(input), "\u0336");
}
export function toDoubleUnderlinedItalic(input: string): string {
  return applyMarkToStyledLetters(toItalic(input), "\u0333");
}
export function toWavyItalic(input: string): string {
  return applyMarkToStyledLetters(toItalic(input), "\u0330");
}
export function toDottedItalic(input: string): string {
  return applyMarkToStyledLetters(toItalic(input), "\u0324");
}
export function toOverlinedItalic(input: string): string {
  return applyMarkToStyledLetters(toItalic(input), "\u0305");
}
export function toSlashedItalic(input: string): string {
  return applyMarkToStyledLetters(toItalic(input), "\u0338");
}
export function toUnderlinedSansItalic(input: string): string {
  return applyMarkToStyledLetters(toSansItalic(input), "\u0332");
}
export function toStruckSansItalic(input: string): string {
  return applyMarkToStyledLetters(toSansItalic(input), "\u0336");
}
export function toDoubleUnderlinedSansItalic(input: string): string {
  return applyMarkToStyledLetters(toSansItalic(input), "\u0333");
}
export function toWavySansItalic(input: string): string {
  return applyMarkToStyledLetters(toSansItalic(input), "\u0330");
}
export function toCircledItalic(input: string): string {
  return applyMarkToStyledLetters(toItalic(input), "\u20DD");
}
export function toCircledSansItalic(input: string): string {
  return applyMarkToStyledLetters(toSansItalic(input), "\u20DD");
}
export function toSpacedSansItalic(input: string): string {
  return toSpacedWithOptionalMap(input, SANS_ITALIC_MAP);
}

/** ASCII-only case forcing, then an italic alphabet (Urdu/emoji untouched). */
function toCaseWith(input: string, map: CharMap, upper: boolean): string {
  const safe = clampInput(input).replace(/[A-Za-z]/g, (ch) =>
    upper ? ch.toUpperCase() : ch.toLowerCase(),
  );
  return applyCharMap(safe, map);
}
export function toItalicCaps(input: string): string {
  return toCaseWith(input, ITALIC_SERIF_MAP, true);
}
export function toSansItalicCaps(input: string): string {
  return toCaseWith(input, SANS_ITALIC_MAP, true);
}
export function toSansBoldItalicCaps(input: string): string {
  return toCaseWith(input, BOLD_ITALIC_SANS_MAP, true);
}
export function toItalicLowercase(input: string): string {
  return toCaseWith(input, ITALIC_SERIF_MAP, false);
}
export function toSansItalicLowercase(input: string): string {
  return toCaseWith(input, SANS_ITALIC_MAP, false);
}
export function toBoldItalicLowercase(input: string): string {
  return toCaseWith(input, BOLD_ITALIC_SERIF_MAP, false);
}
export function toSansBoldItalicLowercase(input: string): string {
  return toCaseWith(input, BOLD_ITALIC_SANS_MAP, false);
}

/** Italic capital leading into small caps / superscript hybrids. */
function toHeadMix(input: string, headMap: CharMap, tailMap: CharMap): string {
  const safe = clampInput(input);
  if (!safe) return "";
  return safe.replace(/[A-Za-z]+/g, (word) => {
    const [first, ...rest] = Array.from(word);
    const head = first ? applyCharMap(first.toUpperCase(), headMap) : "";
    const tail = applyCharMap(rest.join(""), tailMap);
    return `${head}${tail}`;
  });
}
export function toSmallCapsItalicMix(input: string): string {
  return toHeadMix(input, ITALIC_SERIF_MAP, SMALL_CAPS_MAP);
}
export function toSmallCapsSansItalicMix(input: string): string {
  return toHeadMix(input, SANS_ITALIC_MAP, SMALL_CAPS_MAP);
}
export function toSmallCapsBoldItalicMix(input: string): string {
  return toHeadMix(input, BOLD_ITALIC_SERIF_MAP, SMALL_CAPS_MAP);
}
export function toSuperscriptItalicMix(input: string): string {
  return toHeadMix(input, ITALIC_SERIF_MAP, SUPERSCRIPT_MAP);
}

/** Cursive consistency expansion: caps/lowercase, line marks, circled,
 * mixes and wide spacing for the script alphabets. Combining marks attach
 * only to styled Latin letters/digits (applyMarkToStyledLetters), so Urdu,
 * emoji, spaces and punctuation pass through untouched. Unicode has no
 * script digits, so digits stay upright (and receive marks like letters). */
export function toScriptCaps(input: string): string {
  return toCaseWith(input, SCRIPT_MAP, true);
}
export function toScriptLowercase(input: string): string {
  return toCaseWith(input, SCRIPT_MAP, false);
}
export function toBoldScriptCaps(input: string): string {
  return toCaseWith(input, BOLD_SCRIPT_MAP, true);
}
export function toBoldScriptLowercase(input: string): string {
  return toCaseWith(input, BOLD_SCRIPT_MAP, false);
}
export function toStruckScript(input: string): string {
  return applyMarkToStyledLetters(toScript(input), "\u0336");
}
export function toSlashedScript(input: string): string {
  return applyMarkToStyledLetters(toScript(input), "\u0338");
}
export function toCircledScript(input: string): string {
  return applyMarkToStyledLetters(toScript(input), "\u20DD");
}
export function toSlashedBoldScript(input: string): string {
  return applyMarkToStyledLetters(toBoldScript(input), "\u0338");
}
export function toOverlinedBoldScript(input: string): string {
  return applyMarkToStyledLetters(toBoldScript(input), "\u0305");
}
export function toDottedBoldScript(input: string): string {
  return applyMarkToStyledLetters(toBoldScript(input), "\u0324");
}
export function toCircledBoldScript(input: string): string {
  return applyMarkToStyledLetters(toBoldScript(input), "\u20DD");
}
export function toSmallCapsBoldScriptMix(input: string): string {
  return toHeadMix(input, BOLD_SCRIPT_MAP, SMALL_CAPS_MAP);
}
export function toSuperscriptScriptMix(input: string): string {
  return toHeadMix(input, SCRIPT_MAP, SUPERSCRIPT_MAP);
}

/** Extra-wide letter spacing (double spaces) for script alphabets.
 * Pure Urdu/Arabic input is returned untouched so connected letters are
 * never split apart (same guard as the single-spaced variants). */
function toWideSpacedWithMap(input: string, map: CharMap): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }
  if (HAS_ARABIC_SCRIPT.test(safe) && !HAS_ASCII_PRINTABLE.test(safe)) {
    return safe;
  }
  return safe
    .split("\n")
    .map((line) => splitGraphemes(applyCharMap(line, map)).join("  "))
    .join("\n");
}
export function toWideSpacedScript(input: string): string {
  return toWideSpacedWithMap(input, SCRIPT_MAP);
}
export function toWideSpacedBoldScript(input: string): string {
  return toWideSpacedWithMap(input, BOLD_SCRIPT_MAP);
}

/** Gothic page variants: caps/lowercase, wide spacing, head mixes,
 * alternating fraktur weights and line marks on the two blackletter
 * alphabets. Marks attach only to styled Latin letters/digits (incl.
 * letterlike ℭℌℑℜℨ), so Urdu, emoji, spaces and punctuation pass through
 * untouched. Unicode has no fraktur digits, so digits stay upright. */
export function toGothicCaps(input: string): string {
  return toCaseWith(input, FRAKTUR_MAP, true);
}
export function toGothicLowercase(input: string): string {
  return toCaseWith(input, FRAKTUR_MAP, false);
}
export function toBoldGothicCaps(input: string): string {
  return toCaseWith(input, BOLD_FRAKTUR_MAP, true);
}
export function toBoldGothicLowercase(input: string): string {
  return toCaseWith(input, BOLD_FRAKTUR_MAP, false);
}
export function toDoubleStruckCaps(input: string): string {
  return toCaseWith(input, DOUBLE_STRUCK_MAP, true);
}
export function toDoubleStruckLowercase(input: string): string {
  return toCaseWith(input, DOUBLE_STRUCK_MAP, false);
}
export function toWideSpacedGothic(input: string): string {
  return toWideSpacedWithMap(input, FRAKTUR_MAP);
}
export function toWideSpacedBoldGothic(input: string): string {
  return toWideSpacedWithMap(input, BOLD_FRAKTUR_MAP);
}
export function toSpacedRunic(input: string): string {
  return toSpacedWithOptionalMap(input, RUNIC_MAP);
}
export function toSmallCapsGothicMix(input: string): string {
  return toHeadMix(input, FRAKTUR_MAP, SMALL_CAPS_MAP);
}
export function toSmallCapsBoldGothicMix(input: string): string {
  return toHeadMix(input, BOLD_FRAKTUR_MAP, SMALL_CAPS_MAP);
}
export function toSuperscriptGothicMix(input: string): string {
  return toHeadMix(input, FRAKTUR_MAP, SUPERSCRIPT_MAP);
}
export function toSuperscriptBoldGothicMix(input: string): string {
  return toHeadMix(input, BOLD_FRAKTUR_MAP, SUPERSCRIPT_MAP);
}
export function toBoldGothicInitial(input: string): string {
  return toHeadMix(input, BOLD_FRAKTUR_MAP, FRAKTUR_MAP);
}
export function toGothicMixed(input: string): string {
  return toHeadMix(input, FRAKTUR_MAP, BOLD_FRAKTUR_MAP);
}
export function toBlackletterOutlineMix(input: string): string {
  return toHeadMix(input, DOUBLE_STRUCK_MAP, BOLD_FRAKTUR_MAP);
}
export function toRunicGothicMix(input: string): string {
  return toHeadMix(input, RUNIC_MAP, FRAKTUR_MAP);
}
/** Alternate fraktur / bold fraktur per Latin letter (yaytext-style). */
function toAlternatingGothicWith(input: string, startBold: boolean): string {
  const safe = clampInput(input);
  let letterIndex = 0;
  return safe.replace(/[A-Za-z]/g, (ch) => {
    const useBold = letterIndex % 2 === 0 ? startBold : !startBold;
    letterIndex += 1;
    return applyCharMap(ch, useBold ? BOLD_FRAKTUR_MAP : FRAKTUR_MAP);
  });
}
export function toAlternatingGothic(input: string): string {
  return toAlternatingGothicWith(input, false);
}
export function toAlternatingBoldGothic(input: string): string {
  return toAlternatingGothicWith(input, true);
}
export function toStruckGothic(input: string): string {
  return applyMarkToStyledLetters(toFraktur(input), "\u0336");
}
export function toDoubleUnderlinedGothic(input: string): string {
  return applyMarkToStyledLetters(toFraktur(input), "\u0333");
}
export function toWavyGothic(input: string): string {
  return applyMarkToStyledLetters(toFraktur(input), "\u0330");
}
export function toDottedGothic(input: string): string {
  return applyMarkToStyledLetters(toFraktur(input), "\u0324");
}
export function toOverlinedGothic(input: string): string {
  return applyMarkToStyledLetters(toFraktur(input), "\u0305");
}
export function toSlashedGothic(input: string): string {
  return applyMarkToStyledLetters(toFraktur(input), "\u0338");
}
export function toCircledGothic(input: string): string {
  return applyMarkToStyledLetters(toFraktur(input), "\u20DD");
}
export function toWavyBoldGothic(input: string): string {
  return applyMarkToStyledLetters(toBoldFraktur(input), "\u0330");
}
export function toDottedBoldGothic(input: string): string {
  return applyMarkToStyledLetters(toBoldFraktur(input), "\u0324");
}
export function toOverlinedBoldGothic(input: string): string {
  return applyMarkToStyledLetters(toBoldFraktur(input), "\u0305");
}
export function toSlashedBoldGothic(input: string): string {
  return applyMarkToStyledLetters(toBoldFraktur(input), "\u0338");
}
export function toCircledBoldGothic(input: string): string {
  return applyMarkToStyledLetters(toBoldFraktur(input), "\u20DD");
}


/** Bubble page variants. Caps-only alphabets (negative circled 🅐,
 * squared 🄰, negative squared 🅰) fold BOTH cases to the capital glyph
 * via buildCaseFoldedMap, so no plain lowercase ever leaks through.
 * Combining line marks attach only to enclosed Latin letters/digits;
 * Urdu, emoji, spaces and punctuation pass through untouched. */
export function toWideSpacedBubble(input: string): string {
  return toWideSpacedWithMap(input, BUBBLE_MAP);
}
export function toBubbleCaps(input: string): string {
  return toCaseWith(input, BUBBLE_MAP, true);
}
export function toBubbleLowercase(input: string): string {
  return toCaseWith(input, BUBBLE_MAP, false);
}
/** aLtErNaTiNg case inside circled letters (per Latin letter). */
export function toAlternatingCaseBubble(input: string): string {
  const safe = clampInput(input);
  let letterIndex = 0;
  return safe.replace(/[A-Za-z0-9]/g, (ch) => {
    if (/[0-9]/.test(ch)) return applyCharMap(ch, BUBBLE_MAP);
    const cased =
      letterIndex % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase();
    letterIndex += 1;
    return applyCharMap(cased, BUBBLE_MAP);
  });
}
export function toSpacedParenthesized(input: string): string {
  return toSpacedWithOptionalMap(input, PARENTHESIZED_MAP);
}
export function toParenthesizedCaps(input: string): string {
  return toCaseWith(input, PARENTHESIZED_MAP, true);
}
export function toParenthesizedLowercase(input: string): string {
  return toCaseWith(input, PARENTHESIZED_MAP, false);
}
/** Ringed combining circle (U+20DD) letters with letter spacing. */
export function toSpacedHaloCircled(input: string): string {
  const safe = clampInput(input);
  if (!safe) return "";
  if (HAS_ARABIC_SCRIPT.test(safe) && !HAS_ASCII_PRINTABLE.test(safe)) {
    return safe;
  }
  return safe
    .split("\n")
    .map((line) => splitGraphemes(toHaloCircled(line)).join(" "))
    .join("\n");
}
/** Sentence case inside circled letters: first Latin letter capital,
 * the rest lowercase (digits circled). */
export function toSentenceCaseBubble(input: string): string {
  const safe = clampInput(input);
  let seenLetter = false;
  return safe.replace(/[A-Za-z0-9]/g, (ch) => {
    if (/[0-9]/.test(ch)) return applyCharMap(ch, BUBBLE_MAP);
    const cased = seenLetter ? ch.toLowerCase() : ch.toUpperCase();
    seenLetter = true;
    return applyCharMap(cased, BUBBLE_MAP);
  });
}
export function toDoubleCircled(input: string): string {
  return applyCharMap(clampInput(input), DOUBLE_CIRCLED_MAP);
}
/** Black (negative circled) word-initial, circled rest. */
export function toBubbleInitial(input: string): string {
  return toHeadMix(input, NEGATIVE_CIRCLE_MAP, BUBBLE_MAP);
}
/** Alternate circled / negative-circled per Latin letter or digit. */
function toAlternatingEnclosed(
  input: string,
  firstMap: CharMap,
  secondMap: CharMap,
): string {
  const safe = clampInput(input);
  let index = 0;
  return safe.replace(/[A-Za-z0-9]/g, (ch) => {
    const map = index % 2 === 0 ? firstMap : secondMap;
    index += 1;
    return applyCharMap(ch, map);
  });
}
export function toBlackWhiteBubble(input: string): string {
  return toAlternatingEnclosed(input, BUBBLE_MAP, NEGATIVE_CIRCLE_MAP);
}
export function toSmallCapsBubbleMix(input: string): string {
  return toHeadMix(input, BUBBLE_MAP, SMALL_CAPS_MAP);
}
export function toWideSpacedNegativeCircle(input: string): string {
  return toWideSpacedWithMap(input, NEGATIVE_CIRCLE_MAP);
}
export function toWideSpacedSquared(input: string): string {
  return toWideSpacedWithMap(input, SQUARED_MAP);
}
export function toSpacedNegativeSquared(input: string): string {
  return toSpacedWithOptionalMap(input, NEGATIVE_SQUARED_MAP);
}
export function toWideSpacedNegativeSquared(input: string): string {
  return toWideSpacedWithMap(input, NEGATIVE_SQUARED_MAP);
}
export function toAlternatingBlackSquare(input: string): string {
  return toAlternatingEnclosed(
    input,
    NEGATIVE_CIRCLE_MAP,
    NEGATIVE_SQUARED_MAP,
  );
}
/** Filled-squared word-initial, negative-circled rest. */
export function toBlackSquareInitial(input: string): string {
  return toHeadMix(input, NEGATIVE_SQUARED_MAP, NEGATIVE_CIRCLE_MAP);
}

/** Attach a line mark only to enclosed letters/digits (circled,
 * parenthesized, squared, negative forms, dingbat digits) and plain
 * ASCII digits (squared/parenthesized styles leave some digits plain),
 * so Urdu, emoji, spaces and punctuation stay untouched. */
function applyMarkToEnclosed(styled: string, mark: string): string {
  let output = "";
  for (const cluster of splitGraphemes(styled)) {
    const cp = cluster.codePointAt(0) ?? 0;
    const isEnclosed =
      (cp >= 0x2460 && cp <= 0x24ff) ||
      (cp >= 0x2776 && cp <= 0x2793) ||
      (cp >= 0x1f110 && cp <= 0x1f189) ||
      /^[0-9]$/.test(cluster);
    output += isEnclosed ? `${cluster}${mark}` : cluster;
  }
  return output;
}
export function toUnderlinedBubble(input: string): string {
  return applyMarkToEnclosed(toBubble(input), "\u0332");
}
export function toStruckBubble(input: string): string {
  return applyMarkToEnclosed(toBubble(input), "\u0336");
}
export function toDoubleUnderlinedBubble(input: string): string {
  return applyMarkToEnclosed(toBubble(input), "\u0333");
}
export function toWavyBubble(input: string): string {
  return applyMarkToEnclosed(toBubble(input), "\u0330");
}
export function toDottedBubble(input: string): string {
  return applyMarkToEnclosed(toBubble(input), "\u0324");
}
export function toOverlinedBubble(input: string): string {
  return applyMarkToEnclosed(toBubble(input), "\u0305");
}
export function toSlashedBubble(input: string): string {
  return applyMarkToEnclosed(toBubble(input), "\u0338");
}
export function toUnderlinedNegativeCircle(input: string): string {
  return applyMarkToEnclosed(toNegativeCircle(input), "\u0332");
}
export function toUnderlinedSquared(input: string): string {
  return applyMarkToEnclosed(toSquared(input), "\u0332");
}
export function toUnderlinedNegativeSquared(input: string): string {
  return applyMarkToEnclosed(toNegativeSquared(input), "\u0332");
}

/** Bold letters inside combining enclosing circles (U+20DD). */
export function toCircledBold(input: string): string {
  return applyMarkToStyledLetters(toBold(input), "\u20DD");
}

/** ASCII-only uppercase, then a bold alphabet (Urdu/emoji untouched). */
function toBoldCapsWith(input: string, map: CharMap): string {
  const safe = clampInput(input).replace(/[a-z]/g, (ch) => ch.toUpperCase());
  return applyCharMap(safe, map);
}
export function toBoldCaps(input: string): string {
  return toBoldCapsWith(input, BOLD_SERIF_MAP);
}
export function toBoldSansCaps(input: string): string {
  return toBoldCapsWith(input, BOLD_SANS_MAP);
}
export function toBoldItalicCaps(input: string): string {
  return toBoldCapsWith(input, BOLD_ITALIC_SERIF_MAP);
}

/** Bold sans capital leading into small caps. */
export function toSmallCapsBoldSansMix(input: string): string {
  const safe = clampInput(input);
  if (!safe) return "";
  return safe.replace(/[A-Za-z]+/g, (word) => {
    const [first, ...rest] = Array.from(word);
    const head = first
      ? applyCharMap(first.toUpperCase(), BOLD_SANS_MAP)
      : "";
    const tail = applyCharMap(rest.join(""), SMALL_CAPS_MAP);
    return `${head}${tail}`;
  });
}

/** Bold capital leading into superscript letters. */
export function toSuperscriptBoldMix(input: string): string {
  const safe = clampInput(input);
  if (!safe) return "";
  return safe.replace(/[A-Za-z]+/g, (word) => {
    const [first, ...rest] = Array.from(word);
    const head = first ? applyCharMap(first.toUpperCase(), BOLD_SERIF_MAP) : "";
    const tail = applyCharMap(rest.join(""), SUPERSCRIPT_MAP);
    return `${head}${tail}`;
  });
}

/** Bold capital leading into small caps (biofonts-style hybrid). */
export function toSmallCapsBoldMix(input: string): string {
  const safe = clampInput(input);
  if (!safe) return "";
  return safe.replace(/[A-Za-z]+/g, (word) => {
    const [first, ...rest] = Array.from(word);
    const head = first ? applyCharMap(first.toUpperCase(), BOLD_SERIF_MAP) : "";
    const tail = applyCharMap(rest.join(""), SMALL_CAPS_MAP);
    return `${head}${tail}`;
  });
}

/**
 * Small-caps cursive mix: word-initial capitals become script capitals,
 * remaining letters become small caps (wpcalc-style hybrid). Non-Latin
 * text, digits, emoji and punctuation pass through unchanged.
 */
export function toSmallCapsCursiveMix(input: string): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }
  return safe.replace(/[A-Za-z]+/g, (word) => {
    const [first, ...rest] = Array.from(word);
    const head = first ? applyCharMap(first.toUpperCase(), SCRIPT_MAP) : "";
    const tail = applyCharMap(rest.join(""), SMALL_CAPS_MAP);
    return `${head}${tail}`;
  });
}

export function toUnderlinedGothic(input: string): string {
  return applyMarkToStyledLetters(toFraktur(input), "\u0332");
}

export function toNordicRunic(input: string): string {
  return applyCharMap(clampInput(input), RUNIC_MAP);
}

export function toSmallText(input: string): string {
  return applyCharMap(clampInput(input), SMALL_TEXT_MAP);
}

export function toStrokedLatin(input: string): string {
  return applyCharMap(clampInput(input), STROKED_LATIN_MAP);
}

export function toCurrencyStyle(input: string): string {
  return applyCharMap(clampInput(input), CURRENCY_STYLE_MAP);
}

/**
 * Converts Latin letters to Regional Indicator Symbols (🇦..🇿) with safe
 * single-space separation between adjacent indicators so consecutive letters
 * never collapse into unintended country flag ligatures.
 */
export function toRegionalIndicator(input: string): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }

  const clusters = splitGraphemes(safe);
  let output = "";
  let prevWasIndicator = false;

  for (let i = 0; i < clusters.length; i += 1) {
    const cluster = clusters[i] ?? "";
    const mapped = REGIONAL_INDICATOR_MAP[cluster];

    if (mapped !== undefined) {
      if (prevWasIndicator) {
        output += " ";
      }
      output += mapped;
      prevWasIndicator = true;
      continue;
    }

    if (cluster === " " && prevWasIndicator) {
      const next = clusters[i + 1] ?? "";
      if (REGIONAL_INDICATOR_MAP[next] !== undefined) {
        output += "  ";
        prevWasIndicator = false;
        continue;
      }
    }

    output += cluster;
    prevWasIndicator = false;
  }

  return output;
}

export function toHaloCircled(input: string): string {
  return applyEnclosingMark(input, "\u20DD");
}

export function toBoxedCombining(input: string): string {
  return applyEnclosingMark(input, "\u20DE");
}

export function toDiamondEnclosed(input: string): string {
  return applyEnclosingMark(input, "\u20DF");
}

export function toUnderline(input: string): string {
  return applyCombiningMarks(input, "\u0332");
}

export function toDoubleUnderline(input: string): string {
  return applyCombiningMarks(input, "\u0333");
}

export function toStrikethrough(input: string): string {
  return applyCombiningMarks(input, "\u0336");
}

export function toSlashThrough(input: string): string {
  return applyCombiningMarks(input, "\u0338");
}

export function toOverline(input: string): string {
  return applyCombiningMarks(input, "\u0305");
}

export function toTopBottomLine(input: string): string {
  return applyCombiningMarks(input, "\u0305\u0332");
}

export function toWavyStrike(input: string): string {
  return applyCombiningMarks(input, "\u0334");
}

export function toFraktur(input: string): string {
  return applyCharMap(clampInput(input), FRAKTUR_MAP);
}

export function toDoubleStruck(input: string): string {
  return applyCharMap(clampInput(input), DOUBLE_STRUCK_MAP);
}

export function toBubble(input: string): string {
  return applyCharMap(clampInput(input), BUBBLE_MAP);
}

export function toNegativeCircle(input: string): string {
  return applyCharMap(clampInput(input), NEGATIVE_CIRCLE_MAP);
}

export function toParenthesized(input: string): string {
  return applyCharMap(clampInput(input), PARENTHESIZED_MAP);
}

export function toSquared(input: string): string {
  return applyCharMap(clampInput(input), SQUARED_MAP);
}

export function toNegativeSquared(input: string): string {
  return applyCharMap(clampInput(input), NEGATIVE_SQUARED_MAP);
}

export function toSmallCaps(input: string): string {
  return applyCharMap(clampInput(input), SMALL_CAPS_MAP);
}

export function toSuperscript(input: string): string {
  return applyCharMap(clampInput(input), SUPERSCRIPT_MAP);
}

export function toSubscript(input: string): string {
  return applyCharMap(clampInput(input), SUBSCRIPT_MAP);
}

export function toTinyText(input: string): string {
  return applyCharMap(clampInput(input), TINY_TEXT_MAP);
}

export function toMonospace(input: string): string {
  return applyCharMap(clampInput(input), MONOSPACE_MAP);
}

export function toSansSerif(input: string): string {
  return applyCharMap(clampInput(input), SANS_SERIF_MAP);
}

const HAS_ASCII_PRINTABLE = /[\x21-\x7E]/;
const HAS_ARABIC_SCRIPT = /\p{Script=Arabic}/u;

export function toFullwidth(input: string): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }
  // Preserve pure non-Latin strings (e.g. Urdu/Arabic) verbatim without altering spaces
  if (!HAS_ASCII_PRINTABLE.test(safe)) {
    return safe;
  }
  return applyCharMap(safe, FULLWIDTH_MAP);
}

export function toVaporwave(input: string): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }
  // Never split connected Arabic/Urdu script letters apart
  if (HAS_ARABIC_SCRIPT.test(safe) && !HAS_ASCII_PRINTABLE.test(safe)) {
    return safe;
  }

  // Aesthetic wide spacing between fullwidth glyphs while keeping line breaks intact
  const lines = safe.split("\n");
  return lines
    .map((line) => {
      const fullwidthClusters = splitGraphemes(
        applyCharMap(line, FULLWIDTH_MAP),
      );
      return fullwidthClusters.join(" ");
    })
    .join("\n");
}

function toSpacedWithOptionalMap(input: string, map?: CharMap): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }
  // Never split connected Arabic/Urdu script letters apart
  if (HAS_ARABIC_SCRIPT.test(safe) && !HAS_ASCII_PRINTABLE.test(safe)) {
    return safe;
  }

  const lines = safe.split("\n");
  return lines
    .map((line) =>
      splitGraphemes(map ? applyCharMap(line, map) : line).join(" "),
    )
    .join("\n");
}

export function toSpacedText(input: string): string {
  return toSpacedWithOptionalMap(input);
}

export function toAestheticSpaced(input: string): string {
  return toSpacedWithOptionalMap(input, SMALL_CAPS_MAP);
}

export function toSpacedItalic(input: string): string {
  return toSpacedWithOptionalMap(input, ITALIC_SERIF_MAP);
}

export function toSpacedScript(input: string): string {
  return toSpacedWithOptionalMap(input, SCRIPT_MAP);
}

export function toSpacedGothic(input: string): string {
  return toSpacedWithOptionalMap(input, FRAKTUR_MAP);
}

export function toSpacedBubble(input: string): string {
  return toSpacedWithOptionalMap(input, BUBBLE_MAP);
}

export function toReversedText(input: string): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }

  // Grapheme-safe reversal so emoji and surrogate pairs never corrupt
  return splitGraphemes(safe).reverse().join("");
}

export function toUpsideDown(input: string): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }

  const mapped = applyCharMap(safe, UPSIDE_DOWN_MAP);
  return splitGraphemes(mapped).reverse().join("");
}

export function toMirrorText(input: string): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }

  const mapped = applyCharMap(safe, MIRROR_MAP);
  return splitGraphemes(mapped).reverse().join("");
}

/**
 * Deterministic Zalgo transformation strictly capped at <= 10 combining marks
 * per base character (PRD Section 3.4 & 16.1).
 * Deterministic selection guarantees hydration safety, stable live typing, and
 * exact expected-output unit testing.
 */
export function toZalgo(
  input: string,
  marksPerChar: number = 6,
): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }

  const clampedMarks = Math.max(
    0,
    Math.min(MAX_COMBINING_MARKS_PER_CHAR, Math.floor(marksPerChar)),
  );
  if (clampedMarks === 0) {
    return safe;
  }

  const clusters = splitGraphemes(safe);
  let output = "";

  for (let index = 0; index < clusters.length; index += 1) {
    const cluster = clusters[index] ?? "";
    if (!canDecorateWithCombiningMarks(cluster)) {
      output += cluster;
      continue;
    }

    const cp = cluster.codePointAt(0) ?? 0;
    let seed = (cp * 31 + (index + 1) * 17) >>> 0;
    let decorated = cluster;

    for (let m = 0; m < clampedMarks; m += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const bucket = m % 3;
      if (bucket === 0) {
        decorated += ZALGO_UP_MARKS[seed % ZALGO_UP_MARKS.length] ?? "";
      } else if (bucket === 1) {
        decorated += ZALGO_DOWN_MARKS[seed % ZALGO_DOWN_MARKS.length] ?? "";
      } else {
        decorated += ZALGO_MID_MARKS[seed % ZALGO_MID_MARKS.length] ?? "";
      }
    }

    output += decorated;
  }

  return output;
}

/**
 * Deterministic Glitch transformation strictly capped at <= 10 combining marks
 * per base character (PRD Section 3.4 & 16.1).
 */
export function toGlitch(
  input: string,
  marksPerChar: number = 3,
): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }

  const clampedMarks = Math.max(
    0,
    Math.min(MAX_COMBINING_MARKS_PER_CHAR, Math.floor(marksPerChar)),
  );
  if (clampedMarks === 0) {
    return safe;
  }

  const clusters = splitGraphemes(safe);
  let output = "";

  for (let index = 0; index < clusters.length; index += 1) {
    const cluster = clusters[index] ?? "";
    if (!canDecorateWithCombiningMarks(cluster)) {
      output += cluster;
      continue;
    }

    const cp = cluster.codePointAt(0) ?? 0;
    let seed = (cp * 37 + (index + 1) * 23) >>> 0;
    let decorated = cluster;

    for (let m = 0; m < clampedMarks; m += 1) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      decorated += GLITCH_MARKS[seed % GLITCH_MARKS.length] ?? "";
    }

    output += decorated;
  }

  return output;
}

/**
 * Deterministic rhythmic Combining Marks decoration (strictly 2 marks/char <= 10).
 * Visually distinct from chaotic Zalgo and horizontal static Glitch.
 */
export function toCombiningMarks(input: string): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }

  const clusters = splitGraphemes(safe);
  let output = "";

  for (let index = 0; index < clusters.length; index += 1) {
    const cluster = clusters[index] ?? "";
    if (!canDecorateWithCombiningMarks(cluster)) {
      output += cluster;
      continue;
    }

    const up = COMBINING_ACCENT_UP[index % COMBINING_ACCENT_UP.length] ?? "";
    const down =
      COMBINING_ACCENT_DOWN[index % COMBINING_ACCENT_DOWN.length] ?? "";
    output += `${cluster}${up}${down}`;
  }

  return output;
}

export function toCyberGlitch(input: string): string {
  return toGlitch(toBoldSans(input), 2);
}

export function toCursedGothic(input: string): string {
  return toZalgo(toFraktur(input), 2);
}

export function toSpacedBold(input: string): string {
  return toSpacedWithOptionalMap(input, BOLD_SERIF_MAP);
}

export function toSpacedBoldSans(input: string): string {
  return toSpacedWithOptionalMap(input, BOLD_SANS_MAP);
}

export function toBoldSansUnderline(input: string): string {
  return applyCombiningMarks(toBoldSans(input), "\u0332");
}

export function toSpacedBoldScript(input: string): string {
  return toSpacedWithOptionalMap(input, BOLD_SCRIPT_MAP);
}

export function toSpacedDoubleStruck(input: string): string {
  return toSpacedWithOptionalMap(input, DOUBLE_STRUCK_MAP);
}

export function toBoldGothicUnderline(input: string): string {
  return applyCombiningMarks(toBoldFraktur(input), "\u0332");
}

export function toSpacedSquared(input: string): string {
  return toSpacedWithOptionalMap(input, SQUARED_MAP);
}

export function toSpacedNegativeCircle(input: string): string {
  return toSpacedWithOptionalMap(input, NEGATIVE_CIRCLE_MAP);
}

export function toKeycapBrackets(input: string): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }
  return splitGraphemes(safe)
    .map((cluster) => (/^[A-Za-z0-9]$/.test(cluster) ? `[${cluster}]` : cluster))
    .join("");
}

export function toSmallTextUnderline(input: string): string {
  return applyCombiningMarks(toSmallText(input), "\u0332");
}

export function toCherokeeFancy(input: string): string {
  return applyCharMap(clampInput(input), CHEROKEE_FANCY_MAP);
}

export function toCurvySquiggle(input: string): string {
  return applyCharMap(clampInput(input), CURVY_SQUIGGLE_MAP);
}

export function toGreekAesthetic(input: string): string {
  return applyCharMap(clampInput(input), GREEK_AESTHETIC_MAP);
}

export function toZenBrush(input: string): string {
  return applyCharMap(clampInput(input), ZEN_BRUSH_MAP);
}

export function toDottedLetters(input: string): string {
  return applyCombiningMarks(input, "\u0307");
}

export function toSeagullUnderline(input: string): string {
  return applyCombiningMarks(input, "\u033C");
}

export function toStaticWave(input: string): string {
  return applyCombiningMarks(input, "\u0303\u0332");
}

export function toPhantomGlitch(input: string): string {
  return toGlitch(toMonospace(input), 2);
}

/** Combining mark on ASCII letters/digits only; spaces, punctuation, Urdu and emoji pass through unchanged. */
export function applyCombiningMarkAlnum(input: string, mark: string): string {
  const safe = clampInput(input);
  return splitGraphemes(safe)
    .map((cluster) => (ASCII_ALNUM_REGEX.test(cluster) ? `${cluster}${mark}` : cluster))
    .join("");
}

export function toDottedBelow(input: string): string {
  return applyCombiningMarkAlnum(input, "\u0324");
}

export function toTildeBelow(input: string): string {
  return applyCombiningMarkAlnum(input, "\u0330");
}

/**
 * Joins consecutive ASCII letters/digits with a separator. Everything else
 * (spaces, punctuation, connected Urdu/Arabic script, emoji) passes through
 * unchanged and acts as a boundary, so non-Latin words are never broken up.
 */
export function joinGraphemesWith(input: string, separator: string): string {
  const safe = clampInput(input);
  const clusters = splitGraphemes(safe);
  let output = "";
  clusters.forEach((cluster, index) => {
    const prev = clusters[index - 1];
    if (
      index > 0 &&
      prev !== undefined &&
      ASCII_ALNUM_REGEX.test(cluster) &&
      ASCII_ALNUM_REGEX.test(prev)
    ) {
      output += separator;
    }
    output += cluster;
  });
  return output;
}

export function toHeartBetween(input: string): string {
  return joinGraphemesWith(input, "♥");
}

export function toDottedSpace(input: string): string {
  return joinGraphemesWith(input, "·");
}

/** Wraps each ASCII letter/digit in lenticular brackets 【x】; other text passes through. */
export function toLenticular(input: string): string {
  const safe = clampInput(input);
  return splitGraphemes(safe)
    .map((cluster) =>
      ASCII_ALNUM_REGEX.test(cluster) ? `【${cluster}】` : cluster,
    )
    .join("");
}

/**
 * Small Text page variants — true tiny only (superscript / subscript /
 * miniature mixes; small caps lives on its own page). Superscript q uses
 * the ᑫ lookalike (Unicode has no superscript q); subscript is honestly
 * partial (Unicode defines only a e h i j k l m n o p r s t u v x), with a
 * clearly-labelled "filled" mix for whole-word smallness. Combining line
 * marks attach only to tiny glyphs / plain Latin letters+digits so Urdu,
 * emoji, spaces and punctuation pass through untouched.
 */
const TINY_GLYPHS: ReadonlySet<string> = new Set([
  ...Object.values(SUPERSCRIPT_MAP),
  ...Object.values(SUBSCRIPT_MAP),
  ...Object.values(SUBSCRIPT_FILLED_MAP),
  ...Object.values(TINY_TEXT_MAP),
]);

function applyMarkToTiny(styled: string, mark: string): string {
  let output = "";
  for (const cluster of splitGraphemes(styled)) {
    const isTiny = TINY_GLYPHS.has(cluster) || ASCII_ALNUM_REGEX.test(cluster);
    output += isTiny ? `${cluster}${mark}` : cluster;
  }
  return output;
}

function toSentenceWith(input: string, map: CharMap): string {
  const safe = clampInput(input);
  let seenLetter = false;
  return safe.replace(/[A-Za-z0-9]/g, (ch) => {
    if (/[0-9]/.test(ch)) return applyCharMap(ch, map);
    const cased = seenLetter ? ch.toLowerCase() : ch.toUpperCase();
    seenLetter = true;
    return applyCharMap(cased, map);
  });
}

function toAlternatingCaseWith(input: string, map: CharMap): string {
  const safe = clampInput(input);
  let letterIndex = 0;
  return safe.replace(/[A-Za-z0-9]/g, (ch) => {
    if (/[0-9]/.test(ch)) return applyCharMap(ch, map);
    const cased =
      letterIndex % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase();
    letterIndex += 1;
    return applyCharMap(cased, map);
  });
}

/** Capitals stay full-size; lowercase + digits shrink (MuxGen toggle). */
function toKeepCapitalsWith(input: string, map: CharMap): string {
  const safe = clampInput(input);
  return safe.replace(/[A-Za-z0-9]/g, (ch) =>
    /[A-Z]/.test(ch) ? ch : applyCharMap(ch, map),
  );
}

function toDigitsOnlyWith(input: string, map: CharMap): string {
  const safe = clampInput(input);
  return safe.replace(/[0-9]/g, (ch) => applyCharMap(ch, map));
}

function toPlainDigitsWith(input: string, map: CharMap): string {
  const safe = clampInput(input);
  return safe.replace(/[A-Za-z]/g, (ch) => applyCharMap(ch, map));
}

function toAlternatingSuperSub(input: string, startSuper: boolean): string {
  const safe = clampInput(input);
  let index = 0;
  return safe.replace(/[A-Za-z0-9]/g, (ch) => {
    const useSuper = index % 2 === 0 ? startSuper : !startSuper;
    index += 1;
    return applyCharMap(ch, useSuper ? SUPERSCRIPT_MAP : SUBSCRIPT_FILLED_MAP);
  });
}

function toWordWave(input: string, startSuper: boolean): string {
  const safe = clampInput(input);
  let wordIndex = 0;
  return safe.replace(/[A-Za-z0-9]+/g, (word) => {
    const useSuper = wordIndex % 2 === 0 ? startSuper : !startSuper;
    wordIndex += 1;
    return applyCharMap(
      word,
      useSuper ? SUPERSCRIPT_MAP : SUBSCRIPT_FILLED_MAP,
    );
  });
}

export function toSpacedSuperscript(input: string): string {
  return toSpacedWithOptionalMap(input, SUPERSCRIPT_MAP);
}
export function toWideSpacedSuperscript(input: string): string {
  return toWideSpacedWithMap(input, SUPERSCRIPT_MAP);
}
export function toSuperscriptCaps(input: string): string {
  return toCaseWith(input, SUPERSCRIPT_MAP, true);
}
export function toSuperscriptLowercase(input: string): string {
  return toCaseWith(input, SUPERSCRIPT_MAP, false);
}
export function toAlternatingSuperscript(input: string): string {
  return toAlternatingCaseWith(input, SUPERSCRIPT_MAP);
}
export function toSentenceSuperscript(input: string): string {
  return toSentenceWith(input, SUPERSCRIPT_MAP);
}
export function toSuperscriptFirstLetter(input: string): string {
  // First letter stays full-size, everything after shrinks to superscript.
  const safe = clampInput(input);
  const chars = Array.from(safe);
  const idx = chars.findIndex((ch) => /[A-Za-z]/.test(ch));
  if (idx === -1) return toSuperscript(safe);
  return (
    chars.slice(0, idx).join("") +
    chars[idx] +
    toSuperscript(chars.slice(idx + 1).join(""))
  );
}
export function toSpacedTiny(input: string): string {
  return toSpacedWithOptionalMap(input, TINY_TEXT_MAP);
}
export function toWideSpacedTiny(input: string): string {
  return toWideSpacedWithMap(input, TINY_TEXT_MAP);
}
export function toSentenceTiny(input: string): string {
  return toSentenceWith(input, TINY_TEXT_MAP);
}
export function toTinyFirstLetter(input: string): string {
  // First letter stays full-size, everything after shrinks to tiny.
  const safe = clampInput(input);
  const chars = Array.from(safe);
  const idx = chars.findIndex((ch) => /[A-Za-z]/.test(ch));
  if (idx === -1) return toTinyText(safe);
  return (
    chars.slice(0, idx).join("") +
    chars[idx] +
    toTinyText(chars.slice(idx + 1).join(""))
  );
}
export function toAlternatingTiny(input: string): string {
  return toAlternatingCaseWith(input, TINY_TEXT_MAP);
}
export function toKeepCapitalsSuperscript(input: string): string {
  return toKeepCapitalsWith(input, SUPERSCRIPT_MAP);
}
export function toSuperscriptDigitsOnly(input: string): string {
  return toDigitsOnlyWith(input, SUPERSCRIPT_MAP);
}
export function toSuperscriptPlainDigits(input: string): string {
  return toPlainDigitsWith(input, SUPERSCRIPT_MAP);
}
export function toSuperSubAlternating(input: string): string {
  return toAlternatingSuperSub(input, true);
}
export function toSubSuperAlternating(input: string): string {
  return toAlternatingSuperSub(input, false);
}
export function toSuperscriptWave(input: string): string {
  return toWordWave(input, true);
}
function joinTinyWith(styled: string, separator: string): string {
  const clusters = splitGraphemes(styled);
  let output = "";
  clusters.forEach((cluster, index) => {
    const prev = clusters[index - 1];
    if (
      index > 0 &&
      prev !== undefined &&
      TINY_GLYPHS.has(cluster) &&
      TINY_GLYPHS.has(prev)
    ) {
      output += separator;
    }
    output += cluster;
  });
  return output;
}
export function toTinyDottedSpace(input: string): string {
  return joinTinyWith(toTinyText(input), "·");
}
export function toMiniSuperscriptMix(input: string): string {
  return toHeadMix(input, SMALL_CAPS_MAP, SUPERSCRIPT_MAP);
}
export function toSpacedSubscript(input: string): string {
  return toSpacedWithOptionalMap(input, SUBSCRIPT_MAP);
}
export function toWideSpacedSubscript(input: string): string {
  return toWideSpacedWithMap(input, SUBSCRIPT_MAP);
}
export function toSubscriptLowercase(input: string): string {
  return toCaseWith(input, SUBSCRIPT_MAP, false);
}
/** Plain capital first letter, subscript rest (digits subscript). */
export function toSentenceSubscript(input: string): string {
  const safe = clampInput(input);
  let seenLetter = false;
  return safe.replace(/[A-Za-z0-9]/g, (ch) => {
    if (/[0-9]/.test(ch)) return applyCharMap(ch, SUBSCRIPT_MAP);
    if (!seenLetter) {
      seenLetter = true;
      return ch.toUpperCase();
    }
    return applyCharMap(ch.toLowerCase(), SUBSCRIPT_MAP);
  });
}
export function toSubscriptInitial(input: string): string {
  const safe = clampInput(input);
  return safe
    .replace(/[0-9]/g, (ch) => applyCharMap(ch, SUBSCRIPT_MAP))
    .replace(/[A-Za-z]+/g, (word) => {
    const [first, ...rest] = Array.from(word);
    const head = first ? applyCharMap(first.toUpperCase(), TINY_TEXT_MAP) : "";
    const tail = applyCharMap(rest.join("").toLowerCase(), SUBSCRIPT_MAP);
    return `${head}${tail}`;
    });
}
/** Plain capital initials, filled-subscript rest (whole word stays small). */
export function toSubscriptTitleFilled(input: string): string {
  const safe = clampInput(input);
  return safe
    .replace(/[0-9]/g, (ch) => applyCharMap(ch, SUBSCRIPT_MAP))
    .replace(/[A-Za-z]+/g, (word) => {
      const [first, ...rest] = Array.from(word);
      const head = first ? first.toUpperCase() : "";
      const tail = applyCharMap(
        rest.join("").toLowerCase(),
        SUBSCRIPT_FILLED_MAP,
      );
      return `${head}${tail}`;
    });
}
export function toKeepCapitalsSubscript(input: string): string {
  return toKeepCapitalsWith(input, SUBSCRIPT_MAP);
}
export function toSubscriptFilled(input: string): string {
  return applyCharMap(clampInput(input), SUBSCRIPT_FILLED_MAP);
}
export function toSpacedSubscriptFilled(input: string): string {
  return toSpacedWithOptionalMap(input, SUBSCRIPT_FILLED_MAP);
}
export function toTinySubscriptMix(input: string): string {
  return toHeadMix(input, TINY_TEXT_MAP, SUBSCRIPT_MAP);
}
export function toSubscriptTinyMix(input: string): string {
  const safe = clampInput(input);
  return safe.replace(/[A-Za-z]+/g, (word) => {
    const [first, ...rest] = Array.from(word);
    const head = first
      ? applyCharMap(first.toLowerCase(), SUBSCRIPT_FILLED_MAP)
      : "";
    const tail = applyCharMap(rest.join("").toLowerCase(), SUPERSCRIPT_MAP);
    return `${head}${tail}`;
  });
}
export function toSubscriptDigitsOnly(input: string): string {
  return toDigitsOnlyWith(input, SUBSCRIPT_MAP);
}
export function toSubscriptPlainDigits(input: string): string {
  return toPlainDigitsWith(input, SUBSCRIPT_MAP);
}
export function toSubscriptWave(input: string): string {
  return toWordWave(input, false);
}
export function toSubscriptDottedSpace(input: string): string {
  return joinTinyWith(toSubscript(input), "·");
}
/** Alternate plain capitals with subscript lowercase letters. */
export function toAlternatingSubscript(input: string): string {
  const safe = clampInput(input);
  let letterIndex = 0;
  return safe.replace(/[A-Za-z0-9]/g, (ch) => {
    if (/[0-9]/.test(ch)) return applyCharMap(ch, SUBSCRIPT_MAP);
    const upper = letterIndex % 2 === 0;
    letterIndex += 1;
    return upper ? ch.toUpperCase() : applyCharMap(ch.toLowerCase(), SUBSCRIPT_MAP);
  });
}
export function toUnderlinedSuperscript(input: string): string {
  return applyMarkToTiny(toSuperscript(input), "\u0332");
}
export function toStruckSuperscript(input: string): string {
  return applyMarkToTiny(toSuperscript(input), "\u0336");
}
export function toDoubleUnderlinedSuperscript(input: string): string {
  return applyMarkToTiny(toSuperscript(input), "\u0333");
}
export function toWavySuperscript(input: string): string {
  return applyMarkToTiny(toSuperscript(input), "\u0330");
}
export function toDottedSuperscript(input: string): string {
  return applyMarkToTiny(toSuperscript(input), "\u0324");
}
export function toOverlinedSuperscript(input: string): string {
  return applyMarkToTiny(toSuperscript(input), "\u0305");
}
export function toSlashedSuperscript(input: string): string {
  return applyMarkToTiny(toSuperscript(input), "\u0338");
}
export function toUnderlinedTiny(input: string): string {
  return applyMarkToTiny(toTinyText(input), "\u0332");
}
export function toStruckTiny(input: string): string {
  return applyMarkToTiny(toTinyText(input), "\u0336");
}
export function toWavyTiny(input: string): string {
  return applyMarkToTiny(toTinyText(input), "\u0330");
}
export function toUnderlinedSubscript(input: string): string {
  return applyMarkToTiny(toSubscript(input), "\u0332");
}
export function toStruckSubscript(input: string): string {
  return applyMarkToTiny(toSubscript(input), "\u0336");
}
export function toWavySubscript(input: string): string {
  return applyMarkToTiny(toSubscript(input), "\u0330");
}

/** First word in one alphabet, remaining words in another. */
export function firstWordStyled(input: string, first: StyledTransform, rest: StyledTransform): string {
  const safe = clampInput(input);
  let seen = false;
  return safe.replace(/[A-Za-z0-9]+/g, (word) => {
    const fn = seen ? rest : first;
    seen = true;
    return fn(word);
  });
}

/** Small Caps page variants. Two bases: all-small (toSmallText, both cases
 * become miniature capitals ꜱᴍᴀʟʟ ᴄᴀᴘꜱ) and keep-capitals (toSmallCaps,
 * uppercase stays full-height). Unicode has no small-capital x (stays plain
 * x) and no true small-capital q (lookalike ǫ is used consistently); f is
 * ꜰ. Digits never convert in small caps — the superscript/subscript-digit
 * variants below and the Decorate digits menu cover raised/lowered digits. */
export function toSpacedAllSmallCaps(input: string): string {
  return toSpacedWithOptionalMap(input, SMALL_TEXT_MAP);
}
export function toWideSpacedAllSmallCaps(input: string): string {
  return toWideSpacedWithMap(input, SMALL_TEXT_MAP);
}
export function toWideSpacedSmallCaps(input: string): string {
  return toWideSpacedWithMap(input, SMALL_CAPS_MAP);
}
/** Plain capital first letter, small caps for the rest (sentence style). */
export function toSentenceSmallCaps(input: string): string {
  const safe = clampInput(input);
  let seenLetter = false;
  return safe.replace(/[A-Za-z]/g, (ch) => {
    if (!seenLetter) {
      seenLetter = true;
      return ch.toUpperCase();
    }
    return applyCharMap(ch, SMALL_TEXT_MAP);
  });
}
/** Plain capital initials, small caps for the rest of each word, words
 * separated by interpuncts like a book title (title). */
export function toTitleSmallCaps(input: string): string {
  const safe = clampInput(input);
  if (!/[A-Za-z]/.test(safe)) return safe;
  const titled = safe.replace(/[A-Za-z]+/g, (word) => {
    const [first, ...rest] = Array.from(word);
    return `${first ? first.toUpperCase() : ""}${applyCharMap(rest.join(""), SMALL_TEXT_MAP)}`;
  });
  return titled.replace(/ +/g, " · ");
}
/** Underlined all-small caps, letters only (digits stay clean) — distinct
 * from the older small-text underline that also underlines digits. */
export function toSmallCapsUnderline(input: string): string {
  let output = "";
  for (const cluster of splitGraphemes(toSmallText(input))) {
    output += SMALL_CAPS_GLYPHS.has(cluster) ? `${cluster}\u0332` : cluster;
  }
  return output;
}
function smallCapsWithDigits(
  input: string,
  letterMap: CharMap,
  digitMap: CharMap,
): string {
  const safe = clampInput(input);
  return safe.replace(/[A-Za-z0-9]/g, (ch) =>
    /[0-9]/.test(ch) ? applyCharMap(ch, digitMap) : applyCharMap(ch, letterMap),
  );
}
export function toSmallCapsSuperscriptDigits(input: string): string {
  return smallCapsWithDigits(input, SMALL_TEXT_MAP, SUPERSCRIPT_MAP);
}
export function toSmallCapsSubscriptDigits(input: string): string {
  return smallCapsWithDigits(input, SMALL_TEXT_MAP, SUBSCRIPT_MAP);
}
export function toKeepCapitalsSuperscriptDigits(input: string): string {
  return smallCapsWithDigits(input, SMALL_CAPS_MAP, SUPERSCRIPT_MAP);
}
export function toKeepCapitalsSubscriptDigits(input: string): string {
  return smallCapsWithDigits(input, SMALL_CAPS_MAP, SUBSCRIPT_MAP);
}
/** Last word in one alphabet, earlier words in another. */
export function lastWordStyled(
  input: string,
  last: StyledTransform,
  rest: StyledTransform,
): string {
  const safe = clampInput(input);
  const words = safe.match(/[A-Za-z0-9]+/g) ?? [];
  let index = 0;
  return safe.replace(/[A-Za-z0-9]+/g, (word) => {
    const fn = index === words.length - 1 ? last : rest;
    index += 1;
    return fn(word);
  });
}

/** Monospace page variants. Mathematical monospace (U+1D670–U+1D6A3,
 * digits U+1D7F6–U+1D7FF) is complete with no holes; fullwidth
 * (U+FF01–U+FF5E) is the related wide fixed-width alphabet, labelled
 * honestly as Fullwidth — never bold/italic dressed as monospace.
 * Digits convert in both alphabets. Urdu/emoji pass through. */
function caseForced(input: string, upper: boolean): string {
  return clampInput(input).replace(/[A-Za-z]/g, (ch) =>
    upper ? ch.toUpperCase() : ch.toLowerCase(),
  );
}
function sentenceCase(input: string): string {
  let done = false;
  return clampInput(input).replace(/[A-Za-z]/g, (ch) => {
    if (!done) {
      done = true;
      return ch.toUpperCase();
    }
    return ch.toLowerCase();
  });
}
function titleCase(input: string): string {
  return clampInput(input).replace(/[A-Za-z]+/g, (word) =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
  );
}
export function toMonospaceCaps(input: string): string {
  return applyCharMap(caseForced(input, true), MONOSPACE_MAP);
}
export function toMonospaceLowercase(input: string): string {
  return applyCharMap(caseForced(input, false), MONOSPACE_MAP);
}
export function toSpacedMonospace(input: string): string {
  return toSpacedWithOptionalMap(input, MONOSPACE_MAP);
}
export function toWideSpacedMonospace(input: string): string {
  return toWideSpacedWithMap(input, MONOSPACE_MAP);
}
export function toSentenceMonospace(input: string): string {
  return applyCharMap(sentenceCase(input), MONOSPACE_MAP);
}
export function toTitleMonospace(input: string): string {
  // Dot-joined words so Title never duplicates plain Monospace on
  // already-titlecase input.
  return applyCharMap(titleCase(input), MONOSPACE_MAP).replace(/(?<=[\u{1D670}-\u{1D6A3}\u{1D7F6}-\u{1D7FF}]) (?=[\u{1D670}-\u{1D6A3}\u{1D7F6}-\u{1D7FF}])/gu, " · ");
}
export function toFullwidthCaps(input: string): string {
  return toFullwidth(caseForced(input, true));
}
export function toFullwidthLowercase(input: string): string {
  return toFullwidth(caseForced(input, false));
}
export function toSpacedFullwidth(input: string): string {
  return joinStyledWith(toFullwidth(input), " ");
}
export function toWideSpacedFullwidth(input: string): string {
  return joinStyledWith(toFullwidth(input), "  ");
}
export function toSentenceFullwidth(input: string): string {
  return toFullwidth(sentenceCase(input));
}
export function toTitleFullwidth(input: string): string {
  return toFullwidth(titleCase(input)).replace(/(?<=[\uFF01-\uFF5E])\u3000(?=[\uFF01-\uFF5E])/g, " · ");
}
