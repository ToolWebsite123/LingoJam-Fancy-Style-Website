import { MIRROR_MAP, UPSIDE_DOWN_MAP, type CharMap } from "@/lib/unicode/maps";
import { splitGraphemes } from "@/lib/unicode/limits";

/**
 * Upside Down engine (deep live audit 15 Dec 2026).
 * Two character sets, like the best competitor (MuxGen):
 * - "safe"    — widely-supported glyphs (IPA / common lookalikes, l stays l,
 *               digits use the classic ƖᄅƐㄣϛ9ㄥ89 set).
 * - "closest" — visually closest glyphs even when exotic (ꞁ, ↊, ↋, ᵷ, 𐐒);
 *               these may show boxes on some phones, so cards are ⚠️ risky.
 * True flip = map every glyph AND reverse grapheme order, so the result
 * reads correctly when the phone is turned 180°. Digits and punctuation
 * flip too (! → ¡, ? → ¿, . → ˙, brackets swap).
 */
export type FlipSet = "safe" | "closest";

export const FLIP_SAFE_MAP: CharMap = {
  ...UPSIDE_DOWN_MAP,
  // 𐐒 (Deseret) is the closest B but missing from many fonts; ᙠ renders widely.
  B: "ᙠ",
  g: "ƃ",
  l: "l",
  "2": "ᄅ",
  "3": "Ɛ",
  "/": "\\",
  "\\": "/",
  ";": "؛",
  ":": "꞉",
};

export const FLIP_CLOSEST_MAP: CharMap = {
  ...UPSIDE_DOWN_MAP,
  l: "ꞁ",
  g: "ᵷ",
  "2": "↊",
  "3": "↋",
  "/": "\\",
  "\\": "/",
  ";": "؛",
  ":": "꞉",
};

export const FLIP_MAPS: Record<FlipSet, CharMap> = {
  safe: FLIP_SAFE_MAP,
  closest: FLIP_CLOSEST_MAP,
};

function mapText(input: string, map: CharMap): string {
  return splitGraphemes(input)
    .map((g) => map[g] ?? g)
    .join("");
}

/** True 180° flip: substitute glyphs, then reverse grapheme order. */
export function flipText(input: string, set: FlipSet = "closest"): string {
  if (!input) return "";
  return splitGraphemes(mapText(input, FLIP_MAPS[set])).reverse().join("");
}

/** Flipped glyphs but original order (reads left-to-right, not rotated). */
export function flipInPlace(input: string, set: FlipSet = "closest"): string {
  if (!input) return "";
  return mapText(input, FLIP_MAPS[set]);
}

/** Each word flipped in its own slot; word order stays. */
export function flipEachWord(input: string, set: FlipSet = "closest"): string {
  if (!input) return "";
  return input
    .split(/(\s+)/)
    .map((part) => (/^\s+$/.test(part) || !part ? part : flipText(part, set)))
    .join("");
}

export function mirrorText(input: string): string {
  if (!input) return "";
  return splitGraphemes(mapText(input, MIRROR_MAP)).reverse().join("");
}

export function mirrorInPlace(input: string): string {
  if (!input) return "";
  return mapText(input, MIRROR_MAP);
}

export function mirrorEachWord(input: string): string {
  if (!input) return "";
  return input
    .split(/(\s+)/)
    .map((part) => (/^\s+$/.test(part) || !part ? part : mirrorText(part)))
    .join("");
}

export function backwardsText(input: string): string {
  if (!input) return "";
  return splitGraphemes(input).reverse().join("");
}

export function backwardsEachWord(input: string): string {
  if (!input) return "";
  return input
    .split(/(\s+)/)
    .map((part) =>
      /^\s+$/.test(part) || !part ? part : splitGraphemes(part).reverse().join(""),
    )
    .join("");
}

export function backwardsWordOrder(input: string): string {
  if (!input) return "";
  return input.split(/\s+/).filter(Boolean).reverse().join(" ");
}

/** Join the non-space graphemes of already-transformed text with a separator. */
export function joinTransformed(transformed: string, separator: string): string {
  return transformed
    .split(/(\s+)/)
    .map((part) =>
      /^\s+$/.test(part) || !part
        ? part
        : splitGraphemes(part).join(separator),
    )
    .join("");
}

export function spacedTransformed(transformed: string, wide = false): string {
  return joinTransformed(transformed, wide ? "  " : " ");
}

/** Alternate transformed / plain words. */
export function alternatingWords(
  input: string,
  transform: (word: string) => string,
): string {
  let wordIndex = 0;
  return input
    .split(/(\s+)/)
    .map((part) => {
      if (/^\s+$/.test(part) || !part) return part;
      const out = wordIndex % 2 === 0 ? transform(part) : part;
      wordIndex += 1;
      return out;
    })
    .join("");
}

/** Alternate transformed / plain letters within each word. */
export function alternatingLetters(
  input: string,
  transformChar: (char: string) => string,
): string {
  let index = 0;
  return splitGraphemes(input)
    .map((g) => {
      if (/\s/.test(g)) return g;
      const out = index % 2 === 0 ? transformChar(g) : g;
      index += 1;
      return out;
    })
    .join("");
}

export function firstWordTransformed(
  input: string,
  transform: (word: string) => string,
): string {
  let done = false;
  return input
    .split(/(\s+)/)
    .map((part) => {
      if (/^\s+$/.test(part) || !part || done) return part;
      done = true;
      return transform(part);
    })
    .join("");
}

export function lastWordTransformed(
  input: string,
  transform: (word: string) => string,
): string {
  const parts = input.split(/(\s+)/);
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const part = parts[i]!;
    if (part && !/^\s+$/.test(part)) {
      parts[i] = transform(part);
      break;
    }
  }
  return parts.join("");
}

/** Add a combining mark to every non-space grapheme (fancy flip styles). */
export function addCombiningMark(transformed: string, mark: string): string {
  return splitGraphemes(transformed)
    .map((g) => (/\s/.test(g) ? g : `${g}${mark}`))
    .join("");
}

function inverseMap(map: CharMap): Record<string, string> {
  const inverse: Record<string, string> = {};
  for (const [plain, glyph] of Object.entries(map)) {
    // First writer wins so identity glyphs (H, o, 8…) decode to themselves
    // and ambiguous pairs resolve deterministically.
    if (!(glyph in inverse)) inverse[glyph] = plain;
  }
  return inverse;
}

const FLIP_INVERSE: Record<string, string> = {
  ...inverseMap(FLIP_SAFE_MAP),
  ...inverseMap(FLIP_CLOSEST_MAP),
  // Glyphs from other flip tools (LingoJam/YayText/LingoFonts variants).
  "ɛ": "3",
  "ᘔ": "2",
  "⇂": "1",
  "၂": "2",
  "ς": "2",
  "ן": "l",
  "ʅ": "l",
  "ƃ": "g",
  "𐐒": "B",
};

const MIRROR_INVERSE: Record<string, string> = inverseMap(MIRROR_MAP);

/**
 * Flip back to normal: reverse grapheme order, then inverse-map glyphs.
 * Round-trips our own safe + closest output exactly for letters, digits
 * and punctuation (documented ambiguity: ʞ decodes as k, not K).
 */
export function flipBack(input: string): string {
  if (!input) return "";
  return splitGraphemes(input)
    .reverse()
    .map((g) => FLIP_INVERSE[g] ?? g)
    .join("");
}

export function mirrorBack(input: string): string {
  if (!input) return "";
  return splitGraphemes(input)
    .reverse()
    .map((g) => MIRROR_INVERSE[g] ?? g)
    .join("");
}

export type DecodeMode = "flip" | "mirror" | "reverse";

export function decodeTransformed(input: string, mode: DecodeMode): string {
  if (mode === "mirror") return mirrorBack(input);
  if (mode === "reverse") return backwardsText(input);
  return flipBack(input);
}

/** Alphabet rows in CORRECT a→z order (competitor copy gave reversed strings). */
export function flipAlphabet(set: FlipSet): { upper: string; lower: string; digits: string } {
  const map = FLIP_MAPS[set];
  const row = (chars: string) =>
    chars.split("").map((c) => map[c] ?? c).join("");
  return {
    upper: row("ABCDEFGHIJKLMNOPQRSTUVWXYZ"),
    lower: row("abcdefghijklmnopqrstuvwxyz"),
    digits: row("0123456789"),
  };
}

export function mirrorAlphabet(): { upper: string; lower: string; digits: string } {
  const row = (chars: string) =>
    chars.split("").map((c) => MIRROR_MAP[c] ?? c).join("");
  return {
    upper: row("ABCDEFGHIJKLMNOPQRSTUVWXYZ"),
    lower: row("abcdefghijklmnopqrstuvwxyz"),
    digits: row("0123456789"),
  };
}

const VOWELS = new Set("aeiouAEIOU".split(""));
/** Transform only vowels (or only consonants), leaving the rest plain. */
export function transformSubset(
  input: string,
  subset: "vowels" | "consonants",
  transformChar: (char: string) => string,
): string {
  return splitGraphemes(input)
    .map((g) => {
      const isVowel = VOWELS.has(g);
      const isLetter = /[A-Za-z]/.test(g);
      if (!isLetter) return g;
      return (subset === "vowels") === isVowel ? transformChar(g) : g;
    })
    .join("");
}
