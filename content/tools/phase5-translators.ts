import type { FaqEntry } from "@/lib/seo/schema";

export type Phase5TranslatorSlug =
  | "morse-code-translator"
  | "pig-latin-translator"
  | "old-english-text-generator"
  | "binary-text-converter"
  | "text-reverser"
  | "unicode-text-converter"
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
      "/unicode-text-converter",
      "/text-reverser",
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
      "/text-reverser",
      "/binary-text-converter",
      "/upside-down-text",
      "/",
    ],
  },

  "old-english-text-generator": {
    slug: "old-english-text-generator",
    url: "/old-english-text-generator",
    shortTitle: "Old English Style Converter",
    seoTitle: "Old English Style Converter – Blackletter & Fraktur Unicode Text",
    seoDescription:
      "Convert modern Latin letters into Gothic Blackletter / Fraktur Unicode visual styles (not historical Anglo-Saxon language translation). Instant browser copy.",
    h1: "Old English Style Converter – Blackletter & Fraktur Visual Text",
    intro:
      "Transform English letters into dramatic Blackletter and Fraktur Unicode visuals—note that this is a visual Gothic font style converter, NOT a historical Old English (Anglo-Saxon) language translator.",
    inputPlaceholder: "Type a title, band name, or phrase...",
    ogImage: "/og/old-english-text-generator.png",
    examples: [
      { input: "Old English", output: "𝔒𝔩𝔡 𝔈𝔫𝔤𝔩𝔦𝔰𝔥" },
      { input: "Bold Gothic", output: "𝕭𝖔𝖑𝖉 𝕲𝖔𝖙𝖍𝖎𝖈" },
      { input: "Est. 1890", output: "𝔼𝕤𝕥. 𝟙𝟠𝟡𝟘" },
    ],
    howItWorks: [
      "Important distinction: 'Old English' text generators do NOT translate modern English words into the historical Anglo-Saxon Old English language (such as 'Hwæt! We Gardena...'). Instead, they map modern Latin letters to Mathematical Fraktur and Bold Fraktur Unicode glyphs—the medieval Blackletter lettering style commonly called Old English print.",
      "Our converter handles every Unicode Letterlike exception in Fraktur (`ℭ, ℌ, ℑ, ℜ, ℨ`) and Double-Struck (`ℂ, ℍ, ℕ, ℙ, ℚ, ℝ, ℤ`) so uppercase words never show broken boxes.",
    ],
    faqs: [
      {
        question: "Does this translate modern English into historical Old English (Anglo-Saxon)?",
        answer:
          "No. This is strictly a visual Blackletter / Fraktur Unicode style converter that keeps your modern English words and renders them in medieval-style Gothic letterforms.",
      },
      {
        question: "What is the difference between Light Fraktur and Bold Blackletter?",
        answer:
          "Light Fraktur (𝔒𝔩𝔡 𝔈𝔫𝔤𝔩𝔦𝔰𝔥) has finer calligraphic strokes, while Bold Fraktur (𝕺𝖑𝖉 𝕰𝖓𝖌𝖑𝖎𝖘𝖍) uses thicker blackletter strokes that stay easier to read on small phone screens.",
      },
      {
        question: "Are numbers supported in Old English Style Converter?",
        answer:
          "Unicode does not define Fraktur digits, so numbers remain clean plain digits in Fraktur and Bold Fraktur—while Double-Struck converts digits 0–9 cleanly.",
      },
      {
        question: "Where does this style look best?",
        answer:
          "Short 1–4 word display names, tattoos/logo mockups, Discord headers, and vintage titles—avoid long paragraphs for readability and screen-reader accessibility.",
      },
    ],
    relatedToolUrls: [
      "/gothic-font-generator",
      "/cursive-font-generator",
      "/bold-font-generator",
      "/discord-fonts",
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
      "/unicode-text-converter",
      "/morse-code-translator",
      "/monospace-font-generator",
      "/text-reverser",
      "/",
    ],
  },

  "text-reverser": {
    slug: "text-reverser",
    url: "/text-reverser",
    shortTitle: "Text Reverser",
    seoTitle: "Text Reverser – Reverse Text, Words & Lines Safely",
    seoDescription:
      "Reverse strings character-by-character, reverse word order, or flip multi-line lists backwards with emoji-safe Unicode grapheme handling. Copy in one click.",
    h1: "Text Reverser – Flip Characters, Words & Lines Backwards",
    intro:
      "Reverse entire strings, flip word order within each line, or invert multi-line lists cleanly—preserving multi-code-point emoji and surrogate pairs.",
    inputPlaceholder: "Type or paste text to reverse backwards...",
    ogImage: "/og/text-reverser.png",
    examples: [
      { input: "Hello World!", output: "!dlroW olleH" },
      { input: "One Two Three (Words)", output: "Three Two One" },
      { input: "Fire 🔥 Star", output: "ratS 🔥 eriF" },
    ],
    howItWorks: [
      "Naive JavaScript `.split('').reverse().join('')` splits surrogate pairs and breaks emoji like 🔥 or family flags into corrupted symbols.",
      "Our Text Reverser splits along genuine Unicode grapheme clusters (`Intl.Segmenter`) before reversing, and lets you switch between Reverse Characters, Reverse Words, and Reverse Lines.",
    ],
    faqs: [
      {
        question: "Will reversing text break emoji or flags?",
        answer:
          "No—our engine reverses by Unicode grapheme clusters so flags, skin-tone modifiers, and multi-person emoji stay completely intact.",
      },
      {
        question: "What is the difference between Reverse Characters, Reverse Words, and Reverse Lines?",
        answer:
          "Reverse Characters flips every letter ('Hello World' → 'dlroW olleH'), Reverse Words flips word order ('World Hello'), and Reverse Lines flips multi-line lists from bottom to top.",
      },
      {
        question: "How is Text Reverser different from Upside Down Text or Mirror Text?",
        answer:
          "Text Reverser keeps your exact normal letters in backwards order, whereas Upside Down and Mirror Text substitute inverted Unicode look-alike glyphs.",
      },
      {
        question: "What is the maximum text length?",
        answer:
          "Up to 1,000 characters per conversion, running instantly in your browser.",
      },
    ],
    relatedToolUrls: [
      "/upside-down-text",
      "/mirror-text-generator",
      "/pig-latin-translator",
      "/text-repeater",
      "/",
    ],
  },

  "unicode-text-converter": {
    slug: "unicode-text-converter",
    url: "/unicode-text-converter",
    shortTitle: "Unicode Text Converter",
    seoTitle: "Unicode Text Converter – Inspect Code Points, Escapes & Entities",
    seoDescription:
      "Inspect exact Unicode code points (U+XXXX), JavaScript escapes (\\uXXXX), HTML hex entities (&#xXXXX;), UTF-16 code units, and UTF-8 byte counts live.",
    h1: "Unicode Text Converter – Code Points, Escapes & Entities",
    intro:
      "Inspect any plain or fancy Unicode string to view its exact `U+XXXX` code points, JavaScript/JSON escape sequences, HTML hex entities, and real UTF-16 / UTF-8 sizes.",
    inputPlaceholder: "Paste any normal or fancy Unicode text (e.g. 𝐋𝐢𝐧𝐠𝐨 🔥)...",
    ogImage: "/og/unicode-text-converter.png",
    examples: [
      { input: "A", output: "U+0041 · \\u0041 · &#x41;" },
      { input: "𝐀", output: "U+1D400 · \\u{1D400} · &#x1D400;" },
      { input: "🔥", output: "U+1F525 · \\u{1F525} · &#x1F525;" },
    ],
    howItWorks: [
      "Iterates every Unicode scalar code point in your string (handling astral surrogate pairs properly) to generate standardized `U+XXXX` notation, ES6 `\\u{...}` escapes, and HTML numeric entities.",
      "Also reports visible grapheme count, UTF-16 code units (used by JavaScript and many social bio counters), and UTF-8 byte size.",
    ],
    faqs: [
      {
        question: "Why does '𝐀' show 1 character but 2 UTF-16 units?",
        answer:
          "Mathematical Bold A (U+1D400) sits in the Unicode Supplementary Multilingual Plane (above U+FFFF), so UTF-16 encodes it as a surrogate pair of two 16-bit code units.",
      },
      {
        question: "Can I use HTML entities output directly in web pages?",
        answer:
          "Yes—numeric hexadecimal entities like `&#x1D400;` work across HTML5 documents regardless of file encoding.",
      },
      {
        question: "Does this inspect emoji and non-Latin scripts like Urdu or Arabic?",
        answer:
          "Yes—every Unicode code point across all scripts and emoji blocks is inspected accurately.",
      },
      {
        question: "Is pasted text ever logged?",
        answer:
          "Never. Inspection runs entirely in client-side browser memory.",
      },
    ],
    relatedToolUrls: [
      "/binary-text-converter",
      "/morse-code-translator",
      "/monospace-font-generator",
      "/fancy-symbols",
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
      "/text-reverser",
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

