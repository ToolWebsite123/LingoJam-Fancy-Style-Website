import type { GeneratorLimits } from "@/types/generator";

/**
 * PRD Section 3.4 — Enforced input and combining-mark safety limits.
 */
export const GENERATOR_LIMITS: GeneratorLimits = {
  maxInputLength: 1000,
  maxCombiningMarksPerChar: 10,
} as const;

export const MAX_INPUT_LENGTH = GENERATOR_LIMITS.maxInputLength;
export const MAX_COMBINING_MARKS_PER_CHAR =
  GENERATOR_LIMITS.maxCombiningMarksPerChar;

const graphemeSegmenter: Intl.Segmenter | null =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("en", { granularity: "grapheme" })
    : null;

/**
 * Splits a string into user-perceived grapheme clusters so surrogate pairs,
 * multi-code-point emoji (ZWJ sequences, flags, skin tones), and combining
 * character sequences are never split or corrupted.
 */
export function splitGraphemes(input: string): string[] {
  if (!input) {
    return [];
  }

  if (graphemeSegmenter) {
    const clusters: string[] = [];
    for (const { segment } of graphemeSegmenter.segment(input)) {
      clusters.push(segment);
    }
    return clusters;
  }

  // Fallback: code-point iteration (still preserves surrogate pairs)
  return Array.from(input);
}

/**
 * Counts visible Unicode characters (grapheme clusters) accurately.
 */
export function countUnicodeCharacters(input: string): number {
  return splitGraphemes(input).length;
}

export interface InputLimitResult {
  value: string;
  length: number;
  isAtLimit: boolean;
  wasTruncated: boolean;
}

/**
 * Enforces the 1,000-character main generator input limit safely using
 * grapheme boundaries so emojis and surrogate pairs are never sliced in half.
 */
export function enforceInputLimit(
  input: string,
  maxLength: number = MAX_INPUT_LENGTH,
): InputLimitResult {
  const safeMax = Math.max(0, Math.floor(maxLength));
  const graphemes = splitGraphemes(input);

  if (graphemes.length > safeMax) {
    const truncated = graphemes.slice(0, safeMax).join("");
    return {
      value: truncated,
      length: safeMax,
      isAtLimit: true,
      wasTruncated: true,
    };
  }

  return {
    value: input,
    length: graphemes.length,
    isAtLimit: graphemes.length >= safeMax && safeMax > 0,
    wasTruncated: false,
  };
}

/**
 * Returns true if a single code point falls in the Unicode Combining
 * Diacritical Marks blocks commonly used for Zalgo / glitch styling.
 */
export function isCombiningMarkCodePoint(codePoint: number): boolean {
  return (
    (codePoint >= 0x0300 && codePoint <= 0x036f) || // Combining Diacritical Marks
    (codePoint >= 0x1ab0 && codePoint <= 0x1aff) || // Combining Diacritical Marks Extended
    (codePoint >= 0x1dc0 && codePoint <= 0x1dff) || // Combining Diacritical Marks Supplement
    (codePoint >= 0x20d0 && codePoint <= 0x20ff) || // Combining Diacritical Marks for Symbols
    (codePoint >= 0xfe20 && codePoint <= 0xfe2f) // Combining Half Marks
  );
}

/**
 * Counts how many combining marks are attached to each grapheme cluster.
 * Used in unit tests and safety verification to guarantee Zalgo/glitch
 * outputs never exceed MAX_COMBINING_MARKS_PER_CHAR (10).
 */
export function getMaxCombiningMarksPerCharacter(text: string): number {
  let maxCount = 0;

  for (const cluster of splitGraphemes(text)) {
    let count = 0;
    for (const ch of cluster) {
      const cp = ch.codePointAt(0);
      if (cp !== undefined && isCombiningMarkCodePoint(cp)) {
        count += 1;
      }
    }
    if (count > maxCount) {
      maxCount = count;
    }
  }

  return maxCount;
}

