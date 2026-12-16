import {
  RULE_KINDS, normalizeAppearance, normalizeTranslatorCategory, regexPatternError,
  type RulePair, type TranslatorAppearance, type TranslatorDef,
} from "./engine";

/** Pure validation / slug / token helpers for published translators (unit-testable). */

export const MAX_PAYLOAD_BYTES = 200 * 1024;
export const MAX_RULE_LINES = 2000;

export const RESERVED_SLUGS = new Set([
  "api", "t", "admin", "login", "signup", "account", "settings", "blog",
  "create-translator", "translator", "translators", "about", "accessibility",
  "contact", "cookie-policy", "disclaimer", "privacy-policy", "terms",
  "fancy-text-generator", "cursive-font-generator", "bold-font-generator",
  "italic-font-generator", "gothic-font-generator", "bubble-text-generator",
  "small-text-generator", "small-caps-generator", "monospace-font-generator",
  "custom-style-builder", "instagram-fonts", "discord-fonts", "tiktok-fonts",
  "whatsapp-fonts", "facebook-fonts", "x-fonts", "free-fire-stylish-name",
  "pubg-stylish-name", "roblox-username-generator", "gaming-name-generator",
  "clan-name-generator", "morse-code-translator", "pig-latin-translator",
  "binary-text-converter", "text-repeater", "upside-down-text",
  "fancy-symbols", "zalgo-text-generator", "vaporwave-text-generator",
  "mirror-text-generator", "decorated-text-generator", "sitemap.xml",
  "robots.txt", "favicon.ico", "new", "edit", "embed", "help",
]);

export function slugify(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
  return slug || "translator";
}

export function stripHtml(text: string): string {
  return text.replace(/<[^>]*>/g, "").replace(/\s+\n/g, "\n").trim();
}


/** Remove URLs / bare domains / emails from user text (anti-spam). */
const LINK_RE =
  /\b(?:https?:\/\/|www\.)[^\s<>"')\]]+|\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b|\b(?:[a-z0-9-]+\.)+(?:com|net|org|io|co|xyz|online|site|app|dev|me|info|biz|tv|gg|link|click|top|shop|store|blog|live|fun|club|pro|ai|us|uk|pk|in|ru|cn|tk|ml|ga|cf|gq|work|today|world|life|zone|website|space|host|press|wiki|news|money|bet|casino|porn|sex|adult)(?:\/[^\s<>"')\]]*)?/gi;
export function stripLinks(text: string): string {
  return text
    .replace(LINK_RE, " ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([.,!?;:])/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Basic clear-profanity filter (word-boundary, common suffixes allowed). */
export const BAD_WORDS = [
  "fuck", "shit", "bitch", "bastard", "asshole", "dickhead", "pussy",
  "cunt", "whore", "slut", "nigger", "nigga", "faggot", "motherfucker",
  "bullshit", "dumbass", "jackass", "wanker", "twat", "prick",
];
const BAD_WORD_RE = new RegExp(
  `\\b(?:${BAD_WORDS.join("|")})(?:s|es|ed|ing|er|ers|y)?\\b`, "i",
);
export function containsProfanity(text: string): boolean {
  if (BAD_WORD_RE.test(text)) return true;
  // Also catch punctuated evasions like "f.u.c.k" (per-token, so normal
  // phrases like "this hit" never false-positive across word boundaries).
  return text.toLowerCase().split(/\s+/).some((tok) => {
    const squashed = tok.replace(/[^a-z]/g, "");
    return BAD_WORDS.some((w) => squashed === w || squashed === `${w}s`);
  });
}
export const hasBadWords = containsProfanity;

/* ---------- Bot / prefetch detection (view counting) ---------- */
const BOT_UA_RE =
  /bot|crawl|spider|slurp|headless|preview|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot|discordbot|bingpreview|googlebot|yandex|baiduspider|duckduckbot|applebot|semrush|ahrefs|mj12|dotbot|petalbot|bytespider|gptbot|claudebot|ccbot|python-requests|curl\/|wget|scrapy|phantom|puppeteer|playwright|lighthouse|pagespeed/i;
export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent || !userAgent.trim()) return true; // no UA = not a real browser view
  return BOT_UA_RE.test(userAgent);
}
type HeaderLike =
  | { get(name: string): string | null }
  | Record<string, string | undefined | null>;
function headerValue(headers: HeaderLike | undefined, name: string): string {
  if (!headers) return "";
  if (typeof (headers as { get?: unknown }).get === "function")
    return (headers as { get(n: string): string | null }).get(name) ?? "";
  const rec = headers as Record<string, string | undefined | null>;
  return rec[name] ?? rec[name.toLowerCase()] ?? "";
}
export function isPrefetchRequest(headers: HeaderLike | undefined): boolean {
  const purpose = `${headerValue(headers, "sec-purpose")} ${headerValue(headers, "purpose")}`.toLowerCase();
  if (/prefetch|prerender/.test(purpose)) return true;
  if (headerValue(headers, "x-middleware-prefetch")) return true;
  if (/prefetch|prerender/i.test(headerValue(headers, "x-purpose"))) return true;
  return false;
}

export interface ValidatedTranslator {
  name: string; subtitle: string; lang1: string; lang2: string;
  description: string; isPrivate: boolean; reverse: boolean;
  rules: Record<string, RulePair[]>;
  appearance: TranslatorAppearance;
  ordering: string;
  category: string;
  about: string;
  sampleSentences: string[];
  def: TranslatorDef;
}

type Result = { ok: true; value: ValidatedTranslator } | { ok: false; error: string };

const str = (v: unknown) => (typeof v === "string" ? v : "");

export function validateTranslatorInput(body: unknown): Result {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request body." };
  const b = body as Record<string, unknown>;
  // Honeypot: real users never fill this hidden field.
  if (str(b.website).trim()) return { ok: false, error: "Spam check failed." };

  const name = stripLinks(stripHtml(str(b.name))).slice(0, 200);
  if (!name) return { ok: false, error: "Translator name is required." };
  if (name.length > 80) return { ok: false, error: "Translator name must be 80 characters or less." };
  const subtitle = stripLinks(stripHtml(str(b.subtitle)));
  if (subtitle.length > 120) return { ok: false, error: "Subtitle must be 120 characters or less." };
  const lang1 = stripHtml(str(b.lang1)) || "English";
  const lang2 = stripHtml(str(b.lang2)) || "Translated";
  if (lang1.length > 40 || lang2.length > 40)
    return { ok: false, error: "Language names must be 40 characters or less." };
  const description = stripLinks(stripHtml(str(b.description)));
  if (description.length > 1000)
    return { ok: false, error: "Description must be 1000 characters or less." };
  if (containsProfanity(name) || containsProfanity(subtitle) || containsProfanity(description))
    return { ok: false, error: "Please remove profanity from the name, subtitle, or description." };
  const category = normalizeTranslatorCategory(b.category);
  const about = stripLinks(stripHtml(str(b.about)));
  if (about.length > 6000)
    return { ok: false, error: "About text must be 6000 characters or less." };
  const sampleSentences = (Array.isArray(b.sampleSentences) ? b.sampleSentences : [])
    .filter((x): x is string => typeof x === "string")
    .map((x) => stripLinks(stripHtml(x)).slice(0, 200))
    .filter(Boolean)
    .slice(0, 30);

  const rules: Record<string, RulePair[]> = {};
  let total = 0;
  for (const kind of RULE_KINDS) {
    const raw = b[kind];
    const pairs: RulePair[] = [];
    if (raw !== undefined) {
      if (!Array.isArray(raw)) return { ok: false, error: `${kind} must be a list of word pairs.` };
      for (const item of raw) {
        if (!Array.isArray(item) || typeof item[0] !== "string" || typeof item[1] !== "string")
          return { ok: false, error: `${kind} entries must be [from, to] text pairs.` };
        const from = item[0].trim(), to = item[1].trim();
        if (!from && !to) continue;
        if (!from || !to) return { ok: false, error: `Every ${kind} row needs both sides filled.` };
        if (from.length > 200 || to.length > 200)
          return { ok: false, error: `${kind} entries must be 200 characters or less each.` };
        if (kind === "regex") {
          const err = regexPatternError(from);
          if (err) return { ok: false, error: `Regex pattern "${from.slice(0, 40)}": ${err}` };
        }
        pairs.push([from, to]);
      }
    }
    total += pairs.length;
    rules[kind] = pairs;
  }
  if (total === 0) return { ok: false, error: "Add at least one word or phrase rule before publishing." };
  if (total > MAX_RULE_LINES)
    return { ok: false, error: `Too many rules: ${total} lines (max ${MAX_RULE_LINES}).` };

  const appearance = normalizeAppearance(b.appearance);
  const ordering = stripHtml(str(b.ordering));
  if (ordering.length > 100)
    return { ok: false, error: "Ordering pattern must be 100 characters or less." };
  if (ordering && !/^(\s|\{\{\d+\}\}|[.,!?;:'"\-])+$/.test(ordering))
    return { ok: false, error: "Ordering may only contain {{1}} {{2}} style word tags and punctuation." };

  const def: TranslatorDef = {
    name, subtitle, lang1, lang2, description,
    isPrivate: b.isPrivate === true,
    reverse: b.reverse !== false,
    words: rules.words ?? [], phrases: rules.phrases ?? [],
    prefixes: rules.prefixes ?? [], suffixes: rules.suffixes ?? [], infix: rules.infix ?? [],
    regex: rules.regex ?? [], appearance, ordering, category, about, sampleSentences,
  };
  return { ok: true, value: { name, subtitle, lang1, lang2, description, isPrivate: def.isPrivate, reverse: def.reverse, rules, appearance, ordering, category, about, sampleSentences, def } };
}

export function generateEditToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let bin = "";
  bytes.forEach((x) => { bin += String.fromCharCode(x); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(digest)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export interface ValidatedSuggestion { fromWord: string; toWord: string; note: string }
export function validateSuggestionInput(
  body: unknown,
): { ok: true; value: ValidatedSuggestion } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request body." };
  const b = body as Record<string, unknown>;
  if (str(b.website).trim()) return { ok: false, error: "Spam check failed." };
  const fromWord = stripHtml(str(b.fromWord));
  const toWord = stripHtml(str(b.toWord));
  const note = stripHtml(str(b.note));
  if (!fromWord || !toWord) return { ok: false, error: "Both words are required." };
  if (fromWord.length > 80 || toWord.length > 80)
    return { ok: false, error: "Suggested words must be 80 characters or less." };
  if (note.length > 200) return { ok: false, error: "Note must be 200 characters or less." };
  return { ok: true, value: { fromWord, toWord, note } };
}

/* ---------- Abuse reports ---------- */
export const REPORT_REASONS = ["spam", "offensive", "broken", "copyright", "other"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];
export interface ValidatedReport { reason: ReportReason; note: string }
export function validateReportInput(
  body: unknown,
): { ok: true; value: ValidatedReport } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request body." };
  const b = body as Record<string, unknown>;
  if (str(b.website).trim()) return { ok: false, error: "Spam check failed." };
  const raw = str(b.reason).trim().toLowerCase();
  const reason: ReportReason = (REPORT_REASONS as readonly string[]).includes(raw)
    ? (raw as ReportReason)
    : "other";
  const note = stripLinks(stripHtml(str(b.note)));
  if (note.length > 500) return { ok: false, error: "Note must be 500 characters or less." };
  return { ok: true, value: { reason, note } };
}
