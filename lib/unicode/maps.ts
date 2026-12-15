import { splitGraphemes } from "@/lib/unicode/limits";

export type CharMap = Readonly<Record<string, string>>;

const UPPER_A = 65;
const LOWER_A = 97;
const DIGIT_0 = 48;

interface ContiguousRangeSpec {
  upperStart?: number;
  lowerStart?: number;
  digitStart?: number;
  /** Unicode Letterlike Symbols holes and explicit overrides */
  overrides?: Readonly<Record<string, string>>;
}

/**
 * Builds an exact A-Z, a-z, 0-9 lookup map using real Unicode code points
 * while patching official Unicode Letterlike Symbols exceptions.
 */
function buildRangeMap(spec: ContiguousRangeSpec): CharMap {
  const map: Record<string, string> = {};

  if (spec.upperStart !== undefined) {
    for (let i = 0; i < 26; i += 1) {
      const key = String.fromCharCode(UPPER_A + i);
      map[key] = String.fromCodePoint(spec.upperStart + i);
    }
  }

  if (spec.lowerStart !== undefined) {
    for (let i = 0; i < 26; i += 1) {
      const key = String.fromCharCode(LOWER_A + i);
      map[key] = String.fromCodePoint(spec.lowerStart + i);
    }
  }

  if (spec.digitStart !== undefined) {
    for (let i = 0; i < 10; i += 1) {
      const key = String.fromCharCode(DIGIT_0 + i);
      map[key] = String.fromCodePoint(spec.digitStart + i);
    }
  }

  if (spec.overrides) {
    for (const [key, value] of Object.entries(spec.overrides)) {
      map[key] = value;
    }
  }

  return map;
}

/**
 * Builds a case-folded uppercase enclosed alphabet map (e.g. Negative Circle, Squared)
 * where Unicode only defines uppercase glyphs.
 */
function buildCaseFoldedMap(
  upperStart: number,
  digitOverrides?: Readonly<Record<string, string>>,
): CharMap {
  const map: Record<string, string> = {};

  for (let i = 0; i < 26; i += 1) {
    const glyph = String.fromCodePoint(upperStart + i);
    map[String.fromCharCode(UPPER_A + i)] = glyph;
    map[String.fromCharCode(LOWER_A + i)] = glyph;
  }

  if (digitOverrides) {
    for (const [key, value] of Object.entries(digitOverrides)) {
      map[key] = value;
    }
  }

  return map;
}

/**
 * Applies a character map cleanly at grapheme boundaries.
 * Multi-code-point emoji, surrogate pairs, punctuation, whitespace, numbers
 * without mappings, and non-Latin scripts (e.g. Urdu, Arabic) pass through untouched.
 */
export function applyCharMap(input: string, map: CharMap): string {
  if (!input) {
    return "";
  }

  const graphemes = splitGraphemes(input);
  let output = "";

  for (const cluster of graphemes) {
    const mapped = map[cluster];
    output += mapped !== undefined ? mapped : cluster;
  }

  return output;
}

// --- Mathematical Alphanumeric Symbols (with verified Unicode exceptions) ---

export const BOLD_SERIF_MAP: CharMap = buildRangeMap({
  upperStart: 0x1d400,
  lowerStart: 0x1d41a,
  digitStart: 0x1d7ce,
});

export const BOLD_SANS_MAP: CharMap = buildRangeMap({
  upperStart: 0x1d5d4,
  lowerStart: 0x1d5ee,
  digitStart: 0x1d7ec,
});

export const ITALIC_SERIF_MAP: CharMap = buildRangeMap({
  upperStart: 0x1d434,
  lowerStart: 0x1d44e,
  overrides: {
    // U+1D455 is unassigned; Unicode assigns PLANCK CONSTANT U+210E for italic 'h'
    h: "\u210E",
  },
});

export const SANS_ITALIC_MAP: CharMap = buildRangeMap({
  upperStart: 0x1d608,
  lowerStart: 0x1d622,
});

export const BOLD_ITALIC_SERIF_MAP: CharMap = buildRangeMap({
  upperStart: 0x1d468,
  lowerStart: 0x1d482,
});

export const BOLD_ITALIC_SANS_MAP: CharMap = buildRangeMap({
  upperStart: 0x1d63c,
  lowerStart: 0x1d656,
});

export const SCRIPT_MAP: CharMap = buildRangeMap({
  upperStart: 0x1d49c,
  lowerStart: 0x1d4b6,
  overrides: {
    // Official Unicode Letterlike Symbols holes in Mathematical Script
    B: "\u212C",
    E: "\u2130",
    F: "\u2131",
    H: "\u210B",
    I: "\u2110",
    L: "\u2112",
    M: "\u2133",
    R: "\u211B",
    e: "\u212F",
    g: "\u210A",
    o: "\u2134",
  },
});

export const BOLD_SCRIPT_MAP: CharMap = buildRangeMap({
  upperStart: 0x1d4d0,
  lowerStart: 0x1d4ea,
});

export const FRAKTUR_MAP: CharMap = buildRangeMap({
  upperStart: 0x1d504,
  lowerStart: 0x1d51e,
  overrides: {
    // Official Unicode Letterlike Symbols holes in Mathematical Fraktur
    C: "\u212D",
    H: "\u210C",
    I: "\u2111",
    R: "\u211C",
    Z: "\u2128",
  },
});

export const BOLD_FRAKTUR_MAP: CharMap = buildRangeMap({
  upperStart: 0x1d56c,
  lowerStart: 0x1d586,
});

export const DOUBLE_STRUCK_MAP: CharMap = buildRangeMap({
  upperStart: 0x1d538,
  lowerStart: 0x1d552,
  digitStart: 0x1d7d8,
  overrides: {
    // Official Unicode Letterlike Symbols holes in Double-Struck
    C: "\u2102",
    H: "\u210D",
    N: "\u2115",
    P: "\u2119",
    Q: "\u211A",
    R: "\u211D",
    Z: "\u2124",
  },
});

export const SANS_SERIF_MAP: CharMap = buildRangeMap({
  upperStart: 0x1d5a0,
  lowerStart: 0x1d5ba,
  digitStart: 0x1d7e2,
});

export const MONOSPACE_MAP: CharMap = buildRangeMap({
  upperStart: 0x1d670,
  lowerStart: 0x1d68a,
  digitStart: 0x1d7f6,
});

// --- Enclosed / Bubble / Squared Alphanumerics ---

export const BUBBLE_MAP: CharMap = buildRangeMap({
  upperStart: 0x24b6,
  lowerStart: 0x24d0,
  overrides: {
    "0": "\u24EA",
    "1": "\u2460",
    "2": "\u2461",
    "3": "\u2462",
    "4": "\u2463",
    "5": "\u2464",
    "6": "\u2465",
    "7": "\u2466",
    "8": "\u2467",
    "9": "\u2468",
  },
});

export const NEGATIVE_CIRCLE_MAP: CharMap = buildCaseFoldedMap(0x1f150, {
  "0": "\u24FF",
  "1": "\u2776",
  "2": "\u2777",
  "3": "\u2778",
  "4": "\u2779",
  "5": "\u277A",
  "6": "\u277B",
  "7": "\u277C",
  "8": "\u277D",
  "9": "\u277E",
});

export const PARENTHESIZED_MAP: CharMap = buildRangeMap({
  upperStart: 0x1f110,
  lowerStart: 0x249c,
  overrides: {
    // Unicode has parenthesized 1-9 (U+2474..U+247C); '0' has no parenthesized glyph and is preserved
    "1": "\u2474",
    "2": "\u2475",
    "3": "\u2476",
    "4": "\u2477",
    "5": "\u2478",
    "6": "\u2479",
    "7": "\u247A",
    "8": "\u247B",
    "9": "\u247C",
  },
});

export const SQUARED_MAP: CharMap = buildCaseFoldedMap(0x1f130);

export const NEGATIVE_SQUARED_MAP: CharMap = buildCaseFoldedMap(0x1f170);

/**
 * Circled letters with double-circled digits (⓵–⓽ U+24F5–U+24FD).
 * Unicode has no double-circled zero, so 0 keeps the circled form ⓪.
 */
export const DOUBLE_CIRCLED_MAP: CharMap = buildRangeMap({
  upperStart: 0x24b6,
  lowerStart: 0x24d0,
  overrides: {
    "0": "\u24EA",
    "1": "\u24F5",
    "2": "\u24F6",
    "3": "\u24F7",
    "4": "\u24F8",
    "5": "\u24F9",
    "6": "\u24FA",
    "7": "\u24FB",
    "8": "\u24FC",
    "9": "\u24FD",
  },
});

// --- Small Text Maps ---

export const SMALL_CAPS_MAP: CharMap = {
  a: "ᴀ",
  b: "ʙ",
  c: "ᴄ",
  d: "ᴅ",
  e: "ᴇ",
  f: "ꜰ",
  g: "ɢ",
  h: "ʜ",
  i: "ɪ",
  j: "ᴊ",
  k: "ᴋ",
  l: "ʟ",
  m: "ᴍ",
  n: "ɴ",
  o: "ᴏ",
  p: "ᴘ",
  q: "ǫ",
  r: "ʀ",
  s: "ꜱ",
  t: "ᴛ",
  u: "ᴜ",
  v: "ᴠ",
  w: "ᴡ",
  x: "x",
  y: "ʏ",
  z: "ᴢ",
};

/**
 * Uniform Small Text map: converts BOTH uppercase A-Z and lowercase a-z
 * into consistent miniature small-capital Unicode glyphs.
 */
export const SMALL_TEXT_MAP: CharMap = (() => {
  const map: Record<string, string> = {};
  for (const [lower, glyph] of Object.entries(SMALL_CAPS_MAP)) {
    map[lower] = glyph;
    map[lower.toUpperCase()] = glyph;
  }
  return map;
})();

/**
 * Unicode Regional Indicator Symbols (U+1F1E6..U+1F1FF, 🇦..🇿).
 * Paired with safe spacing in `toRegionalIndicator` so adjacent letters
 * never collapse into unintended country flag ligatures.
 */
export const REGIONAL_INDICATOR_MAP: CharMap = buildCaseFoldedMap(0x1f1e6);

/**
 * Genuine BMP Latin Extended stroked / barred character alphabet.
 */
export const STROKED_LATIN_MAP: CharMap = {
  A: "Ⱥ",
  B: "Ƀ",
  C: "Ȼ",
  D: "Đ",
  E: "Ɇ",
  F: "Ƒ",
  G: "Ǥ",
  H: "Ħ",
  I: "Ɨ",
  J: "Ɉ",
  K: "Ҟ",
  L: "Ł",
  M: "Ɱ",
  N: "Ɲ",
  O: "Ø",
  P: "Ᵽ",
  Q: "Ɋ",
  R: "Ɍ",
  S: "Ş",
  T: "Ŧ",
  U: "Ʉ",
  V: "Ѵ",
  W: "₩",
  X: "Ӿ",
  Y: "Ɏ",
  Z: "Ƶ",
  a: "ⱥ",
  b: "ƀ",
  c: "ȼ",
  d: "đ",
  e: "ɇ",
  f: "ƒ",
  g: "ǥ",
  h: "ħ",
  i: "ɨ",
  j: "ɉ",
  k: "ƙ",
  l: "ł",
  m: "ɱ",
  n: "ɲ",
  o: "ø",
  p: "ƥ",
  q: "ɋ",
  r: "ɍ",
  s: "ş",
  t: "ŧ",
  u: "ʉ",
  v: "ʋ",
  w: "ŵ",
  x: "ẋ",
  y: "ɏ",
  z: "ƶ",
};

/**
 * Genuine Unicode Currency & Stylized Symbol alphabet (case-folded).
 */
export const CURRENCY_STYLE_MAP: CharMap = (() => {
  const base: Record<string, string> = {
    A: "₳",
    B: "฿",
    C: "₵",
    D: "Ð",
    E: "€",
    F: "₣",
    G: "₲",
    H: "Ⱨ",
    I: "Ī",
    J: "Ɉ",
    K: "₭",
    L: "£",
    M: "₥",
    N: "₦",
    O: "Ø",
    P: "₱",
    Q: "Ǫ",
    R: "Ɽ",
    S: "₴",
    T: "₮",
    U: "Ʉ",
    V: "Ѵ",
    W: "₩",
    X: "Ӿ",
    Y: "¥",
    Z: "Ⱬ",
  };
  const map: Record<string, string> = {};
  for (const [upper, glyph] of Object.entries(base)) {
    map[upper] = glyph;
    map[upper.toLowerCase()] = glyph;
  }
  return map;
})();

/**
 * Genuine BMP Unicode Runic block (U+16A0..U+16EA) visual medieval alphabet.
 * Every Latin letter A-Z maps to a unique Runic code point.
 */
export const RUNIC_MAP: CharMap = (() => {
  const base: Record<string, string> = {
    A: "ᚨ",
    B: "ᛒ",
    C: "ᚲ",
    D: "ᛞ",
    E: "ᛖ",
    F: "ᚠ",
    G: "ᚷ",
    H: "ᚺ",
    I: "ᛁ",
    J: "ᛃ",
    K: "ᚳ",
    L: "ᛚ",
    M: "ᛗ",
    N: "ᚾ",
    O: "ᛟ",
    P: "ᛈ",
    Q: "ᛩ",
    R: "ᚱ",
    S: "ᛋ",
    T: "ᛏ",
    U: "ᚢ",
    V: "ᚡ",
    W: "ᚹ",
    X: "ᛪ",
    Y: "ᚣ",
    Z: "ᛉ",
  };
  const map: Record<string, string> = {};
  for (const [upper, glyph] of Object.entries(base)) {
    map[upper] = glyph;
    map[upper.toLowerCase()] = glyph;
  }
  return map;
})();

export const SUPERSCRIPT_MAP: CharMap = {
  A: "ᴬ",
  B: "ᴮ",
  C: "ᶜ",
  D: "ᴰ",
  E: "ᴱ",
  F: "ᶠ",
  G: "ᴳ",
  H: "ᴴ",
  I: "ᴵ",
  J: "ᴶ",
  K: "ᴷ",
  L: "ᴸ",
  M: "ᴹ",
  N: "ᴺ",
  O: "ᴼ",
  P: "ᴾ",
  // Unicode has no superscript q — ᑫ (Canadian syllabics) is the
  // consistent tiny lookalike competitors use; never leave plain q.
  Q: "ᑫ",
  R: "ᴿ",
  S: "ˢ",
  T: "ᵀ",
  U: "ᵁ",
  V: "ⱽ",
  W: "ᵂ",
  X: "ˣ",
  Y: "ʸ",
  Z: "ᶻ",
  a: "ᵃ",
  b: "ᵇ",
  c: "ᶜ",
  d: "ᵈ",
  e: "ᵉ",
  f: "ᶠ",
  g: "ᵍ",
  h: "ʰ",
  i: "ⁱ",
  j: "ʲ",
  k: "ᵏ",
  l: "ˡ",
  m: "ᵐ",
  n: "ⁿ",
  o: "ᵒ",
  p: "ᵖ",
  q: "ᑫ",
  r: "ʳ",
  s: "ˢ",
  t: "ᵗ",
  u: "ᵘ",
  v: "ᵛ",
  w: "ʷ",
  x: "ˣ",
  y: "ʸ",
  z: "ᶻ",
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "+": "⁺",
  "-": "⁻",
  "=": "⁼",
  "(": "⁽",
  ")": "⁾",
};

export const SUBSCRIPT_MAP: CharMap = {
  // Only genuine Unicode subscript letters & digits; unsupported letters are preserved
  a: "ₐ",
  e: "ₑ",
  h: "ₕ",
  i: "ᵢ",
  j: "ⱼ",
  k: "ₖ",
  l: "ₗ",
  m: "ₘ",
  n: "ₙ",
  o: "ₒ",
  p: "ₚ",
  r: "ᵣ",
  s: "ₛ",
  t: "ₜ",
  u: "ᵤ",
  v: "ᵥ",
  x: "ₓ",
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "4": "₄",
  "5": "₅",
  "6": "₆",
  "7": "₇",
  "8": "₈",
  "9": "₉",
  "+": "₊",
  "-": "₋",
  "=": "₌",
  "(": "₍",
  ")": "₎",
};

/**
 * "Filled" subscript: genuine subscript glyphs where Unicode defines them,
 * tiny modifier lookalikes for the missing letters (b c d f g q w y z) so a
 * whole word stays small instead of leaking full-size letters. Capitals fold
 * to the same small glyphs. Honest label: this is a mix, not true subscript.
 */
export const SUBSCRIPT_FILLED_MAP: CharMap = (() => {
  const lower: CharMap = {
    a: "ₐ", b: "ᵇ", c: "ᶜ", d: "ᵈ", e: "ₑ", f: "ᶠ", g: "ᵍ", h: "ₕ",
    i: "ᵢ", j: "ⱼ", k: "ₖ", l: "ₗ", m: "ₘ", n: "ₙ", o: "ₒ", p: "ₚ",
    q: "ᑫ", r: "ᵣ", s: "ₛ", t: "ₜ", u: "ᵤ", v: "ᵥ", w: "ʷ", x: "ₓ",
    y: "ʸ", z: "ᶻ",
    "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄",
    "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
    "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎",
  };
  const map: Record<string, string> = { ...lower };
  for (const [ch, glyph] of Object.entries(lower)) {
    if (/^[a-z]$/.test(ch)) map[ch.toUpperCase()] = glyph;
  }
  return map;
})();

export const TINY_TEXT_MAP: CharMap = {
  A: "ᴀ",
  B: "ʙ",
  C: "ᴄ",
  D: "ᴅ",
  E: "ᴇ",
  F: "ꜰ",
  G: "ɢ",
  H: "ʜ",
  I: "ɪ",
  J: "ᴊ",
  K: "ᴋ",
  L: "ʟ",
  M: "ᴍ",
  N: "ɴ",
  O: "ᴏ",
  P: "ᴘ",
  Q: "ǫ",
  R: "ʀ",
  S: "ꜱ",
  T: "ᴛ",
  U: "ᴜ",
  V: "ᴠ",
  W: "ᴡ",
  X: "x",
  Y: "ʏ",
  Z: "ᴢ",
  a: "ᵃ",
  b: "ᵇ",
  c: "ᶜ",
  d: "ᵈ",
  e: "ᵉ",
  f: "ᶠ",
  g: "ᵍ",
  h: "ʰ",
  i: "ⁱ",
  j: "ʲ",
  k: "ᵏ",
  l: "ˡ",
  m: "ᵐ",
  n: "ⁿ",
  o: "ᵒ",
  p: "ᵖ",
  q: "ᑫ",
  r: "ʳ",
  s: "ˢ",
  t: "ᵗ",
  u: "ᵘ",
  v: "ᵛ",
  w: "ʷ",
  x: "ˣ",
  y: "ʸ",
  z: "ᶻ",
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};

// --- Special Maps (Upside Down & Horizontal Mirror) ---

export const UPSIDE_DOWN_MAP: CharMap = {
  A: "∀",
  B: "𐐒",
  C: "Ɔ",
  D: "ᗡ",
  E: "Ǝ",
  F: "Ⅎ",
  G: "⅁",
  H: "H",
  I: "I",
  J: "ſ",
  K: "⋊",
  L: "˥",
  M: "W",
  N: "N",
  O: "O",
  P: "Ԁ",
  Q: "Ό",
  R: "ᴚ",
  S: "S",
  T: "⊥",
  U: "∩",
  V: "Λ",
  W: "M",
  X: "X",
  Y: "⅄",
  Z: "Z",
  a: "ɐ",
  b: "q",
  c: "ɔ",
  d: "p",
  e: "ǝ",
  f: "ɟ",
  g: "ᵷ",
  h: "ɥ",
  i: "ᴉ",
  j: "ɾ",
  k: "ʞ",
  l: "ꞁ",
  m: "ɯ",
  n: "u",
  o: "o",
  p: "d",
  q: "b",
  r: "ɹ",
  s: "s",
  t: "ʇ",
  u: "n",
  v: "ʌ",
  w: "ʍ",
  x: "x",
  y: "ʎ",
  z: "z",
  "1": "Ɩ",
  "2": "↊",
  "3": "↋",
  "4": "ㄣ",
  "5": "ϛ",
  "6": "9",
  "7": "ㄥ",
  "8": "8",
  "9": "6",
  "0": "0",
  ".": "˙",
  ",": "'",
  "'": ",",
  '"': "„",
  "`": ",",
  "?": "¿",
  "!": "¡",
  "[": "]",
  "]": "[",
  "(": ")",
  ")": "(",
  "{": "}",
  "}": "{",
  "<": ">",
  ">": "<",
  "&": "⅋",
  "_": "‾",
};

export const MIRROR_MAP: CharMap = {
  A: "A",
  B: "ᙠ",
  C: "Ɔ",
  D: "ᗡ",
  E: "Ǝ",
  F: "ꟻ",
  G: "Ꭾ",
  H: "H",
  I: "I",
  J: "Ⴑ",
  K: "ꓘ",
  L: "⅃",
  M: "M",
  N: "И",
  O: "O",
  P: "ꟼ",
  Q: "Ọ",
  R: "Я",
  S: "Ꙅ",
  T: "T",
  U: "U",
  V: "V",
  W: "W",
  X: "X",
  Y: "Y",
  Z: "Ƹ",
  a: "ɒ",
  b: "d",
  c: "ɔ",
  d: "b",
  e: "ɘ",
  f: "ꟻ",
  g: "ǫ",
  h: "ʜ",
  i: "i",
  j: "ꞁ",
  k: "ʞ",
  l: "l",
  m: "m",
  n: "ᴎ",
  o: "o",
  p: "q",
  q: "p",
  r: "ɿ",
  s: "ꙅ",
  t: "ƚ",
  u: "u",
  v: "v",
  w: "w",
  x: "x",
  y: "ʏ",
  z: "ƹ",
  "(": ")",
  ")": "(",
  "[": "]",
  "]": "[",
  "{": "}",
  "}": "{",
  "<": ">",
  ">": "<",
  "/": "\\",
  "\\": "/",
  "1": "Ɩ",
  "2": "Ƨ",
  "3": "Ɛ",
  "5": "Ƽ",
};

export const FULLWIDTH_MAP: CharMap = (() => {
  const map: Record<string, string> = {
    " ": "\u3000", // Ideographic space
  };
  for (let code = 0x21; code <= 0x7e; code += 1) {
    map[String.fromCharCode(code)] = String.fromCodePoint(code + 0xfee0);
  }
  return map;
})();

/**
 * Cherokee & Syllabics ornate calligraphy lookalike alphabet (BMP, zero surrogates).
 */
export const CHEROKEE_FANCY_MAP: CharMap = {
  A: "Ꭿ",
  B: "Ᏸ",
  C: "Ꮳ",
  D: "Ꭰ",
  E: "Ꭼ",
  F: "Ꮀ",
  G: "Ꮆ",
  H: "Ꮋ",
  I: "Ꭵ",
  J: "Ꮰ",
  K: "Ꮶ",
  L: "Ꮮ",
  M: "Ꮇ",
  N: "Ꮑ",
  O: "Ꮻ",
  P: "Ꮲ",
  Q: "Ꭴ",
  R: "Ꭱ",
  S: "Ꮥ",
  T: "Ꮦ",
  U: "Ꮜ",
  V: "Ꮙ",
  W: "Ꮤ",
  X: "Ӿ",
  Y: "Ꭹ",
  Z: "Ꮓ",
  a: "Ꭿ",
  b: "Ᏸ",
  c: "Ꮳ",
  d: "Ꭰ",
  e: "Ꮛ",
  f: "Ꮀ",
  g: "Ꮆ",
  h: "Ꮒ",
  i: "Ꭵ",
  j: "Ꮰ",
  k: "Ꮶ",
  l: "Ꮮ",
  m: "Ꮇ",
  n: "Ꮑ",
  o: "Ꮻ",
  p: "Ꮲ",
  q: "Ꭴ",
  r: "Ꮢ",
  s: "Ꮥ",
  t: "Ꮦ",
  u: "Ꮜ",
  v: "Ꮙ",
  w: "Ꮤ",
  x: "Ӿ",
  y: "Ꭹ",
  z: "Ꮓ",
};

/**
 * Curvy / Squiggle aesthetic Unicode lookalike alphabet (BMP, zero surrogates).
 */
export const CURVY_SQUIGGLE_MAP: CharMap = {
  A: "ᗩ",
  B: "ᗷ",
  C: "ᑕ",
  D: "ᗪ",
  E: "ᗴ",
  F: "ᖴ",
  G: "ᘜ",
  H: "ᕼ",
  I: "I",
  J: "ᒍ",
  K: "K",
  L: "ᒪ",
  M: "ᗰ",
  N: "ᑎ",
  O: "O",
  P: "ᑭ",
  Q: "ᑫ",
  R: "ᖇ",
  S: "Տ",
  T: "T",
  U: "ᑌ",
  V: "ᐯ",
  W: "ᗯ",
  X: "᙭",
  Y: "Y",
  Z: "ᘔ",
  a: "α",
  b: "в",
  c: "ς",
  d: "∂",
  e: "є",
  f: "ƒ",
  g: "ɢ",
  h: "н",
  i: "ι",
  j: "ʝ",
  k: "к",
  l: "ℓ",
  m: "м",
  n: "η",
  o: "σ",
  p: "ρ",
  q: "զ",
  r: "я",
  s: "ѕ",
  t: "т",
  u: "υ",
  v: "ν",
  w: "ω",
  x: "χ",
  y: "у",
  z: "z",
};

/**
 * Greek-inspired aesthetic Unicode alphabet (BMP, zero surrogates).
 */
export const GREEK_AESTHETIC_MAP: CharMap = {
  A: "Δ",
  B: "Β",
  C: "Ϲ",
  D: "Đ",
  E: "Σ",
  F: "₣",
  G: "Ǥ",
  H: "Η",
  I: "Ι",
  J: "Ј",
  K: "Κ",
  L: "Ł",
  M: "Μ",
  N: "Ν",
  O: "Θ",
  P: "Ρ",
  Q: "Ω",
  R: "Я",
  S: "Ѕ",
  T: "Τ",
  U: "Ʊ",
  V: "Ѵ",
  W: "Ψ",
  X: "Χ",
  Y: "Υ",
  Z: "Ζ",
  a: "α",
  b: "β",
  c: "ϲ",
  d: "δ",
  e: "ε",
  f: "φ",
  g: "γ",
  h: "η",
  i: "ι",
  j: "ϳ",
  k: "κ",
  l: "λ",
  m: "μ",
  n: "ν",
  o: "ο",
  p: "π",
  q: "θ",
  r: "ρ",
  s: "σ",
  t: "τ",
  u: "υ",
  v: "ν",
  w: "ω",
  x: "χ",
  y: "ψ",
  z: "ζ",
};

/**
 * Zen Brush CJK/Katakana-inspired stylized Unicode alphabet (case-folded A–Z).
 */
export const ZEN_BRUSH_MAP: CharMap = (() => {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const glyphs = "卂乃匚ᗪ乇千Ꮆ卄丨ﾌҜㄥ爪几ㄖ卩Ɋ尺丂ㄒㄩᐯ山乂ㄚ乙";
  const glyphList = Array.from(glyphs);
  const map: Record<string, string> = {};
  for (let i = 0; i < letters.length; i += 1) {
    const upper = letters[i]!;
    const glyph = glyphList[i]!;
    map[upper] = glyph;
    map[upper.toLowerCase()] = glyph;
  }
  return map;
})();

