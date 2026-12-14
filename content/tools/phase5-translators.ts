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
    seoTitle: "Morse Code Translator – Text to Morse & Morse to Text",
    seoDescription:
      "Translate English text into International ITU Morse Code dots and dashes—or decode Morse Code back into plain text instantly in your browser.",
    h1: "Morse Code Translator – Encode & Decode Instantly",
    intro:
      "Convert letters, numbers, and punctuation into International Morse Code (`.-`) or switch directions to decode Morse signals back into readable English text.",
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
      "/fancy-text-generator",
      "/mirror-text-generator",
      "/",
    ],
  },

  "pig-latin-translator": {
    slug: "pig-latin-translator",
    url: "/pig-latin-translator",
    shortTitle: "Pig Latin Translator",
    seoTitle: "Pig Latin Translator – Convert English to Pig Latin Live",
    seoDescription:
      "Translate words and full sentences into Pig Latin instantly in your browser—handling vowel rules, consonant clusters, capitalization, and punctuation cleanly.",
    h1: "Pig Latin Translator – Instant English to Pig Latin",
    intro:
      "Convert English words, jokes, and full sentences into Pig Latin automatically while preserving capitalization, punctuation, and emoji.",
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
      "/mirror-text-generator",
      "/binary-text-converter",
      "/upside-down-text",
      "/",
    ],
  },

  "binary-text-converter": {
    slug: "binary-text-converter",
    url: "/binary-text-converter",
    shortTitle: "Binary Text Converter",
    seoTitle: "Binary Text Converter – UTF-8 Text to Binary & Binary to Text",
    seoDescription:
      "Encode UTF-8 text into 8-bit binary 0s and 1s or decode binary sequences back into plain text cleanly in your browser.",
    h1: "Binary Text Converter – Encode & Decode UTF-8 Binary",
    intro:
      "Convert any UTF-8 text (including letters, digits, symbols, and emoji) into clean space-separated 8-bit binary bytes—or decode binary back to readable text.",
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
      "/fancy-text-generator",
      "/morse-code-translator",
      "/monospace-font-generator",
      "/mirror-text-generator",
      "/",
    ],
  },

  "text-repeater": {
    slug: "text-repeater",
    url: "/text-repeater",
    shortTitle: "Text Repeater",
    seoTitle: "Text Repeater – Repeat Text Safely with Custom Separators",
    seoDescription:
      "Repeat any word, emoji, or phrase up to 200 times with custom separators (new line, space, comma, or custom) and built-in browser safety caps. Copy in one click.",
    h1: "Text Repeater – Repeat Text with Custom Separators",
    intro:
      "Quickly repeat any word, phrase, or styled Unicode string with your choice of separator—protected by safe repetition limits so your browser stays fast.",
    inputPlaceholder: "Type text or emoji to repeat (e.g. Happy Birthday! 🎉)...",
    ogImage: "/og/text-repeater.png",
    examples: [
      { input: "Hi! (×3, space)", output: "Hi! Hi! Hi!" },
      { input: "★ (×5, none)", output: "★★★★★" },
      { input: "GG (×3, newline)", output: "GG / GG / GG" },
    ],
    howItWorks: [
      "Enter a short phrase, select how many times to repeat it (1–200), choose a separator (New line, Space, Comma, None, or Custom), and copy the generated output in one click.",
      "To prevent browser freezes and clipboard crashes, output is safely capped at 200 repetitions and 20,000 total characters.",
    ],
    faqs: [
      {
        question: "Why is Text Repeater capped at 200 repetitions / 20,000 characters?",
        answer:
          "Unbounded text repeaters can freeze mobile browsers or hang messaging apps when pasting megabytes of text. Our safe caps keep every repetition fast and reliable.",
      },
      {
        question: "Can I repeat fancy Unicode text or emoji?",
        answer:
          "Yes—paste any styled Unicode text or emoji into the input field and choose your preferred separator.",
      },
      {
        question: "How do I put each repeated line on its own row?",
        answer:
          "Choose 'New line' in the Separator selector—each repetition is separated cleanly by a line break.",
      },
      {
        question: "Does Text Repeater work offline in the browser?",
        answer:
          "Yes—all repetition runs locally in JavaScript with zero server requests.",
      },
    ],
    relatedToolUrls: [
      "/mirror-text-generator",
      "/fancy-symbols",
      "/decorated-text-generator",
      "/whatsapp-fonts",
      "/",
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

