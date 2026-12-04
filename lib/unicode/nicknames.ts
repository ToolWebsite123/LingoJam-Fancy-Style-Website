import {
  toBold,
  toBoldFraktur,
  toBoldItalic,
  toBoldSans,
  toBoldScript,
  toBubble,
  toDoubleStruck,
  toFraktur,
  toMonospace,
  toSansBoldItalic,
  toSansItalic,
  toScript,
  toSmallCaps,
  toVaporwave,
  wrapWithDecoration,
} from "@/lib/unicode/transforms";

export interface NicknameTemplate {
  id: string;
  label: string;
  build: (input: string) => string;
}

export interface GeneratedNickname {
  id: string;
  label: string;
  output: string;
}

/**
 * Curated decorated nickname combinations built strictly from our verified
 * Unicode transforms so emojis, digits, and non-Latin scripts (Urdu/Arabic)
 * stay intact inside decorative borders.
 */
export const TOP_NICKNAME_TEMPLATES: readonly NicknameTemplate[] = [
  // Batch 0 (default SSR-safe initial 5 — fast cross-OS Unicode symbols for instant paint)
  {
    id: "star-bold",
    label: "Classic Star Bold",
    build: (text) => wrapWithDecoration(toBold(text), "★ ", " ★"),
  },
  {
    id: "sparkle-cursive",
    label: "Sparkle Cursive",
    build: (text) => wrapWithDecoration(toBoldScript(text), "✧ ", " ✧"),
  },
  {
    id: "diamond-sans",
    label: "Diamond Bold Sans",
    build: (text) => wrapWithDecoration(toBoldSans(text), "✦ ", " ✦"),
  },
  {
    id: "hearts-italic",
    label: "Heart Bold Italic",
    build: (text) => wrapWithDecoration(toBoldItalic(text), "♡ ", " ♡"),
  },
  {
    id: "ornament-gothic",
    label: "Ornament Gothic",
    build: (text) => wrapWithDecoration(toFraktur(text), "❖ ", " ❖"),
  },

  // Batch 1 (ornate wings, shooting stars, corner brackets, crowns & emblems)
  {
    id: "royal-bold",
    label: "Royal Wings Bold",
    build: (text) => wrapWithDecoration(toBold(text), "꧁ ", " ꧂"),
  },
  {
    id: "star-sans",
    label: "Shooting Star Sans",
    build: (text) => wrapWithDecoration(toBoldSans(text), "★彡 ", " 彡★"),
  },
  {
    id: "brackets-small-caps",
    label: "Bracket Small Caps",
    build: (text) => wrapWithDecoration(toSmallCaps(text), "『 ", " 』"),
  },
  {
    id: "crown-gothic",
    label: "Crown Gothic",
    build: (text) => wrapWithDecoration(toFraktur(text), "♔ ", " ♔"),
  },
  {
    id: "emblem-bold-fraktur",
    label: "Emblem Blackletter",
    build: (text) => wrapWithDecoration(toBoldFraktur(text), "༒ ", " ༒"),
  },

  // Batch 2
  {
    id: "kaomoji-sans",
    label: "Playful Bold Sans",
    build: (text) => wrapWithDecoration(toBoldSans(text), "×͜× ", " ✦"),
  },
  {
    id: "gaming-crown-bold",
    label: "Gaming Crown",
    build: (text) => wrapWithDecoration(toBold(text), "亗 ", " 亗"),
  },
  {
    id: "bubble-stars",
    label: "Starred Bubble",
    build: (text) => wrapWithDecoration(toBubble(text), "★ ", " ★"),
  },
  {
    id: "arrow-sans-italic",
    label: "Arrow Sans Italic",
    build: (text) => wrapWithDecoration(toSansBoldItalic(text), "➤ ", " ◄"),
  },
  {
    id: "twin-hearts-cursive",
    label: "Twin Hearts Cursive",
    build: (text) => wrapWithDecoration(toBoldScript(text), "♥·♡ ", " ♡·♥"),
  },

  // Batch 3
  {
    id: "wings-gothic",
    label: "Royal Gothic",
    build: (text) => wrapWithDecoration(toBoldFraktur(text), "꧁ ", " ꧂"),
  },
  {
    id: "vapor-brackets",
    label: "Vaporwave Frame",
    build: (text) => wrapWithDecoration(toVaporwave(text), "『", "』"),
  },
  {
    id: "mono-crest",
    label: "Monospace Crest",
    build: (text) => wrapWithDecoration(toMonospace(text), "✦ ", " ✦"),
  },
  {
    id: "scroll-script",
    label: "Scroll Calligraphy",
    build: (text) => wrapWithDecoration(toScript(text), "༺ ", " ༻"),
  },
  {
    id: "minimal-small-caps",
    label: "Soft Star Small Caps",
    build: (text) => wrapWithDecoration(toSmallCaps(text), "☆ ", " ☆"),
  },

  // Batch 4
  {
    id: "blade-bold-sans",
    label: "Emblem Bold Sans",
    build: (text) => wrapWithDecoration(toBoldSans(text), "༒ ", " ༒"),
  },
  {
    id: "garland-sans-italic",
    label: "Garland Italic",
    build: (text) => wrapWithDecoration(toSansItalic(text), "✿.｡.:* ", " *:.｡.✿"),
  },
  {
    id: "crown-double-struck",
    label: "Royal Double-Struck",
    build: (text) => wrapWithDecoration(toDoubleStruck(text), "♔ ", " ♔"),
  },
  {
    id: "star-bold-italic",
    label: "Shooting Star Italic",
    build: (text) => wrapWithDecoration(toBoldItalic(text), "★彡 ", " 彡★"),
  },
  {
    id: "wings-small-caps",
    label: "Royal Small Caps",
    build: (text) => wrapWithDecoration(toSmallCaps(text), "꧁ ", " ꧂"),
  },
];

export const TOP_NICKNAMES_BATCH_SIZE = 5;
export const TOP_NICKNAMES_BATCH_COUNT = Math.floor(
  TOP_NICKNAME_TEMPLATES.length / TOP_NICKNAMES_BATCH_SIZE,
);

/**
 * Returns 5 distinct decorated nickname combinations for the given batch index.
 * Deterministic per batch index so SSR & hydration never mismatch, and advancing
 * batchIndex via "Generate another" always produces 5 fresh combinations.
 */
export function getTopNicknamesBatch(
  text: string,
  batchIndex: number,
): GeneratedNickname[] {
  const safeBatch =
    ((batchIndex % TOP_NICKNAMES_BATCH_COUNT) + TOP_NICKNAMES_BATCH_COUNT) %
    TOP_NICKNAMES_BATCH_COUNT;
  const start = safeBatch * TOP_NICKNAMES_BATCH_SIZE;
  const slice = TOP_NICKNAME_TEMPLATES.slice(
    start,
    start + TOP_NICKNAMES_BATCH_SIZE,
  );

  return slice.map((template) => ({
    id: template.id,
    label: template.label,
    output: template.build(text),
  }));
}

