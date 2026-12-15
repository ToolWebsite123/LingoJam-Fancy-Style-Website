import { MIRROR_MAP } from "@/lib/unicode/maps";
import { splitGraphemes } from "@/lib/unicode/limits";
import {
  backwardsEachWord,
  backwardsText,
  backwardsWordOrder,
  mirrorEachWord,
  mirrorInPlace,
  mirrorText,
} from "@/lib/upsidedown/upsidedown";

export {
  backwardsEachWord,
  backwardsText,
  backwardsWordOrder,
  mirrorEachWord,
  mirrorInPlace,
  mirrorText,
};

/**
 * Mirror & Reverse engine (deep live audit 15 Dec 2026).
 * Gaps nobody filled: sentence-reverse mode, SVG exact flip, and a
 * decoder + modes + palindrome + grapheme safety together. Only one
 * competitor decoded mirror text; several broke flags into 🇰🇵.
 * Honest digits: Unicode has approximate mirror glyphs for 1 2 3 5
 * (Ɩ Ƨ Ɛ Ƽ) only — 0 4 6 7 8 9 stay plain rather than faked. The
 * Image Fonts tab flips the real letters exactly (scaleX(-1)).
 */
export const MIRROR_DIGIT_NOTE =
  "Only 1 2 3 5 have approximate mirror glyphs (Ɩ Ƨ Ɛ Ƽ); 0 4 6 7 8 9 stay plain — no honest Unicode mirror exists for them.";

export function wordsOf(input: string): string[] {
  return input.split(/\s+/).filter(Boolean);
}
export function linesOf(input: string): string[] {
  return input.split("\n");
}
/** Sentences with their terminators kept; trailing fragment counts too. */
export function sentencesOf(input: string): string[] {
  const parts = input.match(/[^.!?…]+[.!?…]+["')\]]*\s*|[^.!?…]+$/g) ?? [];
  return parts.map((s) => s.trim()).filter(Boolean);
}

export type ReverseModeId =
  | "char"
  | "word-order"
  | "each-word"
  | "line-order"
  | "each-line"
  | "sentence-order"
  | "each-sentence-words"
  | "mirror";

export const REVERSE_MODES: { id: ReverseModeId; label: string; hint: string }[] = [
  { id: "char", label: "Characters", hint: "Whole text backwards, grapheme-safe" },
  { id: "word-order", label: "Word order", hint: "Last word first, words readable" },
  { id: "each-word", label: "Each word", hint: "Every word backwards, order kept" },
  { id: "line-order", label: "Line order", hint: "Last line first" },
  { id: "each-line", label: "Each line", hint: "Every line backwards, order kept" },
  { id: "sentence-order", label: "Sentence order", hint: "Last sentence first — nobody else has this" },
  { id: "each-sentence-words", label: "Sentence words", hint: "Words reversed inside each sentence" },
  { id: "mirror", label: "Mirror glyphs", hint: "Reflected lookalikes, reversed order" },
];

export function reverseByMode(input: string, mode: ReverseModeId): string {
  if (!input) return "";
  switch (mode) {
    case "char":
      return backwardsText(input);
    case "word-order":
      return backwardsWordOrder(input);
    case "each-word":
      return backwardsEachWord(input);
    case "line-order":
      return linesOf(input).reverse().join("\n");
    case "each-line":
      return linesOf(input).map((l) => backwardsText(l)).join("\n");
    case "sentence-order":
      return sentencesOf(input).reverse().join(" ");
    case "each-sentence-words":
      return sentencesOf(input)
        .map((s) => backwardsWordOrder(s.replace(/[.!?…]+["')\]]*$/, "")) + (s.match(/[.!?…]+["')\]]*$/)?.[0] ?? ""))
        .join(" ");
    case "mirror":
      return mirrorText(input);
  }
}

function inverseMap(map: Record<string, string>): Record<string, string> {
  const inverse: Record<string, string> = {};
  for (const [plain, glyph] of Object.entries(map)) {
    if (!(glyph in inverse)) inverse[glyph] = plain;
  }
  return inverse;
}

/** Inverse mirror glyphs, incl. variants other tools emit. */
const MIRROR_INVERSE: Record<string, string> = {
  ...inverseMap(MIRROR_MAP),
  "ꓭ": "B", "ꓷ": "D", "ꓘ": "K", "ꟼ": "P", "∀": "A", "Ɔ": "C",
  "Ǝ": "E", "Я": "R", "Ƹ": "Z", "ς": "2", "ᄅ": "2", "ɛ": "3",
  "⇂": "1", "ᘔ": "2", "ן": "l", "ʅ": "l", "ꞁ": "l", "ɿ": "r",
  "ƚ": "t", "ɘ": "e", "ɔ": "c", "ʏ": "y", "ƹ": "z", "ᴎ": "n",
  "ʜ": "h", "ǫ": "g", "ɒ": "a", "ꙅ": "s", "Ꙅ": "S", "Ɉ": "t", "Ⴑ": "J", "⅃": "L", "И": "N", "Ọ": "Q",
};

/**
 * Mirror back to normal: reverse grapheme order, inverse-map glyphs.
 * Round-trips this page's mirror output (documented ambiguity:
 * ꟻ decodes as F, since f and F share the glyph).
 */
export function decodeMirror(input: string): string {
  if (!input) return "";
  return splitGraphemes(input)
    .reverse()
    .map((g) => MIRROR_INVERSE[g] ?? g)
    .join("");
}

export type MirrorDecodeMode = "mirror" | "reverse" | "word-order" | "line-order" | "sentence-order";
export function decodeByMode(input: string, mode: MirrorDecodeMode): string {
  if (mode === "mirror") return decodeMirror(input);
  if (mode === "reverse") return reverseByMode(input, "char");
  return reverseByMode(input, mode);
}

export interface PalindromeResult {
  isPalindrome: boolean;
  normalized: string;
  reversed: string;
}
export function checkPalindrome(input: string): PalindromeResult {
  const normalized = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
  const reversed = splitGraphemes(normalized).reverse().join("");
  return {
    isPalindrome: normalized.length > 0 && normalized === reversed,
    normalized,
    reversed,
  };
}

export function mirrorAlphabetRows(): { upper: string; lower: string; digits: string } {
  const row = (chars: string) => chars.split("").map((c) => MIRROR_MAP[c] ?? c).join("");
  return {
    upper: row("ABCDEFGHIJKLMNOPQRSTUVWXYZ"),
    lower: row("abcdefghijklmnopqrstuvwxyz"),
    digits: row("0123456789"),
  };
}
