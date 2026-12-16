/**
 * Urdu stylish text transforms.
 *
 * Honest scope: copy-and-paste text cannot change the Urdu typeface itself,
 * so these variants decorate the user's own Urdu/Arabic-script text with
 * kashida (tatweel ـ) stretching, frames, ornaments and brackets. The
 * underlying letters are never replaced, reordered or transliterated.
 *
 * Kashida rule: a tatweel is inserted ONLY between two letters that
 * actually join to each other — the letter before must be dual-joining
 * (joins to the following letter) and the letter after must join to the
 * preceding one. Right-joining letters (ا آ د ڈ ذ ر ڑ ز ژ و ؤ ة ى ے …)
 * never join to the letter after them, so nothing is ever inserted after
 * them and words are never visually broken apart. The lam-alef ligature
 * (لا) and the word اللہ/الله are also left unstretched.
 */

export const TATWEEL = "ـ"; // U+0640 ARABIC TATWEEL (kashida)

/** Letters that join to BOTH the preceding and the following letter. */
const DUAL_JOINING = new Set([
  "ب", "پ", "ت", "ٹ", "ث", "ج", "چ", "ح", "خ",
  "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق",
  "ک", "ك", "گ", "ل", "م", "ن", "ں", "ہ", "ھ", "ه",
  "ئ", "ی", "ي", "ۀ", "ۂ",
]);

/**
 * Letters that join to the preceding letter but never to the following
 * one — a kashida after any of these would break the word apart.
 */
const RIGHT_JOINING = new Set([
  "ا", "آ", "أ", "إ", "ٱ", "د", "ڈ", "ذ", "ر", "ڑ", "ز", "ژ",
  "و", "ؤ", "ة", "ى", "ے",
]);

const ALEF_FORMS = new Set(["ا", "آ", "أ", "إ", "ٱ"]);
const LAM = "ل";

/** Combining marks (harakat etc.) that attach to the preceding letter. */
function isCombiningMark(ch: string): boolean {
  const cp = ch.codePointAt(0) ?? 0;
  return (
    (cp >= 0x064b && cp <= 0x065f) || // harakat, shadda, maddah…
    cp === 0x0670 || // superscript alef
    (cp >= 0x06d6 && cp <= 0x06dc) ||
    (cp >= 0x06df && cp <= 0x06e4) ||
    cp === 0x06e7 ||
    cp === 0x06e8 ||
    (cp >= 0x06ea && cp <= 0x06ed) ||
    (cp >= 0x08d3 && cp <= 0x08ff) // Arabic Extended-A marks (approx.)
  );
}

export function isArabicScriptLetter(ch: string): boolean {
  const cp = ch.codePointAt(0) ?? 0;
  return (
    (cp >= 0x0620 && cp <= 0x064a) ||
    (cp >= 0x066e && cp <= 0x06d3) ||
    (cp >= 0x06fa && cp <= 0x06fc) ||
    cp === 0x06ff ||
    (cp >= 0x0750 && cp <= 0x077f) ||
    (cp >= 0x08a0 && cp <= 0x08ff) ||
    (cp >= 0xfb50 && cp <= 0xfdff) ||
    (cp >= 0xfe70 && cp <= 0xfeff)
  );
}

export function containsArabicScript(text: string): boolean {
  return [...text].some(isArabicScriptLetter);
}

/** True when a kashida may be inserted between `prev` and `next` letters. */
export function canStretchBetween(prev: string, next: string): boolean {
  if (!DUAL_JOINING.has(prev)) return false; // prev must join forward
  if (!DUAL_JOINING.has(next) && !RIGHT_JOINING.has(next)) return false;
  if (prev === LAM && ALEF_FORMS.has(next)) return false; // keep لا ligature
  return true;
}

export type KashidaPattern = "every" | "alternate" | "first" | "last";

/**
 * Insert `count` tatweels at valid joining points only.
 * Combining marks stay attached to their letter; existing tatweels,
 * ZWNJ, spaces, digits and punctuation are never stretched across.
 * The words اللہ / الله are left untouched, also inside longer words
 * such as ماشاءاللہ.
 */
export function addKashida(
  text: string,
  count = 2,
  pattern: KashidaPattern = "every",
): string {
  if (!text || count <= 0) return text;
  const stretch = TATWEEL.repeat(count);

  // Split into words so اللہ/الله can be protected and "first/last" join
  // is per word. Separators (spaces etc.) are preserved verbatim.
  return text
    .split(/(\s+)/u)
    .map((word) => {
      if (!word || /^\s+$/u.test(word)) return word;
      const bare = [...word].filter((ch) => !isCombiningMark(ch)).join("");
      if (bare === "ﷲ") return word;

      // Protected bare-letter ranges for اللہ / الله.
      const protectedRanges: [number, number][] = [];
      for (const sacred of ["اللہ", "الله"]) {
        let from = bare.indexOf(sacred);
        while (from !== -1) {
          protectedRanges.push([from, from + [...sacred].length - 1]);
          from = bare.indexOf(sacred, from + 1);
        }
      }

      // Units = one base character + its combining marks.
      const units: string[] = [];
      for (const ch of word) {
        if (isCombiningMark(ch) && units.length > 0) {
          units[units.length - 1] += ch;
        } else {
          units.push(ch);
        }
      }
      const baseOf = (unit: string) => [...unit][0] ?? "";

      // Bare-letter index of each unit (marks ride on their unit).
      const bareIndexOfUnit: number[] = [];
      {
        let bareIndex = -1;
        for (const unit of units) {
          if (!isCombiningMark(baseOf(unit))) bareIndex += 1;
          bareIndexOfUnit.push(bareIndex);
        }
      }
      const inProtectedRange = (unitIndex: number) =>
        protectedRanges.some(
          ([lo, hi]) =>
            bareIndexOfUnit[unitIndex]! >= lo &&
            bareIndexOfUnit[unitIndex]! <= hi,
        );

      const joinIndexes: number[] = [];
      for (let i = 0; i < units.length - 1; i += 1) {
        const prev = baseOf(units[i]!);
        const next = baseOf(units[i + 1]!);
        if (prev === TATWEEL || next === TATWEEL) continue;
        if (units[i]!.includes("\u200c") || units[i + 1]!.includes("\u200c")) {
          continue; // ZWNJ explicitly breaks the join
        }
        if (inProtectedRange(i) && inProtectedRange(i + 1)) continue;
        if (canStretchBetween(prev, next)) joinIndexes.push(i);
      }
      if (joinIndexes.length === 0) return word;

      const chosen = new Set<number>(
        pattern === "every"
          ? joinIndexes
          : pattern === "alternate"
            ? joinIndexes.filter((_, idx) => idx % 2 === 0)
            : pattern === "first"
              ? [joinIndexes[0]!]
              : [joinIndexes[joinIndexes.length - 1]!],
      );

      let out = "";
      units.forEach((unit, i) => {
        out += unit;
        if (chosen.has(i)) out += stretch;
      });
      return out;
    })
    .join("");
}

/** Append tatweels after the final letter when it can carry a stroke. */
export function addTrailingKashida(text: string, count = 3): string {
  const trimmed = text.trim();
  if (!trimmed) return text;
  const letters = [...trimmed].filter((ch) => !isCombiningMark(ch));
  const last = letters[letters.length - 1] ?? "";
  if (!DUAL_JOINING.has(last) && !RIGHT_JOINING.has(last)) return trimmed;
  if (last === TATWEEL) return trimmed;
  return trimmed + TATWEEL.repeat(count);
}

function wrap(prefix: string, suffix: string) {
  return (text: string) => {
    const core = text.trim();
    return core ? `${prefix}${core}${suffix}` : core;
  };
}

export type UrduVariantCategory =
  | "kashida"
  | "frames"
  | "ornaments"
  | "islamic"
  | "brackets";

export interface UrduVariant {
  id: string;
  name: string;
  category: UrduVariantCategory;
  transform: (text: string) => string;
}

export const URDU_CATEGORY_LABELS: Record<
  UrduVariantCategory | "all",
  string
> = {
  all: "All styles",
  kashida: "Kashida stretch ـ",
  frames: "Frames & borders",
  ornaments: "Symbols & ornaments",
  islamic: "Islamic ornaments",
  brackets: "Brackets",
};

const KASHIDA_VARIANTS: UrduVariant[] = [
  { id: "kashida-light", name: "Kashida Light", category: "kashida", transform: (t) => addKashida(t, 1) },
  { id: "kashida-medium", name: "Kashida Medium", category: "kashida", transform: (t) => addKashida(t, 2) },
  { id: "kashida-long", name: "Kashida Long", category: "kashida", transform: (t) => addKashida(t, 3) },
  { id: "kashida-extra-long", name: "Kashida Extra Long", category: "kashida", transform: (t) => addKashida(t, 5) },
  { id: "kashida-alternate", name: "Kashida Alternate", category: "kashida", transform: (t) => addKashida(t, 2, "alternate") },
  { id: "kashida-first-join", name: "Kashida First Join", category: "kashida", transform: (t) => addKashida(t, 3, "first") },
  { id: "kashida-last-join", name: "Kashida Last Join", category: "kashida", transform: (t) => addKashida(t, 3, "last") },
  { id: "kashida-trailing", name: "Trailing Kashida", category: "kashida", transform: (t) => addTrailingKashida(t, 3) },
  { id: "kashida-royal-frame", name: "Kashida + Royal Frame", category: "kashida", transform: (t) => wrap("꧁༺ ", " ༻꧂")(addKashida(t, 2)) },
  { id: "kashida-ornate-parens", name: "Kashida + Ornate Parens", category: "kashida", transform: (t) => wrap("﴿ ", " ﴾")(addKashida(t, 2)) },
  { id: "kashida-stars", name: "Kashida + Stars", category: "kashida", transform: (t) => wrap("★ ", " ★")(addKashida(t, 2)) },
  { id: "kashida-hearts", name: "Kashida + Hearts", category: "kashida", transform: (t) => wrap("♡ ", " ♡")(addKashida(t, 1)) },
];

/** [id, name, prefix, suffix] frame pairs. */
const FRAME_PAIRS: readonly (readonly [string, string, string, string])[] = [
  ["royal-wings", "Royal Wings", "꧁༺ ", " ༻꧂"],
  ["royal-simple", "Royal Simple", "꧁ ", " ꧂"],
  ["tibetan-wings", "Wing Frame", "༺ ", " ༻"],
  ["corner-brackets", "Corner Brackets", "『 ", " 』"],
  ["black-lenticular", "Bold Brackets", "【 ", " 】"],
  ["white-lenticular", "White Brackets", "〖 ", " 〗"],
  ["guillemets", "Guillemets", "« ", " »"],
  ["ornate-parens", "Ornate Parentheses", "﴿ ", " ﴾"],
  ["flower-frame", "Flower Frame", "❀ ", " ❀"],
  ["blossom-frame", "Blossom Frame", "✿ ", " ✿"],
  ["heart-frame", "Heart Frame", "♡ ", " ♡"],
  ["star-frame", "Star Frame", "★ ", " ★"],
  ["crescent-frame", "Crescent Frame", "☪ ", " ☪"],
  ["rub-el-hizb", "Rub el Hizb ۞", "۞ ", " ۞"],
  ["crown-frame", "Crown Frame", "♛ ", " ♛"],
  ["sparkle-frame", "Sparkle Frame", "✦ ", " ✦"],
  ["leaf-frame", "Leaf Frame", "⚘ ", " ⚘"],
  ["diamond-frame", "Diamond Frame", "◆ ", " ◆"],
  ["moon-frame", "Moon Frame", "☾ ", " ☾"],
  ["butterfly-frame", "Butterfly Frame", "🦋 ", " 🦋"],
];

const ORNAMENT_PAIRS: readonly (readonly [string, string, string, string])[] = [
  ["ornament-line-star", "Line · Star · Line", "── ✦ ", " ✦ ──"],
  ["ornament-double-line", "Double Line", "═══ ", " ═══"],
  ["ornament-flower-dots", "Flower Dots", "❀• ", " •❀"],
  ["ornament-heart-sparkle", "Heart Sparkles", "♡‧₊˚ ", " ˚₊‧♡"],
  ["ornament-aesthetic", "Aesthetic Sparkle", "✧･ﾟ ", " ･ﾟ✧"],
  ["ornament-stardust", "Stardust", "⋆｡˚ ", " ˚｡⋆"],
  ["ornament-moon-stars", "Moon & Stars", "🌙✨ ", " ✨🌙"],
  ["ornament-rose", "Rose Pair", "🌹 ", " 🌹"],
  ["ornament-dove", "Dove Pair", "🕊️ ", " 🕊️"],
  ["ornament-crown-stars", "Crown Stars", "♛★ ", " ★♛"],
  ["ornament-waves", "Waves", "〰️ ", " 〰️"],
  ["ornament-bow", "Bow Pair", "🎀 ", " 🎀"],
  ["ornament-sparkle-hearts", "Sparkle Hearts", "✦♡ ", " ♡✦"],
  ["ornament-leaf-vine", "Leaf Vine", "🌿 ", " 🌿"],
];

const ISLAMIC_PAIRS: readonly (readonly [string, string, string, string])[] = [
  ["islamic-rub-ornate", "۞ Ornate ۞", "۞ ﴿ ", " ﴾ ۞"],
  ["islamic-asterisk", "Arabic Asterisk ٭", "٭ ", " ٭"],
  ["islamic-crescent-stars", "Crescent Stars", "☪ ✦ ", " ✦ ☪"],
  ["islamic-verse-sign", "Verse Sign ؎", "؎ ", " ؎"],
  ["islamic-kashida-ornate", "Kashida in ﴿ ﴾", "﴿ ", " ﴾"], // transform overridden below
  ["islamic-mosque", "Mosque Pair", "🕌 ", " 🕌"],
  ["islamic-prayer", "Prayer Hands", "🤲 ", " 🤲"],
  ["islamic-crescent-moon", "Crescent Moon", "🌙 ", " 🌙"],
  ["islamic-rub-stars", "۞ Stars ۞", "✦ ۞ ", " ۞ ✦"],
  ["islamic-guillemet-ornate", "« ﴿ ﴾ »", "« ﴿ ", " ﴾ »"],
];

const BRACKET_PAIRS: readonly (readonly [string, string, string, string])[] = [
  ["bracket-angle", "Angle Brackets", "〈 ", " 〉"],
  ["bracket-double-angle", "Double Angle", "《 ", " 》"],
  ["bracket-tortoise", "Tortoise Shell", "〔 ", " 〕"],
  ["bracket-round", "Round Brackets", "( ", " )"],
  ["bracket-square", "Square Brackets", "[ ", " ]"],
  ["bracket-curly", "Curly Brackets", "{ ", " }"],
  ["bracket-single-corner", "Single Corner", "「 ", " 」"],
  ["bracket-white-square", "White Square", "〚 ", " 〛"],
];

export const URDU_VARIANTS: readonly UrduVariant[] = [
  ...KASHIDA_VARIANTS,
  ...FRAME_PAIRS.map(([id, name, prefix, suffix]) => ({
    id: `frame-${id}`,
    name,
    category: "frames" as const,
    transform: wrap(prefix, suffix),
  })),
  ...ORNAMENT_PAIRS.map(([id, name, prefix, suffix]) => ({
    id,
    name,
    category: "ornaments" as const,
    transform: wrap(prefix, suffix),
  })),
  ...ISLAMIC_PAIRS.map(([id, name, prefix, suffix]) => ({
    id,
    name,
    category: "islamic" as const,
    transform:
      id === "islamic-kashida-ornate"
        ? (t: string) => wrap("﴿ ", " ﴾")(addKashida(t, 3))
        : wrap(prefix, suffix),
  })),
  ...BRACKET_PAIRS.map(([id, name, prefix, suffix]) => ({
    id,
    name,
    category: "brackets" as const,
    transform: wrap(prefix, suffix),
  })),
];

export function getUrduVariantsByCategory(
  category: UrduVariantCategory | "all",
): UrduVariant[] {
  return category === "all"
    ? [...URDU_VARIANTS]
    : URDU_VARIANTS.filter((v) => v.category === category);
}

/** TRY presets — Urdu names and everyday phrases. */
export const URDU_TRY_PRESETS: readonly string[] = [
  "احمد",
  "فاطمہ",
  "علی",
  "مریم",
  "السلام علیکم",
  "ماشاءاللہ",
  "الحمدللہ",
  "پاکستان",
  "محبت",
  "خواب",
  "شہزادہ",
  "دل کی بات",
] as const;

/** Urdu alphabet for the copy/append letter grid. */
export const URDU_ALPHABET: readonly string[] = [
  "ا", "آ", "ب", "پ", "ت", "ٹ", "ث", "ج", "چ", "ح",
  "خ", "د", "ڈ", "ذ", "ر", "ڑ", "ز", "ژ", "س", "ش",
  "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ک", "گ",
  "ل", "م", "ن", "ں", "و", "ہ", "ھ", "ء", "ی", "ے",
] as const;

/** Right-joining letters shown in the honest explainer note. */
export const URDU_NON_JOINERS_EXAMPLE = "ا د ڈ ذ ر ڑ ز ژ و ے";
