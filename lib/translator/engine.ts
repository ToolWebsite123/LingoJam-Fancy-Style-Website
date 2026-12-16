export type RulePair = [string, string];
export type RuleKind = "words" | "phrases" | "prefixes" | "suffixes" | "infix" | "regex";
export const RULE_KINDS: RuleKind[] = ["words", "phrases", "prefixes", "suffixes", "infix", "regex"];

export interface TranslatorAppearance { theme: string; fontSize: string }
export const DEFAULT_APPEARANCE: TranslatorAppearance = { theme: "burgundy", fontSize: "md" };
export const TRANSLATOR_THEMES: Record<string, { label: string; accent: string; soft: string; ink: string }> = {
  burgundy: { label: "Burgundy", accent: "#800F3A", soft: "#FDF2F6", ink: "#3D0A1E" },
  ocean: { label: "Ocean", accent: "#0369A1", soft: "#EFF6FF", ink: "#0C2D48" },
  forest: { label: "Forest", accent: "#15803D", soft: "#F0FDF4", ink: "#12351F" },
  sunset: { label: "Sunset", accent: "#EA580C", soft: "#FFF7ED", ink: "#431407" },
  violet: { label: "Violet", accent: "#7C3AED", soft: "#F5F3FF", ink: "#2E1065" },
  mono: { label: "Mono Dark", accent: "#111827", soft: "#F3F4F6", ink: "#111827" },
};
export const FONT_SIZES: Record<string, { label: string; px: number }> = {
  sm: { label: "Small", px: 14 }, md: { label: "Medium", px: 16 },
  lg: { label: "Large", px: 18 }, xl: { label: "Extra Large", px: 21 },
};
export function normalizeAppearance(v: unknown): TranslatorAppearance {
  const o = (v && typeof v === "object") ? v as Record<string, unknown> : {};
  return {
    theme: typeof o.theme === "string" && o.theme in TRANSLATOR_THEMES ? o.theme : DEFAULT_APPEARANCE.theme,
    fontSize: typeof o.fontSize === "string" && o.fontSize in FONT_SIZES ? o.fontSize : DEFAULT_APPEARANCE.fontSize,
  };
}

/** Basic catastrophic-regex guard: length, compile, nested quantifiers,
 *  backreferences and lookarounds are rejected. Returns error or null. */
export function regexPatternError(pattern: string): string | null {
  if (!pattern) return "Pattern is empty.";
  if (pattern.length > 120) return "Pattern must be 120 characters or less.";
  if (/\\[1-9]/.test(pattern)) return "Backreferences (\\1) are not allowed.";
  if (/\(\?[=!<]/.test(pattern)) return "Lookahead/lookbehind are not allowed.";
  if (/\([^)]*[+*][^)]*\)\s*[+*?]/.test(pattern)) return "Nested quantifiers like (a+)+ are not allowed.";
  if (/\(\.\*\)[+*]|\(\.[+]\)[+*]/.test(pattern)) return "Patterns like (.*)+ are not allowed.";
  const big = /\{(\d+)(?:,(\d+))?\}/g;
  let m: RegExpExecArray | null;
  while ((m = big.exec(pattern))) {
    if (Number(m[1]) > 50 || (m[2] && Number(m[2]) > 50)) return "Repeat counts above 50 are not allowed.";
  }
  try { new RegExp(pattern, "gi"); } catch { return "Invalid regular expression."; }
  return null;
}

export const TRANSLATOR_CATEGORIES = [
  { id: "fun", label: "Fun" },
  { id: "cute", label: "Cute" },
  { id: "gaming", label: "Gaming" },
  { id: "classic", label: "Classic" },
  { id: "slang", label: "Slang" },
  { id: "animals", label: "Animals" },
] as const;
export type TranslatorCategoryId = (typeof TRANSLATOR_CATEGORIES)[number]["id"];
export const DEFAULT_CATEGORY: TranslatorCategoryId = "fun";
export function normalizeTranslatorCategory(v: unknown): TranslatorCategoryId {
  return TRANSLATOR_CATEGORIES.some((c) => c.id === v)
    ? (v as TranslatorCategoryId)
    : DEFAULT_CATEGORY;
}
export function isTranslatorCategory(v: unknown): v is TranslatorCategoryId {
  return TRANSLATOR_CATEGORIES.some((c) => c.id === v);
}

/** Exactly 30 starter sentences offered when a translator has no samples. */
export const DEFAULT_SAMPLE_SENTENCES: string[] = [
  "Hello, how are you today?",
  "I love spending time with my friends.",
  "The quick brown fox jumps over the lazy dog.",
  "Thank you so much for your help!",
  "What are you doing this weekend?",
  "I am so happy to see you again.",
  "Let's go on an adventure together.",
  "You are my best friend in the whole world.",
  "Good morning, sunshine!",
  "I can't wait for the party tonight.",
  "That was the funniest joke ever.",
  "Please pass the popcorn, this movie is great.",
  "We won the game, let's celebrate!",
  "My cat is sleeping on the couch again.",
  "I need a cup of coffee right now.",
  "Happy birthday! Make a wish.",
  "The weather is perfect for a picnic.",
  "You did an amazing job, well done!",
  "I miss you, let's talk soon.",
  "Dinner is ready, come and eat.",
  "That song is stuck in my head.",
  "Let's take a photo together.",
  "I am learning something new every day.",
  "Be kind, be brave, be yourself.",
  "The treasure is hidden under the old tree.",
  "Wow, that is absolutely incredible!",
  "See you later, alligator.",
  "I promise I will be there on time.",
  "Laughter is the best medicine.",
  "Good night, sweet dreams, sleep tight.",
];

export interface TranslatorDef {
  id?: string;
  name: string;
  subtitle: string;
  lang1: string;
  lang2: string;
  description: string;
  isPrivate: boolean;
  reverse: boolean;
  words: RulePair[];
  phrases: RulePair[];
  prefixes: RulePair[];
  suffixes: RulePair[];
  infix: RulePair[];
  regex: RulePair[];
  appearance?: TranslatorAppearance;
  ordering?: string;
  category: string;
  about: string;
  sampleSentences: string[];
}

export function countRules(def: TranslatorDef): number {
  return RULE_KINDS.reduce((n, k) => n + (def[k]?.length ?? 0), 0);
}

export const emptyTranslator = (): TranslatorDef => ({
  name: "", subtitle: "", lang1: "English", lang2: "My Language",
  description: "", isPrivate: false, reverse: true,
  words: [], phrases: [], prefixes: [], suffixes: [], infix: [], regex: [],
  appearance: { ...DEFAULT_APPEARANCE }, ordering: "",
  category: DEFAULT_CATEGORY, about: "", sampleSentences: [],
});

export function pairsFromColumns(left: string, right: string): RulePair[] {
  const a = left.split("\n"), b = right.split("\n");
  const out: RulePair[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const l = (a[i] ?? "").trim(), r = (b[i] ?? "").trim();
    if (l && r) out.push([l, r]);
  }
  return out;
}
export function columnsFromPairs(pairs: RulePair[]): [string, string] {
  return [pairs.map((p) => p[0]).join("\n"), pairs.map((p) => p[1]).join("\n")];
}

function preserveCase(source: string, target: string): string {
  if (!target) return target;
  const letters = source.replace(/[^\p{L}]/gu, "");
  if (letters.length > 1 && letters === letters.toUpperCase()) return target.toUpperCase();
  if (/^\p{Lu}/u.test(source)) return target.charAt(0).toUpperCase() + target.slice(1);
  return target;
}
const isWordChar = (ch: string | undefined) => !!ch && /[\p{L}\p{N}'’]/u.test(ch);

function applyAffixes(word: string, def: TranslatorDef, dir: 0 | 1): string {
  const pick = (pairs: RulePair[]) => pairs.map((p) => [p[dir], p[1 - dir]] as RulePair).filter(([s]) => s);
  let w = word;
  // Infix: replace inside the word (not first/last char position only check via index>0)
  for (const [s, t] of pick(def.infix)) {
    const idx = w.toLowerCase().indexOf(s.toLowerCase(), 1);
    if (idx > 0 && idx + s.length < w.length) {
      w = w.slice(0, idx) + preserveCase(w.slice(idx, idx + s.length), t) + w.slice(idx + s.length);
      break;
    }
  }
  for (const [s, t] of pick(def.prefixes)) {
    if (w.length > s.length && w.toLowerCase().startsWith(s.toLowerCase())) {
      w = preserveCase(w.slice(0, s.length), t) + w.slice(s.length);
      break;
    }
  }
  for (const [s, t] of pick(def.suffixes)) {
    if (w.length > s.length && w.toLowerCase().endsWith(s.toLowerCase())) {
      w = w.slice(0, w.length - s.length) + preserveCase(w.slice(w.length - s.length), t);
      break;
    }
  }
  return w;
}

/** Translate text. direction "forward" = lang1→lang2, "reverse" = lang2→lang1.
 *  Phrases are matched before words; within each list, top rows win. */
export function translate(text: string, def: TranslatorDef, direction: "forward" | "reverse" = "forward"): string {
  if (!text) return "";
  const dir = direction === "forward" ? 0 : 1;
  const phrases = def.phrases.map((p) => [p[dir], p[1 - dir]] as RulePair).filter(([s]) => s.trim());
  const wordMap = new Map<string, string>();
  for (const p of def.words) {
    const s = p[dir].trim().toLowerCase();
    if (s && !wordMap.has(s)) wordMap.set(s, p[1 - dir] ?? "");
  }
  let out = "", i = 0;
  while (i < text.length) {
    // Phrase match at position i (priority = list order)
    let matched = false;
    if (!isWordChar(text[i - 1])) {
      for (const [s, t] of phrases) {
        const slice = text.slice(i, i + s.length);
        if (slice.toLowerCase() === s.toLowerCase() && !isWordChar(text[i + s.length])) {
          out += preserveCase(slice, t);
          i += s.length;
          matched = true;
          break;
        }
      }
    }
    if (matched) continue;
    const wordMatch = /^[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/u.exec(text.slice(i));
    if (wordMatch) {
      const word = wordMatch[0];
      const hit = wordMap.get(word.toLowerCase());
      out += hit !== undefined ? preserveCase(word, hit) : applyAffixes(word, def, dir as 0 | 1);
      i += word.length;
    } else {
      out += text[i];
      i += 1;
    }
  }
  out = applyRegexRules(out, def, dir as 0 | 1);
  return applyOrdering(out, def.ordering ?? "");
}

/** Regex rules run on the whole translated text, in list order.
 *  Unsafe/invalid patterns are skipped. Input capped for safety. */
function applyRegexRules(text: string, def: TranslatorDef, dir: 0 | 1): string {
  let out = text.slice(0, 5000);
  for (const pair of def.regex ?? []) {
    const pattern = pair[dir] ?? "", replacement = pair[1 - dir] ?? "";
    if (!pattern || regexPatternError(pattern)) continue;
    try {
      out = out.replace(new RegExp(pattern, "gi"), (...args: unknown[]) => {
        // Support $1..$9 group references in the replacement text.
        return replacement.replace(/\$(\d)/g, (_m, g: string) => {
          const v = args[Number(g)];
          return typeof v === "string" ? v : "";
        });
      });
    } catch { /* skip bad rule */ }
    if (out.length > 10000) out = out.slice(0, 10000);
  }
  return text.length > 5000 ? out + text.slice(5000) : out;
}

/** Simple word-order pattern, e.g. "{{2}} {{1}}" swaps the first two words
 *  of each sentence; unreferenced words follow in original order. */
export function applyOrdering(text: string, ordering: string): string {
  const refs = [...ordering.matchAll(/\{\{(\d+)\}\}/g)].map((m) => Number(m[1]));
  if (refs.length < 2 || new Set(refs).size < 2) return text;
  return text.split(/(?<=[.!?])\s+/).map((sentence) => {
    const punct = /[.!?]+$/.exec(sentence)?.[0] ?? "";
    const core = punct ? sentence.slice(0, -punct.length) : sentence;
    const words = core.split(/\s+/).filter(Boolean);
    if (words.length < 2) return sentence;
    const used = new Set<number>();
    const head: string[] = [];
    for (const r of refs) {
      if (r >= 1 && r <= words.length && !used.has(r)) { head.push(words[r - 1]!); used.add(r); }
    }
    if (head.length < 2) return sentence;
    const rest = words.filter((_w, idx) => !used.has(idx + 1));
    return [...head, ...rest].join(" ") + punct;
  }).join(" ");
}

/* ---------- Share-link encoding (hash, no backend) ---------- */
function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromBase64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
function compact(def: TranslatorDef) {
  return { n: def.name, s: def.subtitle, a: def.lang1, b: def.lang2, d: def.description,
    p: def.isPrivate ? 1 : 0, r: def.reverse ? 1 : 0,
    w: def.words, ph: def.phrases, px: def.prefixes, sx: def.suffixes, ix: def.infix,
    rx: def.regex ?? [], ap: normalizeAppearance(def.appearance), ord: def.ordering ?? "",
    cat: normalizeTranslatorCategory(def.category), ab: def.about ?? "",
    ss: Array.isArray(def.sampleSentences) ? def.sampleSentences.slice(0, 30) : [] };
}
function expand(o: Record<string, unknown>): TranslatorDef {
  const pairs = (v: unknown): RulePair[] => Array.isArray(v)
    ? v.filter((x): x is RulePair => Array.isArray(x) && typeof x[0] === "string" && typeof x[1] === "string")
    : [];
  const str = (v: unknown, fb = "") => (typeof v === "string" ? v : fb);
  return { name: str(o.n, "Untitled Translator"), subtitle: str(o.s), lang1: str(o.a, "English"),
    lang2: str(o.b, "My Language"), description: str(o.d), isPrivate: o.p === 1, reverse: o.r !== 0,
    words: pairs(o.w), phrases: pairs(o.ph), prefixes: pairs(o.px), suffixes: pairs(o.sx), infix: pairs(o.ix),
    regex: pairs(o.rx), appearance: normalizeAppearance(o.ap), ordering: str(o.ord),
    category: normalizeTranslatorCategory(o.cat), about: str(o.ab),
    sampleSentences: Array.isArray(o.ss)
      ? o.ss.filter((x): x is string => typeof x === "string").slice(0, 30).map((x) => x.slice(0, 200))
      : [] };
}

export async function encodeTranslator(def: TranslatorDef): Promise<string> {
  const json = JSON.stringify(compact(def));
  const bytes = new TextEncoder().encode(json);
  try {
    if (typeof CompressionStream !== "undefined") {
      const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new CompressionStream("gzip"));
      const buf = new Uint8Array(await new Response(stream).arrayBuffer());
      if (buf.length < bytes.length) return "g." + toBase64Url(buf);
    }
  } catch { /* fall through to plain */ }
  return "p." + toBase64Url(bytes);
}

export async function decodeTranslator(encoded: string): Promise<TranslatorDef | null> {
  try {
    const clean = encoded.replace(/^#/, "").trim();
    if (!clean) return null;
    const [kind, payload] = clean.includes(".") ? [clean.slice(0, clean.indexOf(".")), clean.slice(clean.indexOf(".") + 1)] : ["p", clean];
    const bytes = fromBase64Url(payload);
    let json: string;
    if (kind === "g") {
      const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream("gzip"));
      json = await new Response(stream).text();
    } else {
      json = new TextDecoder().decode(bytes);
    }
    const parsed = JSON.parse(json) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return null;
    return expand(parsed);
  } catch {
    return null;
  }
}

/* ---------- Presets / samples ---------- */
export const PRESETS: TranslatorDef[] = [
  { name: "UwU Speak", subtitle: "Cute uwu translator", lang1: "English", lang2: "UwU",
    description: "Turns normal text into cute uwu speak.", isPrivate: false, reverse: true,
    words: [["hello", "hewwo"], ["love", "wuv"], ["you", "yuw"], ["friend", "fwiend"], ["cute", "kawaii"], ["sorry", "sowwy"], ["thank", "fank"], ["thanks", "fanks"]],
    phrases: [["thank you", "fank yuw"], ["i love you", "i wuv yuw"]],
    prefixes: [], suffixes: [["ing", "in'"]], infix: [["r", "w"], ["l", "w"]], regex: [],
    category: "cute", about: "Turns normal text into cute uwu speak.", sampleSentences: ["Hello friend, thank you!", "I love you so much."] },
  { name: "Leet Speak", subtitle: "1337 translator", lang1: "English", lang2: "1337",
    description: "Classic leetspeak letter swaps.", isPrivate: false, reverse: true,
    words: [["leet", "1337"], ["elite", "31337"], ["hacker", "h4x0r"], ["cool", "kewl"]],
    phrases: [], prefixes: [], suffixes: [["s", "z"]],
    infix: [["e", "3"], ["a", "4"], ["o", "0"], ["i", "1"], ["s", "5"], ["t", "7"]], regex: [],
    category: "gaming", about: "Classic leetspeak letter swaps.", sampleSentences: ["Hello hacker, you are cool."] },
  { name: "Shakespeare Mini", subtitle: "Old English flavour", lang1: "English", lang2: "Shakespearean",
    description: "A mini Shakespearean word swapper.", isPrivate: false, reverse: true,
    words: [["you", "thou"], ["your", "thy"], ["are", "art"], ["hello", "hail"], ["yes", "aye"], ["no", "nay"], ["friend", "good fellow"], ["why", "wherefore"], ["before", "ere"], ["often", "oft"]],
    phrases: [["thank you", "I thank thee"], ["good morning", "good morrow"]],
    prefixes: [], suffixes: [["est", "est"]], infix: [], regex: [],
    category: "classic", about: "A mini Shakespearean word swapper.", sampleSentences: ["Hello friend, good morning."] },
  { name: "Pirate Speak", subtitle: "Talk like a pirate", lang1: "English", lang2: "Pirate",
    description: "Arrr! Pirate word swaps.", isPrivate: false, reverse: true,
    words: [["hello", "ahoy"], ["friend", "matey"], ["friends", "mateys"], ["you", "ye"], ["your", "yer"], ["yes", "aye"], ["money", "doubloons"], ["treasure", "booty"]],
    phrases: [["good morning", "ahoy there"]],
    prefixes: [], suffixes: [["ing", "in'"]], infix: [], regex: [],
    category: "fun", about: "Arrr! Pirate word swaps.", sampleSentences: ["Hello friend, good morning."] },
];

export const STORAGE_KEY = "lingojam-my-translators";
export function loadSaved(): TranslatorDef[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}
export function storeSaved(list: TranslatorDef[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch { /* ignore */ }
}
