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
  DOUBLE_STRUCK_MAP,
  FRAKTUR_MAP,
  FULLWIDTH_MAP,
  ITALIC_SERIF_MAP,
  MIRROR_MAP,
  MONOSPACE_MAP,
  NEGATIVE_CIRCLE_MAP,
  NEGATIVE_SQUARED_MAP,
  PARENTHESIZED_MAP,
  SANS_ITALIC_MAP,
  SANS_SERIF_MAP,
  SCRIPT_MAP,
  SMALL_CAPS_MAP,
  SQUARED_MAP,
  SUBSCRIPT_MAP,
  SUPERSCRIPT_MAP,
  TINY_TEXT_MAP,
  UPSIDE_DOWN_MAP,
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

export function toHandwriting(input: string): string {
  const safe = clampInput(input);
  if (!safe) {
    return "";
  }
  // Flowing spaced italic-script blend that remains readable across platforms
  return applyCharMap(safe, BOLD_SCRIPT_MAP);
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

export function toAestheticSpaced(input: string): string {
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
    .map((line) => splitGraphemes(applyCharMap(line, SMALL_CAPS_MAP)).join(" "))
    .join("\n");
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
