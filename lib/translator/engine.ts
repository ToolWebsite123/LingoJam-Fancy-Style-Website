export type RulePair = [string, string];
export type RuleKind = "words" | "phrases" | "prefixes" | "suffixes" | "infix";
export const RULE_KINDS: RuleKind[] = ["words", "phrases", "prefixes", "suffixes", "infix"];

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
}

export const emptyTranslator = (): TranslatorDef => ({
  name: "", subtitle: "", lang1: "English", lang2: "My Language",
  description: "", isPrivate: false, reverse: true,
  words: [], phrases: [], prefixes: [], suffixes: [], infix: [],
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
  return out;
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
    w: def.words, ph: def.phrases, px: def.prefixes, sx: def.suffixes, ix: def.infix };
}
function expand(o: Record<string, unknown>): TranslatorDef {
  const pairs = (v: unknown): RulePair[] => Array.isArray(v)
    ? v.filter((x): x is RulePair => Array.isArray(x) && typeof x[0] === "string" && typeof x[1] === "string")
    : [];
  const str = (v: unknown, fb = "") => (typeof v === "string" ? v : fb);
  return { name: str(o.n, "Untitled Translator"), subtitle: str(o.s), lang1: str(o.a, "English"),
    lang2: str(o.b, "My Language"), description: str(o.d), isPrivate: o.p === 1, reverse: o.r !== 0,
    words: pairs(o.w), phrases: pairs(o.ph), prefixes: pairs(o.px), suffixes: pairs(o.sx), infix: pairs(o.ix) };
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
    prefixes: [], suffixes: [["ing", "in'"]], infix: [["r", "w"], ["l", "w"]] },
  { name: "Leet Speak", subtitle: "1337 translator", lang1: "English", lang2: "1337",
    description: "Classic leetspeak letter swaps.", isPrivate: false, reverse: true,
    words: [["leet", "1337"], ["elite", "31337"], ["hacker", "h4x0r"], ["cool", "kewl"]],
    phrases: [], prefixes: [], suffixes: [["s", "z"]],
    infix: [["e", "3"], ["a", "4"], ["o", "0"], ["i", "1"], ["s", "5"], ["t", "7"]] },
  { name: "Shakespeare Mini", subtitle: "Old English flavour", lang1: "English", lang2: "Shakespearean",
    description: "A mini Shakespearean word swapper.", isPrivate: false, reverse: true,
    words: [["you", "thou"], ["your", "thy"], ["are", "art"], ["hello", "hail"], ["yes", "aye"], ["no", "nay"], ["friend", "good fellow"], ["why", "wherefore"], ["before", "ere"], ["often", "oft"]],
    phrases: [["thank you", "I thank thee"], ["good morning", "good morrow"]],
    prefixes: [], suffixes: [["est", "est"]], infix: [] },
  { name: "Pirate Speak", subtitle: "Talk like a pirate", lang1: "English", lang2: "Pirate",
    description: "Arrr! Pirate word swaps.", isPrivate: false, reverse: true,
    words: [["hello", "ahoy"], ["friend", "matey"], ["friends", "mateys"], ["you", "ye"], ["your", "yer"], ["yes", "aye"], ["money", "doubloons"], ["treasure", "booty"]],
    phrases: [["good morning", "ahoy there"]],
    prefixes: [], suffixes: [["ing", "in'"]], infix: [] },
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
