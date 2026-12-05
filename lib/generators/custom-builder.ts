import { TEXT_STYLES } from "@/lib/unicode/registry";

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

