import { SYMBOL_DATA } from "./data";

export type SymbolRisk = "Safe" | "Most apps" | "Box risk" | "Emoji";

export interface SymbolItem {
  glyph: string;
  name: string;
  category: string;
  risk: SymbolRisk;
  keywords: string;
  codepoints: string;
}

export const SYMBOL_CATEGORIES: readonly { id: string; label: string }[] = [
  { id: "all", label: "All Symbols" },
  { id: "stars", label: "Stars" },
  { id: "hearts", label: "Hearts" },
  { id: "flowers", label: "Flowers" },
  { id: "arrows", label: "Arrows" },
  { id: "brackets", label: "Brackets" },
  { id: "dividers", label: "Dividers" },
  { id: "music", label: "Music" },
  { id: "weather", label: "Weather & Sky" },
  { id: "chess", label: "Chess, Crowns & Cards" },
  { id: "math", label: "Math" },
  { id: "currency", label: "Currency" },
  { id: "shapes", label: "Shapes" },
  { id: "zodiac", label: "Zodiac" },
  { id: "gaming", label: "Gaming" },
  { id: "aesthetic", label: "Aesthetic" },
  { id: "kaomoji", label: "Kaomoji" },
  { id: "frames", label: "Frames" },
  { id: "combos", label: "Combos" },
];

const CATEGORY_SYNONYMS: Record<string, string> = {
  stars: "star sparkle shine glitter twinkle",
  hearts: "heart love cute valentine",
  flowers: "flower floral bloom rose sakura petal",
  arrows: "arrow direction pointer next back",
  brackets: "bracket frame corner quote parenthesis",
  dividers: "divider line separator border aesthetic",
  music: "music note song melody audio",
  weather: "weather sun moon cloud sky nature",
  chess: "chess crown king queen royal card suit dice game",
  math: "math mathematics symbol operator equation",
  currency: "currency money coin cash price",
  shapes: "shape geometric circle square triangle diamond",
  zodiac: "zodiac astrology horoscope planet star sign",
  gaming: "gaming game clan pro legend sword shield skull fire",
  aesthetic: "aesthetic cute soft sparkle kawaii bio",
  kaomoji: "kaomoji emoticon face cute expression",
  frames: "frame border wrap name decoration",
  combos: "combo combination decoration aesthetic cute",
};

export function codepointsOf(glyph: string): string {
  return [...glyph]
    .map((ch) => `U+${ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`)
    .join(" ");
}

export const SYMBOLS: readonly SymbolItem[] = SYMBOL_DATA.map(
  ([glyph, name, category, risk, extra]) => ({
    glyph,
    name,
    category,
    risk: risk as SymbolRisk,
    keywords:
      `${name.toLowerCase()} ${CATEGORY_SYNONYMS[category] ?? ""} ${extra}`.trim(),
    codepoints: codepointsOf(glyph),
  }),
);

const BY_GLYPH = new Map(SYMBOLS.map((s) => [s.glyph, s]));
export function symbolByGlyph(glyph: string): SymbolItem | undefined {
  return BY_GLYPH.get(glyph);
}

export function categoryCounts(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const s of SYMBOLS) counts.set(s.category, (counts.get(s.category) ?? 0) + 1);
  return counts;
}

/**
 * Keyword search over name + category synonyms + extra keywords + glyph +
 * codepoint (so "crown" finds ♛/👑 and "2605" finds ★). Every query token
 * must match; exact-name and keyword-prefix matches rank first.
 */
export function searchSymbols(
  query: string,
  category = "all",
  safeOnly = false,
): SymbolItem[] {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  const pool = SYMBOLS.filter(
    (s) =>
      (category === "all" || s.category === category) &&
      (!safeOnly || s.risk === "Safe" || s.risk === "Most apps"),
  );
  if (tokens.length === 0) return [...pool];
  const scored: { item: SymbolItem; score: number }[] = [];
  for (const item of pool) {
    const haystack =
      `${item.keywords} ${item.category} ${item.glyph} ${item.codepoints.toLowerCase()} ${item.codepoints.replace(/U\+/g, "").toLowerCase()}`;
    if (!tokens.every((t) => haystack.includes(t))) continue;
    let score = 0;
    const nameLower = item.name.toLowerCase();
    for (const t of tokens) {
      if (nameLower === t) score += 100;
      else if (nameLower.split(/\s+/).includes(t)) score += 40;
      else if (item.keywords.split(/\s+/).includes(t)) score += 20;
      else if (item.glyph === t) score += 60;
    }
    if (item.risk === "Safe") score += 2;
    scored.push({ item, score });
  }
  return scored
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

export const RISK_NOTES: Record<SymbolRisk, string> = {
  Safe: "Renders on almost every phone and app",
  "Most apps": "Works in most apps; older devices may differ",
  "Box risk": "⚠️ May show as a box □ on older devices/games",
  Emoji: "Colour emoji; counts and renders as emoji",
};
