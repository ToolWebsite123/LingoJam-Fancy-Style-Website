/** Pig Latin encode/decode with dialects, honest decode ambiguity. */

export type PigDialect = "way" | "yay" | "hay" | "ay";
export const DIALECTS: { id: PigDialect; label: string }[] = [
  { id: "way", label: "-way (appleway)" },
  { id: "yay", label: "-yay (appleyay)" },
  { id: "hay", label: "-hay (applehay)" },
  { id: "ay", label: "-ay (appleay)" },
];

export interface PigOptions {
  dialect?: PigDialect;
  /** Move whole consonant cluster (default) or only first letter. */
  mode?: "cluster" | "first-letter";
  hyphens?: boolean;
}

const VOWEL = /[aeiou]/;

function clusterLength(lower: string): number {
  // Consonant cluster up to first vowel; "qu" travels together; y is a
  // consonant at word start, a vowel later (rhythm -> ythmrhay).
  let i = 0;
  while (i < lower.length) {
    const ch = lower[i]!;
    if (VOWEL.test(ch)) break;
    if (ch === "y" && i > 0) break;
    if (ch === "q" && lower[i + 1] === "u") { i += 2; continue; }
    if (!/[a-z]/.test(ch)) break;
    i += 1;
  }
  return i;
}

function applyCase(original: string, convertedLower: string): string {
  const letters = original.replace(/[^A-Za-z]/g, "");
  if (letters.length > 1 && letters === letters.toUpperCase()) {
    return convertedLower.toUpperCase();
  }
  if (/^[A-Z]/.test(original)) {
    return convertedLower.charAt(0).toUpperCase() + convertedLower.slice(1);
  }
  return convertedLower;
}

export interface WordBreakdown {
  word: string;
  result: string;
  rule: "vowel" | "cluster" | "qu" | "y" | "unchanged";
  moved: string;
}

export function encodeWord(word: string, opts: PigOptions = {}): WordBreakdown {
  const dialect = opts.dialect ?? "way";
  const mode = opts.mode ?? "cluster";
  const lower = word.toLowerCase();
  if (!/[a-z]/.test(lower)) return { word, result: word, rule: "unchanged", moved: "" };
  const joiner = opts.hyphens ? "-" : "";
  let converted: string;
  let rule: WordBreakdown["rule"];
  let moved = "";
  if (VOWEL.test(lower[0]!)) {
    converted = `${lower}${joiner}${dialect}`;
    rule = "vowel";
  } else {
    let split = mode === "first-letter" ? 1 : clusterLength(lower);
    if (split >= lower.length) split = lower.length; // no vowel at all: "brr" -> "brray"
    moved = lower.slice(0, split);
    const rest = lower.slice(split);
    converted = rest ? `${rest}${joiner}${moved}ay` : `${lower}${joiner}ay`;
    rule = moved.includes("q") ? "qu" : moved.includes("y") || rest.startsWith("y") ? "y" : "cluster";
  }
  return { word, result: applyCase(word, converted), rule, moved };
}

export function encodePigLatin(input: string, opts: PigOptions = {}): string {
  return input.replace(/[A-Za-z]+(?:'[A-Za-z]+)?/g, (w) => encodeWord(w, opts).result);
}

export function breakdownPigLatin(input: string, opts: PigOptions = {}): WordBreakdown[] {
  return [...input.matchAll(/[A-Za-z]+(?:'[A-Za-z]+)?/g)].map((m) => encodeWord(m[0], opts));
}

/** Small common-word list used only to rank decode candidates honestly. */
const COMMON = new Set((
  "the of and a to in is you that it he was for on are as with his they i at be this have from or one had by words but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part hello world string theory apple quick brown fox queen square rhythm yellow happy birthday secret language pig latin translate english friend school music party pizza banana monkey elephant giraffe orange eat idea away always under over again every never really little because through before after great think where being those both between own below country plant last school father keep tree never start city earth eye light thought head under story saw left few while along might close something seem next hard open example begin life always those both paper together got group often run dog cat bird fish sun moon star love good morning night thank please welcome sorry yes no maybe today tomorrow yesterday"
).split(/\s+/));

export interface DecodeWord {
  word: string;
  primary: string;
  alternatives: string[];
  ambiguous: boolean;
}

export function decodeWord(word: string): DecodeWord {
  const clean = word.toLowerCase().replace(/-/g, "");
  if (!clean.endsWith("ay") || clean.length <= 2) {
    return { word, primary: word, alternatives: [], ambiguous: false };
  }
  const stem = clean.slice(0, -2);
  const scored: { c: string; score: number }[] = [];
  const add = (c: string, score: number) => {
    if (c.length >= 2 && /[aeiouy]/.test(c) && !scored.some((x) => x.c === c)) {
      scored.push({ c, score: score + (COMMON.has(c) ? 100 : 0) });
    }
  };
  // Vowel-start candidates: appleway -> apple, oxfay -> oxf (ay dialect)
  if (/(?:way|yay|hay)$/.test(clean)) {
    const v = stem.slice(0, -1);
    add(v, /[aeiou]$/.test(v) ? 25 : 0);
  }
  if (VOWEL.test(stem[0]!)) add(stem, 0);
  // qu cluster: eenquay -> queen
  if (stem.endsWith("qu")) add(`qu${stem.slice(0, -2)}`, 30);
  // Cluster splits, longest cluster first (cluster-mode encoding):
  // eorythay -> theory (th) / heoryt (h); oxfay -> fox (f)
  const trailing = stem.match(/[bcdfghjklmnpqrstvwxz]+$/)?.[0] ?? "";
  for (let k = trailing.length; k >= 1; k -= 1) {
    const rest = stem.slice(0, -k);
    if (!rest || !/[aeiouy]/.test(rest[0]!)) continue;
    add(`${stem.slice(-k)}${rest}`, 20 + k);
  }
  const ranked = scored.sort((a, b) => b.score - a.score).map((x) => x.c);
  const primary = ranked[0] ?? word;
  const alternatives = ranked.slice(1, 5);
  return {
    word,
    primary: applyCase(word, primary),
    alternatives: alternatives.map((a) => applyCase(word, a)),
    ambiguous: alternatives.length > 0,
  };
}

export function decodePigLatin(input: string): { output: string; words: DecodeWord[] } {
  const words: DecodeWord[] = [];
  const output = input.replace(/[A-Za-z]+(?:-[A-Za-z]+)?/g, (w) => {
    const d = decodeWord(w);
    words.push(d);
    return d.primary;
  });
  return { output, words };
}

export const EXAMPLES: { label: string; text: string }[] = [
  { label: "Hello world", text: "Hello world, string theory! Apple QUICK brown fox" },
  { label: "Happy birthday", text: "Happy birthday to you, my friend!" },
  { label: "Secret language", text: "Pig Latin is a secret language for kids" },
  { label: "Queen square", text: "The queen sat in the square eating pizza" },
  { label: "Rhythm", text: "Rhythm and yellow bananas make me happy" },
  { label: "Good morning", text: "Good morning everyone, welcome to school" },
];

export const ALPHABET_EXAMPLES: Record<string, string> = {
  A: "apple", B: "banana", C: "cat", D: "dog", E: "elephant", F: "fox",
  G: "giraffe", H: "hello", I: "idea", J: "jump", K: "kite", L: "latin",
  M: "monkey", N: "night", O: "orange", P: "pig", Q: "queen", R: "rhythm",
  S: "string", T: "theory", U: "under", V: "very", W: "world", X: "box",
  Y: "yellow", Z: "zebra",
};

export const PRACTICE_WORDS = [
  "hello", "string", "queen", "apple", "brown", "theory", "yellow",
  "rhythm", "banana", "school", "friend", "secret", "square", "happy",
  "monkey", "pizza", "orange", "giraffe", "elephant", "birthday",
];
