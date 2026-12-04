import {
  enforceInputLimit,
  MAX_INPUT_LENGTH,
  splitGraphemes,
} from "@/lib/unicode/limits";
import { toBoldFraktur, toDoubleStruck, toFraktur } from "@/lib/unicode/transforms";

/**
 * PRD Section 6 — Reusable Text Converters & Translators Engine.
 * Kept strictly separate from the Unicode visual font style registry.
 */

const CHAR_TO_MORSE: Readonly<Record<string, string>> = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
  "0": "-----",
  "1": ".----",
  "2": "..---",
  "3": "...--",
  "4": "....-",
  "5": ".....",
  "6": "-....",
  "7": "--...",
  "8": "---..",
  "9": "----.",
  ".": ".-.-.-",
  ",": "--..--",
  "?": "..--..",
  "'": ".----.",
  "!": "-.-.--",
  "/": "-..-.",
  "(": "-.--.",
  ")": "-.--.-",
  "&": ".-...",
  ":": "---...",
  ";": "-.-.-.",
  "=": "-...-",
  "+": ".-.-.",
  "-": "-....-",
  _: "..--.-",
  '"': ".-..-.",
  $: "...-..-",
  "@": ".--.-.",
};

const MORSE_TO_CHAR: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(CHAR_TO_MORSE).map(([ch, code]) => [code, ch]),
);

export function textToMorse(input: string): string {
  const safe = enforceInputLimit(input, MAX_INPUT_LENGTH).value;
  if (safe.trim().length === 0) return "";

  return safe
    .split(/\r?\n/)
    .map((line) =>
      line
        .trim()
        .split(/\s+/)
        .map((word) =>
          Array.from(word.toUpperCase())
            .map((ch) => CHAR_TO_MORSE[ch] ?? ch)
            .join(" "),
        )
        .filter((w) => w.length > 0)
        .join(" / "),
    )
    .join("\n");
}

export function morseToText(input: string): string {
  const safe = enforceInputLimit(input, MAX_INPUT_LENGTH * 4).value;
  if (safe.trim().length === 0) return "";

  return safe
    .split(/\r?\n/)
    .map((line) =>
      line
        .trim()
        .split(/\s*\/\s*/)
        .map((word) =>
          word
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .map((token) => MORSE_TO_CHAR[token] ?? token)
            .join(""),
        )
        .join(" "),
    )
    .join("\n");
}

export function textToPigLatin(input: string): string {
  const safe = enforceInputLimit(input, MAX_INPUT_LENGTH).value;
  if (safe.length === 0) return "";

  return safe.replace(/[A-Za-z]+/g, (word) => {
    const isAllUpper = word.length > 1 && word === word.toUpperCase();
    const isCapitalized =
      !isAllUpper && word[0] === word[0]?.toUpperCase();
    const lower = word.toLowerCase();

    const firstVowelIdx = lower.search(/[aeiou]/);
    let converted: string;

    if (firstVowelIdx === 0) {
      converted = `${lower}way`;
    } else if (firstVowelIdx === -1) {
      const yIdx = lower.indexOf("y");
      if (yIdx > 0) {
        converted = `${lower.slice(yIdx)}${lower.slice(0, yIdx)}ay`;
      } else {
        converted = `${lower}ay`;
      }
    } else {
      // Handle "qu" consonant cluster cleanly (e.g. "queen" -> "eenquay")
      const splitIdx =
        lower[firstVowelIdx] === "u" &&
        lower[firstVowelIdx - 1] === "q" &&
        firstVowelIdx + 1 < lower.length
          ? firstVowelIdx + 1
          : firstVowelIdx;
      converted = `${lower.slice(splitIdx)}${lower.slice(0, splitIdx)}ay`;
    }

    if (isAllUpper) return converted.toUpperCase();
    if (isCapitalized) {
      return `${converted.charAt(0).toUpperCase()}${converted.slice(1)}`;
    }
    return converted;
  });
}

export interface OldEnglishVariants {
  fraktur: string;
  boldFraktur: string;
  doubleStruck: string;
}

/**
 * PRD Section 6 & 24.15 — Visual Gothic/Blackletter Unicode mapping (NOT Anglo-Saxon translation).
 */
export function convertOldEnglishStyle(input: string): OldEnglishVariants {
  const safe = enforceInputLimit(input, MAX_INPUT_LENGTH).value;
  return {
    fraktur: toFraktur(safe),
    boldFraktur: toBoldFraktur(safe),
    doubleStruck: toDoubleStruck(safe),
  };
}

export function textToBinary(input: string): string {
  const safe = enforceInputLimit(input, MAX_INPUT_LENGTH).value;
  if (safe.length === 0) return "";
  const bytes = new TextEncoder().encode(safe);
  return Array.from(bytes, (b) => b.toString(2).padStart(8, "0")).join(" ");
}

export function binaryToText(input: string): { text: string; error?: string } {
  const cleaned = enforceInputLimit(input, MAX_INPUT_LENGTH * 9).value.trim();
  if (cleaned.length === 0) return { text: "" };

  const tokens = cleaned.split(/\s+/);
  const bytes: number[] = [];

  for (const token of tokens) {
    if (!/^[01]{1,8}$/.test(token)) {
      return {
        text: "",
        error: `Invalid binary byte "${token}". Use space-separated 8-bit values (0s and 1s only).`,
      };
    }
    bytes.push(Number.parseInt(token, 2));
  }

  try {
    const decoded = new TextDecoder("utf-8", { fatal: false }).decode(
      new Uint8Array(bytes),
    );
    return { text: decoded };
  } catch {
    return { text: "", error: "Unable to decode binary sequence as UTF-8 text." };
  }
}

export type ReverseMode = "characters" | "words" | "lines";

export function reverseTextByMode(input: string, mode: ReverseMode): string {
  const safe = enforceInputLimit(input, MAX_INPUT_LENGTH).value;
  if (safe.length === 0) return "";

  if (mode === "lines") {
    return safe.split(/\r?\n/).reverse().join("\n");
  }
  if (mode === "words") {
    return safe
      .split(/\r?\n/)
      .map((line) => line.split(/(\s+)/).reverse().join(""))
      .join("\n");
  }
  // Grapheme-safe full character reversal preserving complex emoji & surrogate pairs
  return safe
    .split(/\r?\n/)
    .map((line) => splitGraphemes(line).reverse().join(""))
    .join("\n");
}

export interface UnicodeInspectionResult {
  codePoints: string;
  jsEscapes: string;
  htmlEntities: string;
  characterCount: number;
  utf16Units: number;
  utf8Bytes: number;
}

export function convertUnicodeRepresentations(
  input: string,
): UnicodeInspectionResult {
  const safe = enforceInputLimit(input, MAX_INPUT_LENGTH).value;
  if (safe.length === 0) {
    return {
      codePoints: "",
      jsEscapes: "",
      htmlEntities: "",
      characterCount: 0,
      utf16Units: 0,
      utf8Bytes: 0,
    };
  }

  const chars = Array.from(safe);
  const codePoints = chars
    .map((ch) => {
      const cp = ch.codePointAt(0) ?? 0;
      return `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`;
    })
    .join(" ");

  const jsEscapes = chars
    .map((ch) => {
      const cp = ch.codePointAt(0) ?? 0;
      return cp > 0xffff
        ? `\\u{${cp.toString(16).toUpperCase()}}`
        : `\\u${cp.toString(16).toUpperCase().padStart(4, "0")}`;
    })
    .join("");

  const htmlEntities = chars
    .map((ch) => {
      const cp = ch.codePointAt(0) ?? 0;
      return `&#x${cp.toString(16).toUpperCase()};`;
    })
    .join("");

  return {
    codePoints,
    jsEscapes,
    htmlEntities,
    characterCount: splitGraphemes(safe).length,
    utf16Units: safe.length,
    utf8Bytes: new TextEncoder().encode(safe).length,
  };
}

export const MAX_REPEAT_COUNT = 200;
export const MAX_REPEATED_OUTPUT_CHARS = 20_000;

export function repeatTextSafely(
  input: string,
  count: number,
  separator: string,
): { output: string; clamped: boolean; effectiveCount: number } {
  const safe = enforceInputLimit(input, MAX_INPUT_LENGTH).value;
  if (safe.length === 0) {
    return { output: "", clamped: false, effectiveCount: 0 };
  }

  const cleanCount = Math.max(
    1,
    Math.min(MAX_REPEAT_COUNT, Math.floor(Number.isFinite(count) ? count : 1)),
  );
  const safeSep = enforceInputLimit(separator, 32).value;

  const parts: string[] = [];
  let totalLen = 0;
  let clamped = cleanCount !== count;

  for (let i = 0; i < cleanCount; i += 1) {
    const additionLen = safe.length + (i > 0 ? safeSep.length : 0);
    if (totalLen + additionLen > MAX_REPEATED_OUTPUT_CHARS) {
      clamped = true;
      break;
    }
    parts.push(safe);
    totalLen += additionLen;
  }

  return {
    output: parts.join(safeSep),
    clamped,
    effectiveCount: parts.length,
  };
}

