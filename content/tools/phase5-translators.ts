export type Phase5TranslatorSlug =
  | "morse-code-translator"
  | "pig-latin-translator"
  | "binary-text-converter"
  | "text-repeater";

export interface TranslatorPageConfig {
  slug: Phase5TranslatorSlug;
  url: `/${Phase5TranslatorSlug}`;
  shortTitle: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  intro: string;
  inputPlaceholder: string;
  ogImage: `/og/${Phase5TranslatorSlug}.png`;
  relatedToolUrls: readonly string[];
}

/**
 * PRD Section 6, 10.6 & 10.8 (Phase 5) — All 7 Canonical Text Converter & Translator Pages.
 */
export const PHASE5_TRANSLATOR_PAGES: Readonly<
  Record<Phase5TranslatorSlug, TranslatorPageConfig>
> = {
  "morse-code-translator": {
    slug: "morse-code-translator",
    url: "/morse-code-translator",
    shortTitle: "Morse Code Translator",
    seoTitle: "Morse Code Translator – Audio, Flash, WAV Download + 22 Styles",
    seoDescription:
      "Translate text to Morse code and back with audio playback, flashing light, WAV/TXT/PNG downloads, 22 copy-paste styles, alphabet chart and practice quiz.",
    h1: "Morse Code Translator",
    intro:
      "Encode text to Morse or decode dots and dashes back — hear it, flash it, download WAV, and practice with the quiz.",
    inputPlaceholder: "Type text (e.g. SOS Hello 2026) or Morse code...",
    ogImage: "/og/morse-code-translator.png",
    relatedToolUrls: [
      "/binary-text-converter",
      "/pig-latin-translator",
      "/text-repeater",
      "/monospace-font-generator",
      "/fancy-text-generator",
      "/discord-fonts",
    ],
  },

  "pig-latin-translator": {
    slug: "pig-latin-translator",
    url: "/pig-latin-translator",
    shortTitle: "Pig Latin Translator",
    seoTitle: "Pig Latin Translator – Listen, Decode + 4 Dialects",
    seoDescription:
      "Translate English to Pig Latin and back with correct qu/cluster/capitalization rules, 4 dialects, listen-aloud speech, TXT/PNG download, share links and a practice quiz.",
    h1: "Pig Latin Translator",
    intro:
      "Convert English to Pig Latin — or decode it back with honest ambiguity alternatives — then listen, download, or share your secret-language message.",
    inputPlaceholder: "Type a sentence (e.g. Hello world, quick brown fox!)...",
    ogImage: "/og/pig-latin-translator.png",
    relatedToolUrls: [
      "/morse-code-translator",
      "/binary-text-converter",
      "/text-repeater",
      "/mirror-text-generator",
      "/upside-down-text",
      "/fancy-text-generator",
    ],
  },

  "binary-text-converter": {
    slug: "binary-text-converter",
    url: "/binary-text-converter",
    shortTitle: "Binary Text Converter",
    seoTitle: "Binary Text Converter – UTF-8, Hex, Base64 + File Upload",
    seoDescription:
      "Convert text to binary and back with true UTF-8 (emoji and Urdu included), hex/octal/decimal/Base64 formats, byte breakdown, file upload and TXT/.bin/PNG downloads.",
    h1: "Binary Text Converter",
    intro:
      "Encode any UTF-8 text — emoji and Urdu included — to binary, hex, octal, decimal or Base64, or decode binary back with exact error positions.",
    inputPlaceholder: "Type text (e.g. Hi!) or paste 8-bit binary bytes...",
    ogImage: "/og/binary-text-converter.png",
    relatedToolUrls: [
      "/morse-code-translator",
      "/pig-latin-translator",
      "/text-repeater",
      "/monospace-font-generator",
      "/fancy-text-generator",
      "/discord-fonts",
    ],
  },

  "text-repeater": {
    slug: "text-repeater",
    url: "/text-repeater",
    shortTitle: "Text Repeater",
    seoTitle: "Text Repeater – Repeat Text up to 50,000 Times + Fit Checker",
    seoDescription:
      "Repeat any word, emoji or phrase up to 50,000 times live, with numbering, prefix/suffix, custom separators, each-line/word/character modes, fit-to-limit, platform fit checker, copy, TXT download and share links.",
    h1: "Text Repeater",
    intro:
      "Repeat any word, emoji or phrase up to 50,000 times — live, with numbering, prefix/suffix and custom separators — then copy, download or share it.",
    inputPlaceholder: "Type text or emoji to repeat (e.g. Happy Birthday! 🎉)...",
    ogImage: "/og/text-repeater.png",
    relatedToolUrls: [
      "/morse-code-translator",
      "/pig-latin-translator",
      "/binary-text-converter",
      "/whatsapp-fonts",
      "/decorated-text-generator",
      "/fancy-text-generator",
    ],
  },
};

export const PHASE5_TRANSLATOR_SLUGS = Object.keys(
  PHASE5_TRANSLATOR_PAGES,
) as Phase5TranslatorSlug[];

export function getTranslatorPageConfig(
  slug: Phase5TranslatorSlug,
): TranslatorPageConfig {
  return PHASE5_TRANSLATOR_PAGES[slug];
}

