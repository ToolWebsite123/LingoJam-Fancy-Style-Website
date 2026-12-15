import {
  ALL_CURSIVE_DECORATIONS,
  applyCursiveDecoration,
  applyCursiveDigits,
} from "@/lib/cursive/cursiveOptions";
import { splitGraphemes } from "@/lib/unicode/limits";
import { TEXT_STYLES } from "@/lib/unicode/registry";
import { isStyledGlyph } from "@/lib/unicode/transforms";

export interface BuilderBorderOption {
  id: string;
  label: string;
  left: string;
  right: string;
}

export interface BuilderDecorationPreset {
  id: string;
  label: string;
  baseStyleId: string;
  borderId: string;
  prefix: string;
  suffix: string;
  symbols: readonly string[];
}

export const BUILDER_PREFIXES = [
  "",
  "★ ",
  "✧ ",
  "♔ ",
  "♡ ",
  "✿ ",
  "亗 ",
  "×͜× ",
  "⚡ ",
] as const;

export const BUILDER_SUFFIXES = [
  "",
  " ★",
  " ✧",
  " ♔",
  " ♡",
  " ✿",
  " 亗",
  " ⚡",
  " ✦",
] as const;

export const BUILDER_BORDERS: readonly BuilderBorderOption[] = [
  { id: "none", label: "None", left: "", right: "" },
  { id: "wings", label: "꧁ … ꧂", left: "꧁ ", right: " ꧂" },
  { id: "corner", label: "『 … 』", left: "『", right: "』" },
  { id: "lenticular", label: "【 … 】", left: "【", right: "】" },
  { id: "scroll", label: "༺ … ༻", left: "༺ ", right: " ༻" },
  { id: "line-frame", label: "╭━ … ━╮", left: "╭━ ", right: " ━╮" },
  { id: "star-bar", label: "━☆ … ☆━", left: "━☆ ", right: " ☆━" },
  { id: "floral", label: "══✿ … ✿══", left: "══✿ ", right: " ✿══" },
] as const;

export const BUILDER_SYMBOLS = [
  "✦",
  "★",
  "♡",
  "⚡",
  "♛",
  "✿",
  "❖",
  "•",
] as const;

export const BUILDER_BASE_STYLE_IDS = [
  "plain",
  "bold",
  "bold-sans",
  "bold-script",
  "gothic",
  "double-struck",
  "small-caps",
  "bubble",
  "monospace",
  "vaporwave",
] as const;

export const BUILDER_DECORATION_PRESETS: readonly BuilderDecorationPreset[] = [
  {
    id: "pro-gaming",
    label: "Pro Gaming",
    baseStyleId: "bold-sans",
    borderId: "wings",
    prefix: "亗 ",
    suffix: " 亗",
    symbols: ["⚡"],
  },
  {
    id: "royal-crown",
    label: "Royal Crown",
    baseStyleId: "bold-script",
    borderId: "scroll",
    prefix: "♔ ",
    suffix: " ♔",
    symbols: ["✦"],
  },
  {
    id: "soft-aesthetic",
    label: "Soft Aesthetic",
    baseStyleId: "small-caps",
    borderId: "floral",
    prefix: "",
    suffix: "",
    symbols: ["♡"],
  },
  {
    id: "gothic-clan",
    label: "Gothic Clan",
    baseStyleId: "gothic",
    borderId: "lenticular",
    prefix: "",
    suffix: "",
    symbols: ["❖"],
  },
  {
    id: "starlit-bold",
    label: "Starlit Bold",
    baseStyleId: "bold",
    borderId: "star-bar",
    prefix: "",
    suffix: "",
    symbols: ["★"],
  },
  {
    id: "minimal-frame",
    label: "Minimal Frame",
    baseStyleId: "monospace",
    borderId: "corner",
    prefix: "",
    suffix: "",
    symbols: [],
  },
] as const;

export interface CustomBuilderOptions {
  baseText: string;
  baseStyleId: string;
  borderId: string;
  prefix: string;
  suffix: string;
  selectedSymbols: readonly string[];
}

/**
 * Composes decorated text from user options without ever mutating the original
 * input string. Non-Latin scripts (such as Urdu/Arabic) and emoji stay intact.
 */
export function composeCustomStyledText(options: CustomBuilderOptions): string {
  const { baseText, baseStyleId, borderId, prefix, suffix, selectedSymbols } =
    options;

  if (baseText.trim().length === 0) {
    return "";
  }

  const styledCore =
    baseStyleId === "plain"
      ? baseText
      : (TEXT_STYLES.find((s) => s.id === baseStyleId)?.transform(baseText) ??
        baseText);

  const border =
    BUILDER_BORDERS.find((b) => b.id === borderId) ?? BUILDER_BORDERS[0]!;
  const symWrap = selectedSymbols.slice(0, 3).join("");
  const leftSym = symWrap ? `${symWrap} ` : "";
  const rightSym = symWrap ? ` ${symWrap}` : "";

  return `${border.left}${prefix}${leftSym}${styledCore}${rightSym}${suffix}${border.right}`;
}


/* ------------------------------------------------------------------ */
/* Custom Style Generator v2 — full builder (deep-audit gap closer).  */
/* Base alphabet + frame + letter spacing + case + stackable          */
/* combining marks + symbols + digits, save/share. Pure + testable.   */
/* ------------------------------------------------------------------ */


/** 36 base alphabets offered by the builder ("plain" = unstyled). */
export const BUILDER_BASE_ALPHABET_IDS = [
  "plain",
  "bold",
  "bold-sans",
  "clean-sans",
  "italic",
  "sans-italic",
  "bold-italic",
  "sans-bold-italic",
  "script",
  "bold-script",
  "swash-cursive",
  "gothic",
  "bold-fraktur",
  "royal-blackletter",
  "double-struck",
  "bubble",
  "negative-circle",
  "squared",
  "negative-squared",
  "parenthesized",
  "small-caps",
  "small-text",
  "superscript",
  "subscript",
  "tiny-text",
  "monospace",
  "fullwidth",
  "vaporwave",
  "aesthetic-spaced",
  "nordic-runic",
  "stroked-latin",
  "currency-style",
  "upside-down",
  "mirror-text",
  "regional-indicator",
  "halo-circled",
] as const;

export type BuilderCaseMode =
  | "keep"
  | "uppercase"
  | "lowercase"
  | "title"
  | "alternating";

export type BuilderDigitsMode =
  | "base"
  | "plain"
  | "superscript"
  | "subscript"
  | "circled";

export interface BuilderMark {
  id: string;
  label: string;
  mark: string;
}

/** Stackable combining-mark layer — several can be on at once. */
export const BUILDER_MARKS: readonly BuilderMark[] = [
  { id: "underline", label: "Underline", mark: "̲" },
  { id: "double-underline", label: "Double underline", mark: "̳" },
  { id: "strikethrough", label: "Strikethrough", mark: "̶" },
  { id: "overline", label: "Overline", mark: "̅" },
  { id: "slash", label: "Slash", mark: "̸" },
  { id: "dot-above", label: "Dot above", mark: "̇" },
  { id: "ring", label: "Ring above", mark: "̊" },
  { id: "tilde", label: "Tilde above", mark: "̃" },
  { id: "boxed", label: "Boxed", mark: "⃞" },
  { id: "circled-mark", label: "Circled mark", mark: "⃝" },
] as const;

export const BUILDER_SYMBOL_PALETTE = [
  "✦", "★", "♡", "♥", "⚡", "♛", "♔", "✿", "❀", "☾",
  "☀", "✧", "⋆", "❖", "⚔", "☠", "亗", "꧁", "꧂", "୨୧",
  "➳", "✩", "♬", "☁", "❄", "🔥", "👑", "💎", "🌙", "✨",
] as const;

export interface BuilderSettings {
  baseStyleId: string;
  frameId: string;
  /** Extra spaces inserted between styled letters, 0–3. */
  spacing: number;
  caseMode: BuilderCaseMode;
  markIds: readonly string[];
  prefix: string;
  suffix: string;
  digitsMode: BuilderDigitsMode;
}

export const DEFAULT_BUILDER_SETTINGS: BuilderSettings = {
  baseStyleId: "bold-script",
  frameId: "wing-frame",
  spacing: 0,
  caseMode: "keep",
  markIds: [],
  prefix: "",
  suffix: "",
  digitsMode: "base",
};

export function applyBuilderCase(text: string, mode: BuilderCaseMode): string {
  switch (mode) {
    case "uppercase":
      return text.toUpperCase();
    case "lowercase":
      return text.toLowerCase();
    case "title":
      return text.replace(/[A-Za-z]+/g, (word) =>
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
      );
    case "alternating": {
      let letterIndex = 0;
      return Array.from(text)
        .map((char) => {
          if (!/[A-Za-z]/.test(char)) return char;
          const out =
            letterIndex % 2 === 0 ? char.toLowerCase() : char.toUpperCase();
          letterIndex += 1;
          return out;
        })
        .join("");
    }
    default:
      return text;
  }
}

const STYLED_DIGIT_SETS = [
  "𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗",
  "𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵",
  "𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡",
  "⁰¹²³⁴⁵⁶⁷⁸⁹",
  "₀₁₂₃₄₅₆₇₈₉",
  "⓪①②③④⑤⑥⑦⑧⑨",
  "𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿",
  "０１２３４５６７８９",
].map((set) => Array.from(set));

export function applyBuilderDigits(
  text: string,
  mode: BuilderDigitsMode,
): string {
  if (mode === "base" || !text) return text;
  if (mode === "superscript") return applyCursiveDigits(text, "superscript");
  if (mode === "subscript") return applyCursiveDigits(text, "subscript");
  if (mode === "circled") return applyCursiveDigits(text, "digit-by-digit");
  // plain: styled digits back to ASCII
  return Array.from(text)
    .map((char) => {
      for (const set of STYLED_DIGIT_SETS) {
        const idx = set.indexOf(char);
        if (idx >= 0) return String(idx);
      }
      return char;
    })
    .join("");
}

/** Stack every enabled combining mark onto styled Latin glyphs only. */
export function applyBuilderMarks(
  text: string,
  markIds: readonly string[],
): string {
  const marks = BUILDER_MARKS.filter((m) => markIds.includes(m.id)).map(
    (m) => m.mark,
  );
  if (marks.length === 0 || !text) return text;
  const suffix = marks.join("");
  return splitGraphemes(text)
    .map((cluster) =>
      isStyledGlyph(cluster) || /^[A-Za-z]$/.test(cluster)
        ? `${cluster}${suffix}`
        : cluster,
    )
    .join("");
}

/**
 * Letter-spacing control (no competitor has one): inserts `spacing`
 * spaces between adjacent styled letters. Word spaces, Urdu, emoji and
 * punctuation are boundaries and stay intact.
 */
export function applyBuilderSpacing(text: string, spacing: number): string {
  const n = Math.max(0, Math.min(3, Math.floor(spacing)));
  if (n === 0 || !text) return text;
  const gap = " ".repeat(n);
  const clusters = splitGraphemes(text);
  let output = "";
  clusters.forEach((cluster, index) => {
    const prev = clusters[index - 1];
    if (
      index > 0 &&
      prev !== undefined &&
      (isStyledGlyph(cluster) || /^[A-Za-z]$/.test(cluster)) &&
      (isStyledGlyph(prev) || /^[A-Za-z]$/.test(prev))
    ) {
      output += gap;
    }
    output += cluster;
  });
  return output;
}

export function composeBuilderText(
  settings: BuilderSettings,
  text: string,
): string {
  if (!text.trim()) return "";
  const cased = applyBuilderCase(text, settings.caseMode);
  const styled =
    settings.baseStyleId === "plain"
      ? cased
      : (TEXT_STYLES.find((s) => s.id === settings.baseStyleId)?.transform(
          cased,
        ) ?? cased);
  const withDigits = applyBuilderDigits(styled, settings.digitsMode);
  const withMarks = applyBuilderMarks(withDigits, settings.markIds);
  const spaced = applyBuilderSpacing(withMarks, settings.spacing);
  const core = `${settings.prefix}${spaced}${settings.suffix}`;
  return applyCursiveDecoration(core, settings.frameId);
}

/** X/Twitter weighted length (twitter-text simplified ranges). */
export function xWeightedLength(text: string): number {
  let total = 0;
  for (const char of text) {
    const cp = char.codePointAt(0) ?? 0;
    const weightOne =
      cp <= 4351 ||
      (cp >= 8192 && cp <= 8205) ||
      (cp >= 8208 && cp <= 8223) ||
      (cp >= 8242 && cp <= 8247);
    total += weightOne ? 1 : 2;
  }
  return total;
}

/* ------------------------- share link ------------------------- */

const CASE_MODES: readonly BuilderCaseMode[] = [
  "keep",
  "uppercase",
  "lowercase",
  "title",
  "alternating",
];
const DIGITS_MODES: readonly BuilderDigitsMode[] = [
  "base",
  "plain",
  "superscript",
  "subscript",
  "circled",
];

export function encodeBuilderShare(
  settings: BuilderSettings,
  text: string,
): string {
  const params = new URLSearchParams();
  params.set("b", settings.baseStyleId);
  params.set("f", settings.frameId);
  if (settings.spacing) params.set("s", String(settings.spacing));
  if (settings.caseMode !== "keep") params.set("c", settings.caseMode);
  if (settings.markIds.length) params.set("m", settings.markIds.join(","));
  if (settings.prefix) params.set("p", settings.prefix);
  if (settings.suffix) params.set("x", settings.suffix);
  if (settings.digitsMode !== "base") params.set("d", settings.digitsMode);
  if (text) params.set("t", text);
  return params.toString();
}

export function decodeBuilderShare(
  hash: string,
): { settings: BuilderSettings; text: string } | null {
  const raw = hash.replace(/^#/, "");
  if (!raw) return null;
  const params = new URLSearchParams(raw);
  const base = params.get("b") ?? "";
  if (
    !(BUILDER_BASE_ALPHABET_IDS as readonly string[]).includes(base) &&
    !TEXT_STYLES.some((s) => s.id === base)
  ) {
    return null;
  }
  const frame = params.get("f") ?? "none";
  const frameId =
    frame === "none" || ALL_CURSIVE_DECORATIONS.some((d) => d.id === frame)
      ? frame
      : "none";
  const spacingRaw = Number(params.get("s") ?? 0);
  const caseRaw = params.get("c") ?? "keep";
  const digitsRaw = params.get("d") ?? "base";
  return {
    settings: {
      baseStyleId: base,
      frameId,
      spacing: Number.isFinite(spacingRaw)
        ? Math.max(0, Math.min(3, Math.floor(spacingRaw)))
        : 0,
      caseMode: (CASE_MODES as readonly string[]).includes(caseRaw)
        ? (caseRaw as BuilderCaseMode)
        : "keep",
      markIds: (params.get("m") ?? "")
        .split(",")
        .filter((id) => BUILDER_MARKS.some((m) => m.id === id)),
      prefix: (params.get("p") ?? "").slice(0, 24),
      suffix: (params.get("x") ?? "").slice(0, 24),
      digitsMode: (DIGITS_MODES as readonly string[]).includes(digitsRaw)
        ? (digitsRaw as BuilderDigitsMode)
        : "base",
    },
    text: (params.get("t") ?? "").slice(0, 1000),
  };
}

/* ------------------------- saved styles ------------------------- */

export interface SavedBuilderStyle {
  id: string;
  name: string;
  settings: BuilderSettings;
}

export const SAVED_STYLES_STORAGE_KEY = "lingojam-custom-styles-v1";

export function serializeSavedStyles(styles: readonly SavedBuilderStyle[]): string {
  return JSON.stringify(styles.slice(0, 50));
}

export function parseSavedStyles(raw: string | null): SavedBuilderStyle[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedBuilderStyle =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as SavedBuilderStyle).id === "string" &&
          typeof (item as SavedBuilderStyle).name === "string" &&
          typeof (item as SavedBuilderStyle).settings === "object" &&
          (item as SavedBuilderStyle).settings !== null &&
          typeof (item as SavedBuilderStyle).settings.baseStyleId === "string",
      )
      .map((item) => ({
        id: item.id,
        name: item.name.slice(0, 40),
        settings: { ...DEFAULT_BUILDER_SETTINGS, ...item.settings },
      }))
      .slice(0, 50);
  } catch {
    return [];
  }
}

/* ------------------------- recipes + random ------------------------- */

export interface BuilderRecipe {
  id: string;
  label: string;
  text: string;
  settings: BuilderSettings;
}

export const BUILDER_RECIPES: readonly BuilderRecipe[] = [
  {
    id: "royal",
    label: "Royal",
    text: "King Arthur",
    settings: { baseStyleId: "bold-script", frameId: "crown-frame", spacing: 0, caseMode: "title", markIds: [], prefix: "", suffix: "", digitsMode: "base" },
  },
  {
    id: "gaming",
    label: "Gaming",
    text: "Shadow Fox 07",
    settings: { baseStyleId: "bold-sans", frameId: "wing-frame", spacing: 0, caseMode: "uppercase", markIds: [], prefix: "亗 ", suffix: " 亗", digitsMode: "base" },
  },
  {
    id: "aesthetic",
    label: "Aesthetic",
    text: "dreamer",
    settings: { baseStyleId: "small-caps", frameId: "soft-heart", spacing: 1, caseMode: "lowercase", markIds: [], prefix: "", suffix: "", digitsMode: "base" },
  },
  {
    id: "hacker",
    label: "Hacker",
    text: "root access",
    settings: { baseStyleId: "monospace", frameId: "brackets", spacing: 0, caseMode: "lowercase", markIds: [], prefix: "> ", suffix: "_", digitsMode: "base" },
  },
  {
    id: "cute",
    label: "Cute",
    text: "Bubble Tea",
    settings: { baseStyleId: "bubble", frameId: "cute-heart", spacing: 0, caseMode: "keep", markIds: [], prefix: "", suffix: "", digitsMode: "circled" },
  },
  {
    id: "minimal",
    label: "Minimal",
    text: "Design Studio",
    settings: { baseStyleId: "clean-sans", frameId: "signature-line", spacing: 2, caseMode: "uppercase", markIds: [], prefix: "", suffix: "", digitsMode: "plain" },
  },
] as const;

export function randomBuilderSettings(
  rng: () => number = Math.random,
): BuilderSettings {
  const pick = <T,>(items: readonly T[]): T =>
    items[Math.floor(rng() * items.length)] ?? items[0]!;
  const markCount = Math.floor(rng() * 3); // 0–2 stacked marks
  const markPool = [...BUILDER_MARKS];
  const markIds: string[] = [];
  for (let i = 0; i < markCount && markPool.length; i += 1) {
    const idx = Math.floor(rng() * markPool.length);
    markIds.push(markPool.splice(idx, 1)[0]!.id);
  }
  return {
    baseStyleId: pick(BUILDER_BASE_ALPHABET_IDS),
    frameId: pick(["none", ...ALL_CURSIVE_DECORATIONS.map((d) => d.id)]),
    spacing: Math.floor(rng() * 4),
    caseMode: pick(CASE_MODES),
    markIds,
    prefix: "",
    suffix: "",
    digitsMode: pick(DIGITS_MODES),
  };
}
