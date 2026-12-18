import { platformLimit } from "@/lib/platform-limits";
/**
 * Zalgo / glitch engine.
 *
 * Audit gaps implemented here (15 Dec 2026 deep live audit):
 * - three independent direction amounts (above / through / below),
 * - deterministic seed (same text + settings + seed = same output,
 *   shareable via URL hash) — no competitor offered a seed,
 * - digits are decorated, punctuation/emoji/Urdu/spaces are preserved
 *   unmarked (CopyFont dropped digits, Nick marked spaces),
 * - unzalgo that keeps real accents and still cleans light zalgo
 *   (LingoFonts' keep-accents mode ignored 1–2 mark zalgo),
 * - honest output counts vs platform limits.
 */

export const ZALGO_ABOVE_MARKS = [
  "\u0300", "\u0301", "\u0302", "\u0303", "\u0304", "\u0305", "\u0306",
  "\u0307", "\u0308", "\u0309", "\u030A", "\u030B", "\u030C", "\u030D",
  "\u030E", "\u030F", "\u0310", "\u0311", "\u0312", "\u0313", "\u0314",
  "\u0315", "\u031A", "\u033D", "\u033E", "\u033F", "\u0340", "\u0341",
  "\u0342", "\u0343", "\u0344", "\u0346", "\u034A", "\u034B", "\u034C",
  "\u0350", "\u0351", "\u0352", "\u0357", "\u035B", "\u0363", "\u0364",
  "\u0365", "\u0366", "\u0367", "\u0368", "\u0369", "\u036A", "\u036B",
  "\u036C", "\u036D", "\u036E", "\u036F",
] as const;

export const ZALGO_MID_MARKS = [
  "\u0334", "\u0335", "\u0336", "\u0337", "\u0338", "\u034F", "\u0353",
  "\u0354", "\u0355", "\u0356", "\u0359", "\u035A", "\u035C", "\u035D",
  "\u035E", "\u035F", "\u0360", "\u0361", "\u0362",
] as const;

export const ZALGO_BELOW_MARKS = [
  "\u0316", "\u0317", "\u0318", "\u0319", "\u031C", "\u031D", "\u031E",
  "\u031F", "\u0320", "\u0321", "\u0322", "\u0323", "\u0324", "\u0325",
  "\u0326", "\u0327", "\u0328", "\u0329", "\u032A", "\u032B", "\u032C",
  "\u032D", "\u032E", "\u032F", "\u0330", "\u0331", "\u0332", "\u0333",
  "\u0339", "\u033A", "\u033B", "\u033C", "\u0345", "\u0347", "\u0348",
  "\u0349", "\u034D", "\u034E", "\u0353", "\u0354", "\u0355", "\u0356",
  "\u0359", "\u035A", "\u035C", "\u035D", "\u035E", "\u035F", "\u0360",
] as const;

export type ZalgoDistribution =
  | "flat"
  | "creep-up"
  | "creep-down"
  | "wave"
  | "center"
  | "edges";

export type ZalgoApplyTo =
  | "all"
  | "vowels"
  | "consonants"
  | "alternating"
  | "word-initials";

export interface ZalgoOptions {
  above: number;
  mid?: number;
  below: number;
  seed?: number | string;
  distribution?: ZalgoDistribution;
  applyTo?: ZalgoApplyTo;
}

export const ZALGO_MAX_ABOVE = 20;
export const ZALGO_MAX_MID = 5;
export const ZALGO_MAX_BELOW = 20;

export const ZALGO_PRESETS = [
  { id: "subtle", label: "Subtle", above: 1, mid: 0, below: 1 },
  { id: "normal", label: "Normal", above: 3, mid: 1, below: 3 },
  { id: "strong", label: "Strong", above: 6, mid: 2, below: 6 },
  { id: "chaos", label: "Chaos", above: 12, mid: 3, below: 12 },
  { id: "void", label: "Void", above: 14, mid: 2, below: 14 },
] as const;

export type ZalgoPresetId = (typeof ZALGO_PRESETS)[number]["id"] | "custom";

/** Stable string/number seed -> uint32 (xmur3-style). */
export function hashSeed(seed: number | string): number {
  const text = String(seed);
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/** mulberry32 PRNG — deterministic for a given seed. */
export function seededRandom(seed: number | string): () => number {
  let state = hashSeed(seed);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const VOWELS = new Set([..."aeiouAEIOU"]);

/**
 * Only Latin letters/digits and styled math/letterlike letters get marks.
 * Spaces, punctuation, emoji and connected scripts (Urdu/Arabic/…) are
 * preserved exactly, unmarked.
 */
export function isDecoratableChar(char: string): boolean {
  const cp = char.codePointAt(0);
  if (cp === undefined) return false;
  if (/^[A-Za-z0-9]$/.test(char)) return true;
  // Fullwidth / circled / parenthesized styled letters normalize to ASCII.
  if (/^[A-Za-z0-9]$/.test(char.normalize("NFKD"))) return true;
  // Mathematical alphanumeric (bold/script/fraktur/mono/double-struck…)
  if (cp >= 0x1d400 && cp <= 0x1d7ff) return true;
  // Letterlike symbols used by styled alphabets (ℂ ℍ ℕ ℙ ℚ ℝ ℤ ℎ ℓ…)
  if (cp >= 0x2100 && cp <= 0x214f && /\p{L}/u.test(char)) return true;
  // Small caps / modifier letters used by styled alphabets
  if (cp >= 0x1d00 && cp <= 0x1d7f && /\p{L}/u.test(char)) return true;
  if (cp >= 0xa730 && cp <= 0xa7ff && /\p{L}/u.test(char)) return true;
  return false;
}

function distributionScale(
  distribution: ZalgoDistribution,
  index: number,
  total: number,
): number {
  if (total <= 1) return 1;
  const t = index / (total - 1);
  switch (distribution) {
    case "creep-up":
      return 0.15 + 0.85 * t;
    case "creep-down":
      return 1 - 0.85 * t;
    case "wave":
      return 0.25 + 0.75 * Math.abs(Math.sin(t * Math.PI * 2));
    case "center":
      return 0.15 + 0.85 * (1 - Math.abs(t - 0.5) * 2);
    case "edges":
      return 0.15 + 0.85 * Math.abs(t - 0.5) * 2;
    default:
      return 1;
  }
}

const clampAmount = (value: number, max: number) =>
  Math.max(0, Math.min(max, Math.floor(value) || 0));

export function zalgoText(input: string, options: ZalgoOptions): string {
  if (!input) return "";
  let above = clampAmount(options.above, ZALGO_MAX_ABOVE);
  let mid = clampAmount(options.mid ?? 0, ZALGO_MAX_MID);
  let below = clampAmount(options.below, ZALGO_MAX_BELOW);
  // Safety cap: at most 30 marks per letter total (MuxGen chaos parity),
  // scaled proportionally so direction balance is preserved.
  const total = above + mid + below;
  if (total > 30) {
    const scale = 30 / total;
    above = Math.floor(above * scale);
    mid = Math.floor(mid * scale);
    below = Math.max(0, 30 - above - mid);
  }
  if (above + mid + below === 0) return input;

  const distribution = options.distribution ?? "flat";
  const applyTo = options.applyTo ?? "all";
  const random = seededRandom(options.seed ?? 42);
  const chars = Array.from(input);
  const decoratableTotal = chars.filter(isDecoratableChar).length;
  let decoratableIndex = 0;
  let wordStart = true;

  return chars
    .map((char) => {
      const isSpace = /\s/.test(char);
      const decoratable = isDecoratableChar(char);
      const atWordStart = wordStart;
      wordStart = isSpace;
      if (!decoratable) return char;

      const index = decoratableIndex;
      decoratableIndex += 1;

      const plain = char.normalize("NFKD").replace(/[^\x00-\x7f]/g, "");
      const letter = /^[A-Za-z]$/.test(plain) ? plain : /^[A-Za-z]$/.test(char) ? char : "";
      if (applyTo === "vowels" && !(letter && VOWELS.has(letter))) return char;
      if (applyTo === "consonants" && !(letter && !VOWELS.has(letter))) return char;
      if (applyTo === "alternating" && index % 2 === 1) return char;
      if (applyTo === "word-initials" && !atWordStart) return char;

      const scale = distributionScale(distribution, index, decoratableTotal);
      const countAbove = Math.round(above * scale);
      const countMid = Math.round(mid * scale);
      const countBelow = Math.round(below * scale);

      let out = char;
      for (let i = 0; i < countAbove; i += 1) {
        out += ZALGO_ABOVE_MARKS[Math.floor(random() * ZALGO_ABOVE_MARKS.length)];
      }
      for (let i = 0; i < countMid; i += 1) {
        // U+034F grapheme joiner is invisible — skip it in output.
        let mark = ZALGO_MID_MARKS[Math.floor(random() * ZALGO_MID_MARKS.length)];
        if (mark === "\u034F") mark = "\u0336";
        out += mark;
      }
      for (let i = 0; i < countBelow; i += 1) {
        out += ZALGO_BELOW_MARKS[Math.floor(random() * ZALGO_BELOW_MARKS.length)];
      }
      return out;
    })
    .join("");
}

/** Combining mark ranges stripped by unzalgo. */
const COMBINING_MARK =
  /[\u0300-\u036F\u0483-\u0489\u0591-\u05BD\u05BF\u05C1-\u05C2\u05C4-\u05C7\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED\u0711\u0730-\u074A\u07A6-\u07B0\u07EB-\u07F3\u0816-\u0819\u081B-\u0823\u0825-\u0827\u0829-\u082D\u0859-\u085B\u08D3-\u08E1\u08E3-\u0902\u093A\u093C\u0941-\u0948\u094D\u0951-\u0957\u0962\u0963\u0981\u09BC\u09C1-\u09C4\u09CD\u09E2\u09E3\u0A01\u0A02\u0A3C\u0A41\u0A42\u0A47\u0A48\u0A4B-\u0A4D\u0A51\u0A70\u0A71\u0A75\u0A81\u0A82\u0ABC\u0AC1-\u0AC5\u0AC7\u0AC8\u0ACD\u0AE2\u0AE3\u0B01\u0B3C\u0B3F\u0B41-\u0B44\u0B4D\u0B56\u0B62\u0B63\u0B82\u0BC0\u0BCD\u0C3E-\u0C40\u0C46-\u0C48\u0C4A-\u0C4D\u0C55\u0C56\u0C62\u0C63\u0C81\u0CBC\u0CBF\u0CC6\u0CCC\u0CCD\u0CE2\u0CE3\u0D01\u0D41-\u0D44\u0D4D\u0D62\u0D63\u0DCA\u0DD2-\u0DD4\u0DD6\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\u0EB1\u0EB4-\u0EB9\u0EBB\u0EBC\u0EC8-\u0ECD\u0F18\u0F19\u0F35\u0F37\u0F39\u0F71-\u0F7E\u0F80-\u0F84\u0F86\u0F87\u0F8D-\u0F97\u0F99-\u0FBC\u0FC6\u102D-\u1030\u1032-\u1037\u1039\u103A\u103D\u103E\u1058\u1059\u105E-\u1060\u1071-\u1074\u1082\u1085\u1086\u108D\u109D\u135D-\u135F\u1712-\u1714\u1732-\u1734\u1752\u1753\u1772\u1773\u17B4\u17B5\u17B7-\u17BD\u17C6\u17C9-\u17D3\u17DD\u180B-\u180E\u18A9\u1920-\u1922\u1927\u1928\u1932\u1939-\u193B\u1A17\u1A18\u1A1B\u1A56\u1A58-\u1A5E\u1A60\u1A62\u1A65-\u1A6C\u1A73-\u1A7C\u1A7F\u1B00-\u1B03\u1B34\u1B36-\u1B3A\u1B3C\u1B42\u1B6B-\u1B73\u1B80\u1B81\u1BA2-\u1BA5\u1BA8\u1BA9\u1BAB\u1BE6\u1BE8\u1BE9\u1BED\u1BEF-\u1BF1\u1C2C-\u1C33\u1C36\u1C37\u1CD0-\u1CD2\u1CD4-\u1CE0\u1CE2-\u1CE8\u1CED\u1CF4\u1CF8\u1CF9\u1DC0-\u1DF5\u1DFC-\u1DFF\u20D0-\u20F0\u2CEF-\u2CF1\u2D7F\u2DE0-\u2DFF\u302A-\u302D\u3099\u309A\uA66F\uA674-\uA67D\uA69E\uA69F\uA6F0\uA6F1\uA802\uA806\uA80B\uA825\uA826\uA8C4\uA8E0-\uA8F1\uA926-\uA92D\uA947-\uA951\uA980-\uA982\uA9B3\uA9B6-\uA9B9\uA9BC\uA9E5\uAA29-\uAA2E\uAA31\uAA32\uAA35\uAA36\uAA43\uAA4C\uAA7C\uAAB0\uAAB2-\uAAB4\uAAB7\uAAB8\uAABE\uAABF\uAAC1\uAAEC\uAAED\uAAF6\uABE5\uABE8\uABED\uFB1E\uFE20-\uFE2F]/g;

export interface UnzalgoResult {
  text: string;
  removed: number;
}

/**
 * Remove zalgo/glitch combining marks.
 * keepAccents: a word with exactly one marked letter carrying one common
 * accent (café) keeps it; words where marks stack or spread across
 * letters are zalgo and lose every mark — including light 1-mark zalgo,
 * which naive NFC composition would turn into fake accents (vöîd).
 */
const COMMON_ACCENTS = new Set([
  "\u0300", "\u0301", "\u0302", "\u0303", "\u0304", "\u0306",
  "\u0308", "\u030A", "\u030C", "\u0327",
]);

export function unzalgo(
  input: string,
  options: { keepAccents?: boolean } = {},
): UnzalgoResult {
  if (!input) return { text: "", removed: 0 };
  if (!options.keepAccents) {
    let removed = 0;
    const text = input.normalize("NFD").replace(COMBINING_MARK, () => {
      removed += 1;
      return "";
    });
    return { text, removed };
  }
  let removed = 0;
  const text = input
    .split(/(\s+)/)
    .map((word) => {
      if (!word || /^\s+$/.test(word)) return word;
      const clusters: { base: string; marks: string[] }[] = [];
      for (const char of word) {
        if (COMBINING_MARK.test(char) && clusters.length > 0) {
          COMBINING_MARK.lastIndex = 0;
          clusters[clusters.length - 1]!.marks.push(char);
        } else {
          COMBINING_MARK.lastIndex = 0;
          clusters.push({ base: char, marks: [] });
        }
      }
      const marked = clusters.filter((cluster) => cluster.marks.length > 0);
      const keepAccent =
        marked.length === 1 &&
        marked[0]!.marks.length === 1 &&
        COMMON_ACCENTS.has(marked[0]!.marks[0]!);
      return clusters
        .map((cluster) => {
          if (cluster.marks.length === 0) return cluster.base;
          if (keepAccent) return (cluster.base + cluster.marks[0]).normalize("NFC");
          removed += cluster.marks.length;
          return cluster.base;
        })
        .join("");
    })
    .join("");
  return { text, removed };
}

export function countCombiningMarks(text: string): number {
  return (text.match(COMBINING_MARK) ?? []).length;
}

export interface ZalgoCounts {
  /** Base characters a reader sees (grapheme-ish: code points minus marks). */
  visible: number;
  codePoints: number;
  utf16: number;
  marks: number;
  /** X/Twitter weighted length (Latin + combining marks = 1, most else 2). */
  xWeighted: number;
}

export function zalgoCounts(text: string): ZalgoCounts {
  const codePoints = Array.from(text).length;
  const marks = countCombiningMarks(text);
  let xWeighted = 0;
  for (const char of text) {
    const cp = char.codePointAt(0) ?? 0;
    xWeighted +=
      cp <= 0x10ff ||
      (cp >= 0x2000 && cp <= 0x200d) ||
      (cp >= 0x2010 && cp <= 0x201f) ||
      (cp >= 0x2032 && cp <= 0x2037)
        ? 1
        : 2;
  }
  return {
    visible: codePoints - marks,
    codePoints,
    utf16: text.length,
    marks,
    xWeighted,
  };
}

export const ZALGO_PLATFORMS = [
  { id: "x", label: "X post", limit: platformLimit("xPost"), measure: "xWeighted" },
  { id: "discord", label: "Discord message", limit: platformLimit("discordMessage"), measure: "codePoints" },
  { id: "instagram", label: "Instagram caption", limit: platformLimit("instagramCaption"), measure: "codePoints" },
  { id: "instagram-bio", label: "Instagram bio", limit: platformLimit("instagramBio"), measure: "codePoints" },
  { id: "tiktok-bio", label: "TikTok bio", limit: platformLimit("tiktokBio"), measure: "codePoints" },
] as const;

export interface ZalgoShareState {
  text: string;
  above: number;
  mid: number;
  below: number;
  seed: string;
}

export function encodeZalgoShare(state: ZalgoShareState): string {
  const params = new URLSearchParams({
    text: state.text,
    above: String(state.above),
    mid: String(state.mid),
    below: String(state.below),
    seed: state.seed,
  });
  return `#${params.toString()}`;
}

export function decodeZalgoShare(hash: string): ZalgoShareState | null {
  const raw = hash.replace(/^#/, "");
  if (!raw) return null;
  const params = new URLSearchParams(raw);
  if (!params.has("seed") && !params.has("above")) return null;
  const num = (key: string, fallback: number, max: number) => {
    const value = Number(params.get(key));
    return Number.isFinite(value)
      ? Math.max(0, Math.min(max, Math.floor(value)))
      : fallback;
  };
  return {
    text: (params.get("text") ?? "").slice(0, 1000),
    above: num("above", 3, ZALGO_MAX_ABOVE),
    mid: num("mid", 1, ZALGO_MAX_MID),
    below: num("below", 3, ZALGO_MAX_BELOW),
    seed: (params.get("seed") ?? "42").slice(0, 64),
  };
}
