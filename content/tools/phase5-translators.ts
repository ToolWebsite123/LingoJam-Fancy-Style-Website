import type { FaqEntry } from "@/lib/seo/schema";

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
  examples: ReadonlyArray<{ input: string; output: string }>;
  howItWorks: readonly string[];
  faqs: readonly FaqEntry[];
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
    examples: [
      { input: "SOS", output: "... --- ..." },
      { input: "HELLO WORLD", output: ".... . .-.. .-.. --- / .-- --- .-. .-.. -.." },
      { input: "2026", output: "..--- ----- ..--- -...." },
    ],
    howItWorks: [
      "International Morse Code maps Latin letters (A–Z), digits (0–9), and common punctuation to unique sequences of short dots (`.`) and long dashes (`-`).",
      "Spaces separate individual letters, while a forward slash (`/`) separates words—making copied Morse strings easy to decode back cleanly.",
    ],
    faqs: [
      {
        question: "How are word breaks formatted in Morse Code output?",
        answer:
          "Single spaces separate each letter, and ` / ` separates words so both humans and decoders can read phrases unambiguously.",
      },
      {
        question: "Can I decode Morse Code back into normal English?",
        answer:
          "Yes—switch the direction toggle above to 'Morse → Text', paste your dots and dashes separated by spaces (and `/` between words), and see instant decoded output.",
      },
      {
        question: "Does Morse Code support numbers and punctuation?",
        answer:
          "Yes—all digits 0–9 and standard ITU punctuation marks (`.`, `,`, `?`, `!`, `/`, `-`, `@`) are supported.",
      },
      {
        question: "Is my message sent to a server?",
        answer:
          "No—all encoding and decoding runs 100% locally in your browser.",
      },
    ],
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
    examples: [
      { input: "Hello World", output: "Ellohay Orldway" },
      { input: "Apple", output: "Appleway" },
      { input: "Queen", output: "Eenquay" },
    ],
    howItWorks: [
      "Words starting with a vowel (`a, e, i, o, u`) keep their letters in order and add `-way` at the end (e.g., `apple` → `appleway`).",
      "Words starting with one or more consonants move the initial consonant cluster (including `qu` clusters like `queen` → `eenquay`) to the end and append `-ay`, preserving your original capitalization and punctuation.",
    ],
    faqs: [
      {
        question: "How does Pig Latin handle words starting with 'qu' or consonant clusters?",
        answer:
          "Consonant clusters move together before adding 'ay' (so 'string' becomes 'ingstray' and 'queen' becomes 'eenquay') so results sound natural.",
      },
      {
        question: "Does it preserve punctuation and capital letters?",
        answer:
          "Yes—Title Case, ALL CAPS, commas, periods, exclamation marks, and emoji stay properly formatted.",
      },
      {
        question: "What happens to numbers or non-English characters?",
        answer:
          "Digits and non-Latin characters pass through untouched without breaking surrounding words.",
      },
      {
        question: "Does Pig Latin work offline in my browser?",
        answer:
          "Yes—conversion runs strictly client-side with zero API calls.",
      },
    ],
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
    examples: [
      { input: "Hi", output: "01001000 01101001" },
      { input: "OK", output: "01001111 01001011" },
      { input: "2026", output: "00110010 00110000 00110010 00110110" },
    ],
    howItWorks: [
      "Using the browser's standard UTF-8 `TextEncoder`, each character is converted into one or more 8-bit bytes displayed as padded binary strings (e.g., `A` = `01000001`).",
      "In Binary → Text mode, space-separated binary tokens are validated (strictly `0` and `1` bits, 1–8 bits per byte) and decoded safely back to UTF-8 text.",
    ],
    faqs: [
      {
        question: "Does Binary Text Converter support UTF-8 emoji and non-English text?",
        answer:
          "Yes—it encodes using standard UTF-8 bytes rather than 7-bit ASCII only, so multilingual characters and emoji encode and decode round-trip cleanly.",
      },
      {
        question: "Why does one emoji produce 4 binary bytes?",
        answer:
          "In UTF-8, standard ASCII letters use 1 byte (8 bits), while astral symbols like emoji use 4 bytes (32 bits).",
      },
      {
        question: "What happens if I paste invalid binary characters?",
        answer:
          "The decoder detects non-binary tokens immediately and shows a clear validation message instead of producing garbled output.",
      },
      {
        question: "Is binary conversion done privately on my device?",
        answer:
          "Yes—everything runs inside your browser with zero server transmission.",
      },
    ],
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
    examples: [
      { input: "Hi! (×3, space)", output: "Hi! Hi! Hi!" },
      { input: "★ (×5, none)", output: "★★★★★" },
      { input: "GG (×3, newline)", output: "GG / GG / GG" },
    ],
    howItWorks: [
      "Enter a phrase, choose up to 50,000 repeats, pick a separator (new line, space, comma, blank line, none, or custom with \\n/\\t escapes), and copy or download the full output in one click. The on-screen preview truncates safely; copy and download always contain everything.",
      "Numbering, prefix and suffix combine with any separator, and fit-to-limit mode finds the largest repeat count that fits a character budget.",
    ],
    faqs: [
      {
        question: "How many times can I repeat text?",
        answer:
          "Up to 50,000 repeats (and 5,000,000 output characters). The preview truncates for speed, but Copy All and Download TXT always include the complete output.",
      },
      {
        question: "Can I number each repetition and add a prefix/suffix?",
        answer:
          "Yes—numbering (1. / 1) / #1 / suffix), prefix and suffix all combine with your chosen separator, live.",
      },
      {
        question: "Can I repeat each line, word or character separately?",
        answer:
          "Yes—whole text, each line, each word and each character modes are built in.",
      },
      {
        question: "Does Text Repeater work offline in the browser?",
        answer:
          "Yes—all repetition runs locally in JavaScript with zero server requests. Please don't spam chats; apps may limit or block flooding accounts.",
      },
    ],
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

