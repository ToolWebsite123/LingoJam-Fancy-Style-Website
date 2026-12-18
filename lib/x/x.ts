import { PLATFORM_LIMITS, platformLimit } from "@/lib/platform-limits";
import { getStyleById } from "@/lib/unicode/registry";

/**
 * X (Twitter) helpers (deep audit 15 Dec 2026): nobody combined a
 * correct weighted counter, live post + profile/bio mockups, a
 * username validator, a thread splitter, and in-tool warnings that
 * styling breaks hashtags/@mentions/URLs.
 *
 * Weighted length follows X's published twitter-text v3 config:
 * scale 100, default weight 200, weight-100 ranges below, URLs
 * transformed to 23, emoji sequences count 2. A URL only gets the
 * 23 treatment while it stays plain ASCII — styled (mathematical
 * Unicode) letters no longer match the URL pattern, so a styled URL
 * counts letter by letter at weight 2 and stops being a link.
 */
export const X_POST_LIMIT = platformLimit("xPost");
export const X_NAME_LIMIT = platformLimit("xDisplayName");
export const X_BIO_LIMIT = platformLimit("xBio");
export const X_USERNAME_MIN = PLATFORM_LIMITS.xUsername.min;
export const X_USERNAME_MAX = platformLimit("xUsername");
export const X_URL_WEIGHT = 23;

const WEIGHT_ONE_RANGES: readonly (readonly [number, number])[] = [
  [0, 4351],
  [8192, 8205],
  [8208, 8223],
  [8242, 8247],
];

function codePointWeight(cp: number): number {
  return WEIGHT_ONE_RANGES.some(([lo, hi]) => cp >= lo && cp <= hi) ? 1 : 2;
}

/** Plain-ASCII URLs only — styled URLs deliberately do not match. */
const URL_PATTERN =
  /(?:https?:\/\/|www\.)[^\s]+|\b[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.(?:com|net|org|io|co|dev|app|online|site|me|tv|gg|xyz|info|biz|edu|gov)(?:\/[^\s]*)?/gi;

const TRAILING_PUNCT = /[.,;:!?'"”’)\]}>]+$/;

interface UrlSpan { start: number; end: number }

function findUrlSpans(text: string): UrlSpan[] {
  const spans: UrlSpan[] = [];
  for (const match of text.matchAll(URL_PATTERN)) {
    let end = match.index + match[0].length;
    // Sentence punctuation after a URL is not part of the link.
    const trimmed = match[0].replace(TRAILING_PUNCT, "");
    end = match.index + trimmed.length;
    if (end > match.index) spans.push({ start: match.index, end });
  }
  return spans;
}

const EMOJI_RE = /\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\u20E3/u;

function graphemeWeight(grapheme: string): number {
  // One emoji sequence (incl. ZWJ / skin tone / flag / keycap) = 2.
  if (EMOJI_RE.test(grapheme)) return 2;
  let total = 0;
  for (const ch of grapheme) total += codePointWeight(ch.codePointAt(0)!);
  return total;
}

const segmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

function weightedPlain(segment: string): number {
  let total = 0;
  if (segmenter) {
    for (const { segment: grapheme } of segmenter.segment(segment)) {
      total += graphemeWeight(grapheme);
    }
  } else {
    for (const ch of segment) total += graphemeWeight(ch);
  }
  return total;
}

/** X weighted length: Latin=1, math/CJK/emoji=2, plain URL=23. */
export function xWeightedLength(text: string): number {
  const normalized = text.normalize("NFC");
  const spans = findUrlSpans(normalized);
  let total = 0;
  let cursor = 0;
  for (const span of spans) {
    total += weightedPlain(normalized.slice(cursor, span.start));
    total += X_URL_WEIGHT;
    cursor = span.end;
  }
  total += weightedPlain(normalized.slice(cursor));
  return total;
}

export interface BreakWarning {
  kind: "hashtag" | "mention" | "url";
  token: string;
  message: string;
}

/** Styling these breaks them on X — warn before the user copies. */
export function xBreakWarnings(input: string): BreakWarning[] {
  const warnings: BreakWarning[] = [];
  for (const m of input.matchAll(/#[\p{L}\p{N}_]+/gu)) {
    warnings.push({
      kind: "hashtag",
      token: m[0],
      message: `Styling ${m[0]} breaks the clickable hashtag — keep hashtags plain.`,
    });
  }
  for (const m of input.matchAll(/@[A-Za-z0-9_]{1,15}/g)) {
    warnings.push({
      kind: "mention",
      token: m[0],
      message: `Styling ${m[0]} breaks the mention link — keep @mentions plain.`,
    });
  }
  for (const span of findUrlSpans(input)) {
    const token = input.slice(span.start, span.end);
    warnings.push({
      kind: "url",
      token,
      message: `Styling ${token} breaks the link and it stops counting as 23 — keep URLs plain.`,
    });
  }
  return warnings;
}

export interface UsernameCheck {
  valid: boolean;
  sanitized: string;
  messages: string[];
}

/** X usernames: reported 5–15 chars (X wording: "more than 4"), letters/numbers/underscore only. */
export function checkXUsername(raw: string): UsernameCheck {
  const value = raw.trim().replace(/^@+/, "");
  const messages: string[] = [];
  if (value.length < X_USERNAME_MIN) messages.push(`Usernames need at least ${X_USERNAME_MIN} characters (reported minimum).`);
  if (value.length > X_USERNAME_MAX) messages.push(`Usernames can be at most ${X_USERNAME_MAX} characters.`);
  if (/[^A-Za-z0-9_]/.test(value)) {
    messages.push("Only letters, numbers and underscores — fancy Unicode, spaces, dots and dashes are rejected.");
  }
  const sanitized = value
    .normalize("NFKD")
    .replace(/[^\w\s.-]/g, "")
    .trim()
    .replace(/[\s.-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, X_USERNAME_MAX);
  return { valid: messages.length === 0 && value.length > 0, sanitized, messages };
}

/**
 * Split long text into numbered thread posts, each within the
 * weighted limit including its " (i/n)" suffix. Words (and URLs)
 * are never broken unless a single word alone exceeds the limit.
 */
export function splitThread(text: string, limit = X_POST_LIMIT): string[] {
  const clean = text.trim().replace(/\s+/g, " ");
  if (!clean) return [];
  if (xWeightedLength(clean) <= limit) return [clean];

  // Reserve room for the numbering suffix; iterate because the
  // digit count of n changes the suffix width.
  let assumedTotal = 2;
  for (let attempt = 0; attempt < 4; attempt++) {
    const suffixWidth = ` (${assumedTotal}/${assumedTotal})`.length;
    const budget = limit - suffixWidth;
    const chunks: string[] = [];
    let current = "";
    const push = () => {
      if (current) chunks.push(current);
      current = "";
    };
    for (const word of clean.split(" ")) {
      if (xWeightedLength(word) > budget) {
        push();
        // Hard-split an over-long word by grapheme.
        let piece = "";
        for (const ch of word) {
          if (xWeightedLength(piece + ch) > budget && piece) {
            chunks.push(piece);
            piece = ch;
          } else {
            piece += ch;
          }
        }
        current = piece;
        continue;
      }
      const candidate = current ? `${current} ${word}` : word;
      if (xWeightedLength(candidate) <= budget) {
        current = candidate;
      } else {
        push();
        current = word;
      }
    }
    push();
    if (chunks.length === assumedTotal || String(chunks.length).length === String(assumedTotal).length) {
      return chunks.map((chunk, i) => `${chunk} (${i + 1}/${chunks.length})`);
    }
    assumedTotal = chunks.length;
  }
  return [clean];
}

export interface XPreset {
  id: string;
  label: string;
  group: "Thread hooks" | "Post hooks" | "Bio lines" | "Name frames";
  output: string;
}

function styled(id: string, text: string): string {
  return getStyleById(id)?.transform(text) ?? text;
}

/** Thread/post presets generated from the user's own text. */
export function xPresets(input: string): XPreset[] {
  const t = input.trim() || "Building in Public";
  return [
    { id: "thread-bold", label: "Thread · Bold hook", group: "Thread hooks", output: `${styled("bold-sans", t)} 🧵👇` },
    { id: "thread-numbered", label: "Thread · Numbered", group: "Thread hooks", output: `1/ ${styled("bold", t)}` },
    { id: "thread-lessons", label: "Thread · Lessons", group: "Thread hooks", output: `${t} — a thread 🧵` },
    { id: "post-announce", label: "Post · Announcement", group: "Post hooks", output: `🚨 ${styled("bold-sans", t)}` },
    { id: "post-question", label: "Post · Question", group: "Post hooks", output: `${t} — agree or disagree? 👇` },
    { id: "post-quote", label: "Post · Quote", group: "Post hooks", output: `“${styled("italic", t)}”` },
    { id: "bio-clean", label: "Bio · Clean", group: "Bio lines", output: styled("bold-sans", t) },
    { id: "bio-minimal", label: "Bio · Minimal", group: "Bio lines", output: `· ${styled("small-caps", t)} ·` },
    { id: "bio-mono", label: "Bio · Mono", group: "Bio lines", output: styled("monospace", t) },
    { id: "name-crown", label: "Name · Crown", group: "Name frames", output: `👑 ${styled("bold-sans", t)}` },
    { id: "name-brackets", label: "Name · Brackets", group: "Name frames", output: `『 ${styled("bold", t)} 』` },
    { id: "name-sparkle", label: "Name · Sparkles", group: "Name frames", output: `✨ ${styled("script", t)} ✨` },
  ];
}
