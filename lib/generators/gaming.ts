import { enforceInputLimit } from "@/lib/unicode/limits";
import {
  toBold,
  toBoldFraktur,
  toBoldItalic,
  toBoldSans,
  toBoldScript,
  toBubble,
  toDoubleStruck,
  toFraktur,
  toFullwidth,
  toMonospace,
  toNegativeCircle,
  toSansBoldItalic,
  toSmallCaps,
  wrapWithDecoration,
} from "@/lib/unicode/transforms";

export type GamingCategoryId =
  | "pro-player"
  | "cool"
  | "attitude"
  | "stylish"
  | "short"
  | "clan"
  | "royal"
  | "cute"
  | "minimal";

export interface GamingCategoryMeta {
  id: GamingCategoryId;
  label: string;
  description: string;
}

export interface GeneratedGamingName {
  id: string;
  label: string;
  category: GamingCategoryId;
  output: string;
}

/**
 * PRD Section 7.2 — All 9 required Gaming Name Categories.
 */
export const GAMING_CATEGORIES: readonly GamingCategoryMeta[] = [
  {
    id: "pro-player",
    label: "Pro Player Names",
    description: "Sharp tournament-inspired tags and bold esports framing.",
  },
  {
    id: "cool",
    label: "Cool Names",
    description: "Clean modern bold sans, monospace, and sleek symbol accents.",
  },
  {
    id: "attitude",
    label: "Attitude Names",
    description: "Dramatic gothic blackletter, blades, and fierce emblems.",
  },
  {
    id: "stylish",
    label: "Stylish Names",
    description: "Ornate wings, shooting stars, and calligraphy flair.",
  },
  {
    id: "short",
    label: "Short Names",
    description: "Compact high-compatibility handles suited for tight length caps.",
  },
  {
    id: "clan",
    label: "Clan Names",
    description: "Structured squad prefixes, heavy brackets, and guild dividers.",
  },
  {
    id: "royal",
    label: "Royal Names",
    description: "Crowns, double-struck gold-style lettering, and regal borders.",
  },
  {
    id: "cute",
    label: "Cute Names",
    description: "Hearts, bubbles, flowers, and soft sparkle script frames.",
  },
  {
    id: "minimal",
    label: "Minimal Names",
    description: "Understated small caps, clean separators, and typewriter lines.",
  },
] as const;

export const GAMING_PREFIXES: readonly { label: string; value: string }[] = [
  { label: "None", value: "" },
  { label: "꧁ (Wings)", value: "꧁ " },
  { label: "★ (Star)", value: "★ " },
  { label: "亗 (Crown Emblem)", value: "亗 " },
  { label: "『 (Bracket)", value: "『" },
  { label: "【 (Heavy)", value: "【" },
  { label: "♔ (King)", value: "♔ " },
  { label: "༒ (Blade)", value: "༒ " },
  { label: "×͜× (Playful)", value: "×͜× " },
  { label: "♡ (Heart)", value: "♡ " },
  { label: "PRO×", value: "PRO×" },
  { label: "IND×", value: "IND×" },
] as const;

export const GAMING_SUFFIXES: readonly { label: string; value: string }[] = [
  { label: "None", value: "" },
  { label: "꧂ (Wings)", value: " ꧂" },
  { label: "★ (Star)", value: " ★" },
  { label: "亗 (Crown Emblem)", value: " 亗" },
  { label: "』 (Bracket)", value: "』" },
  { label: "】 (Heavy)", value: "】" },
  { label: "♔ (King)", value: " ♔" },
  { label: "༒ (Blade)", value: " ༒" },
  { label: "YT", value: " ʏᴛ" },
  { label: "FF", value: " ꜰꜰ" },
  { label: "OP", value: " ᴏᴘ" },
  { label: "♡ (Heart)", value: " ♡" },
] as const;

export const GAMING_SYMBOLS: readonly { label: string; value: string }[] = [
  { label: "None", value: "" },
  { label: "⚡", value: "⚡" },
  { label: "★", value: "★" },
  { label: "✦", value: "✦" },
  { label: "♛", value: "♛" },
  { label: "☠", value: "☠" },
  { label: "❖", value: "❖" },
  { label: "♡", value: "♡" },
  { label: "✿", value: "✿" },
  { label: "×", value: "×" },
] as const;

interface GamingTemplate {
  id: string;
  label: string;
  category: GamingCategoryId;
  build: (name: string) => string;
}

const GAMING_TEMPLATES: readonly GamingTemplate[] = [
  // Pro Player
  { id: "pro-1", label: "Esports Bold", category: "pro-player", build: (t) => wrapWithDecoration(toBoldSans(t), "亗 ", " 亗") },
  { id: "pro-2", label: "Pro Bracket", category: "pro-player", build: (t) => wrapWithDecoration(toSmallCaps(t), "『PRO』 ", "") },
  { id: "pro-3", label: "Bolt Strike", category: "pro-player", build: (t) => wrapWithDecoration(toBold(t), "⚡", "⚡") },
  { id: "pro-4", label: "Clutch Slash", category: "pro-player", build: (t) => wrapWithDecoration(toSansBoldItalic(t), "➤ ", " ◄") },
  { id: "pro-5", label: "OP Tag", category: "pro-player", build: (t) => `${toBoldSans(t)} ᴏᴘ` },
  { id: "pro-6", label: "Ace Frame", category: "pro-player", build: (t) => wrapWithDecoration(toMonospace(t), "【", "】") },

  // Cool
  { id: "cool-1", label: "Diamond Sans", category: "cool", build: (t) => wrapWithDecoration(toBoldSans(t), "✦ ", " ✦") },
  { id: "cool-2", label: "Shooting Star", category: "cool", build: (t) => wrapWithDecoration(toBold(t), "★彡 ", " 彡★") },
  { id: "cool-3", label: "Cyber Mono", category: "cool", build: (t) => wrapWithDecoration(toMonospace(t), "// ", " //") },
  { id: "cool-4", label: "Double Cool", category: "cool", build: (t) => wrapWithDecoration(toDoubleStruck(t), "❖ ", " ❖") },
  { id: "cool-5", label: "Playful Cool", category: "cool", build: (t) => wrapWithDecoration(toBoldSans(t), "×͜× ", " ✦") },
  { id: "cool-6", label: "Wide Vapor", category: "cool", build: (t) => toFullwidth(t) },

  // Attitude
  { id: "att-1", label: "Blade Blackletter", category: "attitude", build: (t) => wrapWithDecoration(toBoldFraktur(t), "༒ ", " ༒") },
  { id: "att-2", label: "Dark Gothic", category: "attitude", build: (t) => wrapWithDecoration(toFraktur(t), "☠ ", " ☠") },
  { id: "att-3", label: "Fierce Wings", category: "attitude", build: (t) => wrapWithDecoration(toBoldFraktur(t), "꧁ ", " ꧂") },
  { id: "att-4", label: "Boss Italic", category: "attitude", build: (t) => wrapWithDecoration(toBoldItalic(t), "« ", " »") },
  { id: "att-5", label: "Reaper Emblem", category: "attitude", build: (t) => wrapWithDecoration(toBold(t), "༺ ", " ༻") },
  { id: "att-6", label: "Shadow Tag", category: "attitude", build: (t) => wrapWithDecoration(toBoldSans(t), "× ", " ×") },

  // Stylish
  { id: "sty-1", label: "Royal Wings", category: "stylish", build: (t) => wrapWithDecoration(toBoldScript(t), "꧁ ", " ꧂") },
  { id: "sty-2", label: "Sparkle Script", category: "stylish", build: (t) => wrapWithDecoration(toBoldScript(t), "✧ ", " ✧") },
  { id: "sty-3", label: "Starlight Bold", category: "stylish", build: (t) => wrapWithDecoration(toBold(t), "★ ", " ★") },
  { id: "sty-4", label: "Corner Stylish", category: "stylish", build: (t) => wrapWithDecoration(toBoldItalic(t), "『 ", " 』") },
  { id: "sty-5", label: "Ornate Script", category: "stylish", build: (t) => wrapWithDecoration(toBoldScript(t), "༺ ", " ༻") },
  { id: "sty-6", label: "Double Star", category: "stylish", build: (t) => wrapWithDecoration(toDoubleStruck(t), "✦ ", " ✦") },

  // Short
  { id: "sho-1", label: "Compact Bold", category: "short", build: (t) => toBoldSans(t) },
  { id: "sho-2", label: "Compact Caps", category: "short", build: (t) => toSmallCaps(t) },
  { id: "sho-3", label: "Dot Tag", category: "short", build: (t) => `•${toBold(t)}•` },
  { id: "sho-4", label: "Star Mini", category: "short", build: (t) => `★${toSmallCaps(t)}` },
  { id: "sho-5", label: "Bubble Short", category: "short", build: (t) => toBubble(t) },
  { id: "sho-6", label: "Filled Short", category: "short", build: (t) => toNegativeCircle(t) },

  // Clan
  { id: "cln-1", label: "Squad Bracket", category: "clan", build: (t) => wrapWithDecoration(toBoldSans(t), "【", "】") },
  { id: "cln-2", label: "Guild Corner", category: "clan", build: (t) => wrapWithDecoration(toSmallCaps(t), "『", "』") },
  { id: "cln-3", label: "Clan Wings", category: "clan", build: (t) => wrapWithDecoration(toBold(t), "꧁༺", "༻꧂") },
  { id: "cln-4", label: "Squad Tag", category: "clan", build: (t) => `亗${toBoldSans(t)}×` },
  { id: "cln-5", label: "Legion Shield", category: "clan", build: (t) => wrapWithDecoration(toBoldFraktur(t), "❖ ", " ❖") },
  { id: "cln-6", label: "Team Divider", category: "clan", build: (t) => `${toSmallCaps(t)} | ᴄʟᴀɴ` },

  // Royal
  { id: "roy-1", label: "King Crown", category: "royal", build: (t) => wrapWithDecoration(toBold(t), "♔ ", " ♔") },
  { id: "roy-2", label: "Queen Crown", category: "royal", build: (t) => wrapWithDecoration(toBoldScript(t), "♛ ", " ♛") },
  { id: "roy-3", label: "Royal Fraktur", category: "royal", build: (t) => wrapWithDecoration(toFraktur(t), "♔ ", " ♔") },
  { id: "roy-4", label: "Imperial Double", category: "royal", build: (t) => wrapWithDecoration(toDoubleStruck(t), "♛ ", " ♛") },
  { id: "roy-5", label: "Sovereign Wings", category: "royal", build: (t) => wrapWithDecoration(toBold(t), "꧁♔ ", " ♔꧂") },
  { id: "roy-6", label: "Noble Caps", category: "royal", build: (t) => wrapWithDecoration(toSmallCaps(t), "♛ ", " ♛") },

  // Cute
  { id: "cut-1", label: "Heart Script", category: "cute", build: (t) => wrapWithDecoration(toBoldScript(t), "♡ ", " ♡") },
  { id: "cut-2", label: "Twin Hearts", category: "cute", build: (t) => wrapWithDecoration(toBoldItalic(t), "♥·♡ ", " ♡·♥") },
  { id: "cut-3", label: "Floral Cute", category: "cute", build: (t) => wrapWithDecoration(toSmallCaps(t), "✿ ", " ✿") },
  { id: "cut-4", label: "Bubble Pop", category: "cute", build: (t) => wrapWithDecoration(toBubble(t), "✧ ", " ✧") },
  { id: "cut-5", label: "Sweet Sparkle", category: "cute", build: (t) => wrapWithDecoration(toBoldScript(t), "✿♡ ", " ♡✿") },
  { id: "cut-6", label: "Soft Cloud", category: "cute", build: (t) => wrapWithDecoration(toSmallCaps(t), "♡ ", " ♡") },

  // Minimal
  { id: "min-1", label: "Clean Small Caps", category: "minimal", build: (t) => toSmallCaps(t) },
  { id: "min-2", label: "Typewriter Tag", category: "minimal", build: (t) => toMonospace(t) },
  { id: "min-3", label: "Subtle Dot", category: "minimal", build: (t) => wrapWithDecoration(toSmallCaps(t), "· ", " ·") },
  { id: "min-4", label: "Clean Bracket", category: "minimal", build: (t) => wrapWithDecoration(toSmallCaps(t), "「 ", " 」") },
  { id: "min-5", label: "Minimal Sans", category: "minimal", build: (t) => toBoldSans(t) },
  { id: "min-6", label: "Minimal Italic", category: "minimal", build: (t) => toSansBoldItalic(t) },
];

export interface GamingGenerationOptions {
  category: GamingCategoryId | "all";
  prefix?: string;
  suffix?: string;
  symbol?: string;
  shuffleOffset?: number;
}

export function generateGamingNames(
  rawName: string,
  options: GamingGenerationOptions,
): GeneratedGamingName[] {
  const limited = enforceInputLimit(rawName, 60).value.trim();
  if (limited.length === 0) {
    return [];
  }

  const base =
    options.category === "all"
      ? GAMING_TEMPLATES
      : GAMING_TEMPLATES.filter((t) => t.category === options.category);

  const offset =
    base.length > 0 ? Math.abs(options.shuffleOffset ?? 0) % base.length : 0;
  const rotated =
    offset === 0 ? base : [...base.slice(offset), ...base.slice(0, offset)];

  const prefix = options.prefix ?? "";
  const suffix = options.suffix ?? "";
  const symbol = options.symbol ? `${options.symbol} ` : "";
  const endSymbol = options.symbol ? ` ${options.symbol}` : "";

  return rotated.map((tpl) => {
    const core = tpl.build(limited);
    const output = `${prefix}${symbol}${core}${endSymbol}${suffix}`.trim();
    return {
      id: tpl.id,
      label: tpl.label,
      category: tpl.category,
      output,
    };
  });
}

