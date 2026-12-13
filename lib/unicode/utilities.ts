import { countUnicodeCharacters, splitGraphemes } from "@/lib/unicode/limits";
import {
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
  DOUBLE_STRUCK_MAP,
  FRAKTUR_MAP,
  FULLWIDTH_MAP,
  GREEK_AESTHETIC_MAP,
  ITALIC_SERIF_MAP,
  MONOSPACE_MAP,
  NEGATIVE_CIRCLE_MAP,
  NEGATIVE_SQUARED_MAP,
  PARENTHESIZED_MAP,
  SANS_ITALIC_MAP,
  SANS_SERIF_MAP,
  SCRIPT_MAP,
  SMALL_CAPS_MAP,
  SMALL_TEXT_MAP,
  SQUARED_MAP,
  STROKED_LATIN_MAP,
  SUBSCRIPT_MAP,
  SUPERSCRIPT_MAP,
  TINY_TEXT_MAP,
  ZEN_BRUSH_MAP,
  type CharMap,
} from "@/lib/unicode/maps";
import { getStyleById } from "@/lib/unicode/registry";

export type TextCaseTransformMode =
  | "upper"
  | "lower"
  | "title"
  | "alternating"
  | "trim"
  | "clean-fancy";

export interface PlatformLimitStatus {
  id: "instagram" | "tiktok" | "x" | "gaming";
  label: string;
  limit: number;
  count: number;
  fits: boolean;
}

export interface SymbolPickerGroup {
  id: string;
  label: string;
  items: readonly string[];
}

export const SYMBOL_PICKER_GROUPS: readonly SymbolPickerGroup[] = [
  {
    id: "stars",
    label: "Stars & Sparkles",
    items: [
      "✦",
      "✧",
      "✩",
      "✪",
      "★",
      "☆",
      "⋆",
      "✵",
      "✶",
      "✴",
      "✨",
      "˚｡⋆",
      "⋆｡°✩",
      "✧･ﾟ",
    ],
  },
  {
    id: "hearts",
    label: "Hearts & Cute",
    items: [
      "♡",
      "♥",
      "ღ",
      "❥",
      "❣",
      "ෆ",
      "୨୧",
      "ʚĭɞ",
      "✿",
      "❀",
      "❁",
      "♡₊˚",
      "°˖❀",
      "☁︎",
    ],
  },
  {
    id: "gaming",
    label: "Crowns & Gaming",
    items: [
      "♛",
      "♚",
      "♔",
      "亗",
      "⚔",
      "☠",
      "⚡",
      "❖",
      "◈",
      "༒",
      "メ",
      "✠",
      "★彡",
      "彡★",
    ],
  },
  {
    id: "frames",
    label: "Frames & Brackets",
    items: [
      "꧁",
      "꧂",
      "༺",
      "༻",
      "『",
      "』",
      "【",
      "】",
      "〔",
      "〕",
      "«",
      "»",
      "╭━",
      "━╮",
    ],
  },
  {
    id: "dividers",
    label: "Arrows & Dividers",
    items: [
      "→",
      "➔",
      "➤",
      "◄",
      "➷",
      "➹",
      "↓",
      "──",
      "━━",
      "══",
      "·",
      "•",
      "✦ ── ✦",
      "⋅𖥔⋅",
    ],
  },
  {
    id: "kaomoji",
    label: "Kaomoji",
    items: [
      "(｡•̀ᴗ-)✧",
      "(˶˃ ᵕ ˂˶)",
      "×͜×",
      "ʕ•ᴥ•ʔ",
      "( ˘ ³˘)♥",
      "¯\\_(ツ)_/¯",
      "(ง •̀_•́)ง",
      "(*ᴗ͈ˬᴗ͈)ꕤ",
      "(✧ω✧)",
      "(づ｡◕‿‿◕｡)づ",
    ],
  },
] as const;

export const PLATFORM_CHAR_LIMITS: readonly {
  id: PlatformLimitStatus["id"];
  label: string;
  limit: number;
}[] = [
  { id: "instagram", label: "IG Bio", limit: 150 },
  { id: "tiktok", label: "TikTok", limit: 80 },
  { id: "x", label: "X Name", limit: 50 },
  { id: "gaming", label: "Gaming ID", limit: 24 },
] as const;

export function evaluatePlatformLimits(text: string): PlatformLimitStatus[] {
  const count = countUnicodeCharacters(text);
  return PLATFORM_CHAR_LIMITS.map((entry) => ({
    ...entry,
    count,
    fits: count <= entry.limit,
  }));
}

/**
 * Reverse lookup map built dynamically from our genuine Unicode maps so any
 * pasted fancy Unicode text can be restored back into clean normal plain text.
 * Precedence favors exact case-preserving mathematical alphabets first.
 */
const REVERSE_FANCY_CHAR_MAP: Readonly<Record<string, string>> = (() => {
  const reverse: Record<string, string> = {
    "\u3000": " ",
  };

  // Regional Indicators (🇦..🇿) -> A..Z
  for (let i = 0; i < 26; i += 1) {
    const letter = String.fromCharCode(65 + i);
    const regional = String.fromCodePoint(0x1f1e6 + i);
    reverse[regional] = letter;
  }

  const orderedMaps: readonly CharMap[] = [
    BOLD_SERIF_MAP,
    BOLD_SANS_MAP,
    ITALIC_SERIF_MAP,
    BOLD_ITALIC_SERIF_MAP,
    SANS_ITALIC_MAP,
    BOLD_ITALIC_SANS_MAP,
    SCRIPT_MAP,
    BOLD_SCRIPT_MAP,
    FRAKTUR_MAP,
    BOLD_FRAKTUR_MAP,
    DOUBLE_STRUCK_MAP,
    SANS_SERIF_MAP,
    MONOSPACE_MAP,
    FULLWIDTH_MAP,
    BUBBLE_MAP,
    PARENTHESIZED_MAP,
    NEGATIVE_CIRCLE_MAP,
    SQUARED_MAP,
    NEGATIVE_SQUARED_MAP,
    SMALL_CAPS_MAP,
    SMALL_TEXT_MAP,
    SUPERSCRIPT_MAP,
    SUBSCRIPT_MAP,
    TINY_TEXT_MAP,
    STROKED_LATIN_MAP,
    CURRENCY_STYLE_MAP,
    CHEROKEE_FANCY_MAP,
    CURVY_SQUIGGLE_MAP,
    GREEK_AESTHETIC_MAP,
    ZEN_BRUSH_MAP,
  ];

  for (const map of orderedMaps) {
    for (const [plain, fancy] of Object.entries(map)) {
      if (fancy !== plain && !(fancy in reverse)) {
        reverse[fancy] = plain;
      }
    }
  }

  return reverse;
})();

const COMBINING_DIACRITIC_REGEX =
  /[\u0300-\u036f\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]/g;

/**
 * Converts fancy Unicode text (Bold, Cursive, Gothic, Bubble, Small Caps,
 * Fullwidth, Zalgo, Underlined, etc.) back into clean readable plain text
 * while keeping normal text, newlines, Urdu/Arabic, and emoji intact.
 */
export function normalizeFancyUnicodeToPlain(input: string): string {
  if (!input) {
    return "";
  }

  const strippedMarks = input.replace(COMBINING_DIACRITIC_REGEX, "");
  const clusters = splitGraphemes(strippedMarks);
  let result = "";

  for (const cluster of clusters) {
    const mapped = REVERSE_FANCY_CHAR_MAP[cluster];
    if (mapped !== undefined) {
      result += mapped;
    } else {
      result += cluster;
    }
  }

  return result;
}

/**
 * Applies quick client-side case & cleanup helpers to the user's input text.
 */
export function applyTextCaseTransform(
  input: string,
  mode: TextCaseTransformMode,
): string {
  if (!input) {
    return "";
  }

  switch (mode) {
    case "upper":
      return input.toUpperCase();
    case "lower":
      return input.toLowerCase();
    case "title":
      return input.replace(/\S+/g, (word) => {
        const chars = splitGraphemes(word);
        if (chars.length === 0) return word;
        return `${chars[0]!.toUpperCase()}${chars.slice(1).join("").toLowerCase()}`;
      });
    case "alternating": {
      let letterIndex = 0;
      return splitGraphemes(input)
        .map((ch) => {
          if (/[a-zA-Z]/.test(ch)) {
            const out =
              letterIndex % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase();
            letterIndex += 1;
            return out;
          }
          return ch;
        })
        .join("");
    }
    case "trim":
      return input
        .replace(/[ \t]+/g, " ")
        .replace(/ *\n */g, "\n")
        .trim();
    case "clean-fancy":
      return normalizeFancyUnicodeToPlain(input);
  }
}

export const WORD_MIXER_STYLE_IDS = [
  "plain",
  "bold",
  "bold-sans",
  "script",
  "bold-script",
  "gothic",
  "bold-fraktur",
  "double-struck",
  "small-caps",
  "bubble",
  "negative-circle",
  "squared",
  "monospace",
  "italic",
  "vaporwave",
  "cherokee-fancy",
  "greek-aesthetic",
  "zen-brush",
] as const;

export function splitInputIntoWords(input: string): string[] {
  return input
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .slice(0, 12);
}

/**
 * Composes a multi-style line by styling each word with its chosen Unicode style.
 */
export function composeMixedStyleWords(
  words: readonly string[],
  styleIdsByIndex: readonly string[],
): string {
  return words
    .map((word, index) => {
      const styleId = styleIdsByIndex[index] ?? "plain";
      if (styleId === "plain") {
        return word;
      }
      const style = getStyleById(styleId);
      return style ? style.transform(word) : word;
    })
    .join(" ");
}

