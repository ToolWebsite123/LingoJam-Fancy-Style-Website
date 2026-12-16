import { RULE_KINDS, normalizeAppearance, regexPatternError, type RulePair, type TranslatorAppearance, type TranslatorDef } from "./engine";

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

export interface ValidatedTranslator {
  name: string; subtitle: string; lang1: string; lang2: string;
  description: string; isPrivate: boolean; reverse: boolean;
  rules: Record<string, RulePair[]>;
  appearance: TranslatorAppearance;
  ordering: string;
  def: TranslatorDef;
}

type Result = { ok: true; value: ValidatedTranslator } | { ok: false; error: string };

const str = (v: unknown) => (typeof v === "string" ? v : "");

export function validateTranslatorInput(body: unknown): Result {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request body." };
  const b = body as Record<string, unknown>;
  // Honeypot: real users never fill this hidden field.
  if (str(b.website).trim()) return { ok: false, error: "Spam check failed." };

  const name = stripHtml(str(b.name)).slice(0, 200);
  if (!name) return { ok: false, error: "Translator name is required." };
  if (name.length > 80) return { ok: false, error: "Translator name must be 80 characters or less." };
  const subtitle = stripHtml(str(b.subtitle));
  if (subtitle.length > 120) return { ok: false, error: "Subtitle must be 120 characters or less." };
  const lang1 = stripHtml(str(b.lang1)) || "English";
  const lang2 = stripHtml(str(b.lang2)) || "Translated";
  if (lang1.length > 40 || lang2.length > 40)
    return { ok: false, error: "Language names must be 40 characters or less." };
  const description = stripHtml(str(b.description));
  if (description.length > 1000)
    return { ok: false, error: "Description must be 1000 characters or less." };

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
    regex: rules.regex ?? [], appearance, ordering,
  };
  return { ok: true, value: { name, subtitle, lang1, lang2, description, isPrivate: def.isPrivate, reverse: def.reverse, rules, appearance, ordering, def } };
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
