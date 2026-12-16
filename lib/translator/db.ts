import { normalizeAppearance, type TranslatorDef } from "./engine";
import { RESERVED_SLUGS, hashToken, slugify, type ValidatedTranslator } from "./server";

/**
 * Published-translator storage. Production: Cloudflare D1 binding `DB`
 * (database "lingojam-translators", see cloudflare.config.ts + migrations/).
 * Local `next start` / tests have no binding, so an in-memory fallback keeps
 * the API testable; it is per-process and resets on restart.
 */

export interface PublishedTranslator {
  slug: string;
  def: TranslatorDef;
  views: number;
  isOfficial: boolean;
  createdAt: string;
  updatedAt: string;
}
export interface Suggestion {
  id: number; slug: string; fromWord: string; toWord: string; note: string; createdAt: string;
}
export interface TranslatorSummary {
  slug: string; name: string; subtitle: string; lang1: string; lang2: string;
  description: string; views: number; updatedAt: string; ruleCount: number; isOfficial: boolean;
}

interface D1Stmt {
  bind(...values: unknown[]): D1Stmt;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
interface D1 { prepare(sql: string): D1Stmt }

async function getD1(): Promise<D1 | null> {
  try {
    const mod = (await import(/* webpackIgnore: true */ "cloudflare:workers")) as {
      env?: { DB?: D1 };
    };
    return mod.env?.DB ?? null;
  } catch {
    return null;
  }
}

interface Row {
  slug: string; name: string; subtitle: string; lang1: string; lang2: string;
  description: string; rules_json: string; is_private: number;
  edit_token_hash: string; views: number; created_at: string; updated_at: string;
  is_official?: number;
}

function rowToPublished(row: Row): PublishedTranslator {
  const rules = JSON.parse(row.rules_json) as Record<string, unknown>;
  const pairs = (v: unknown) =>
    Array.isArray(v) ? (v as [string, string][]) : [];
  return {
    slug: row.slug,
    views: row.views,
    isOfficial: row.is_official === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    def: {
      name: row.name, subtitle: row.subtitle, lang1: row.lang1, lang2: row.lang2,
      description: row.description, isPrivate: row.is_private === 1,
      reverse: rules.reverse !== false,
      words: pairs(rules.words), phrases: pairs(rules.phrases),
      prefixes: pairs(rules.prefixes), suffixes: pairs(rules.suffixes), infix: pairs(rules.infix),
      regex: pairs(rules.regex),
      appearance: normalizeAppearance(rules.appearance),
      ordering: typeof rules.ordering === "string" ? rules.ordering : "",
    },
  };
}
function ruleCountOf(rulesJson: string): number {
  try {
    const r = JSON.parse(rulesJson) as Record<string, unknown>;
    return ["words", "phrases", "prefixes", "suffixes", "infix", "regex"]
      .reduce((n, k) => n + (Array.isArray(r[k]) ? r[k].length : 0), 0);
  } catch { return 0; }
}

/* In-memory fallback (local dev / e2e only) */
const g = globalThis as unknown as {
  __translatorRows?: Map<string, Row>; __rate?: Map<string, number>;
  __suggestions?: Map<string, Suggestion[]>; __suggestionSeq?: number;
};
const memRows = () => (g.__translatorRows ??= new Map());
const memRate = () => (g.__rate ??= new Map());
const memSuggestions = () => (g.__suggestions ??= new Map());

async function slugTaken(db: D1 | null, slug: string): Promise<boolean> {
  if (RESERVED_SLUGS.has(slug)) return true;
  if (db) {
    const row = await db.prepare("SELECT slug FROM translators WHERE slug = ?").bind(slug).first();
    return !!row;
  }
  return memRows().has(slug);
}

async function uniqueSlug(db: D1 | null, name: string): Promise<string> {
  const base = slugify(name);
  if (!(await slugTaken(db, base))) return base;
  for (let i = 2; i < 100; i++) {
    const candidate = `${base}-${i}`;
    if (!(await slugTaken(db, candidate))) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

const rulesJson = (v: ValidatedTranslator) =>
  JSON.stringify({ ...v.rules, reverse: v.reverse, appearance: v.appearance, ordering: v.ordering });

export async function createTranslator(
  v: ValidatedTranslator, editTokenHash: string,
): Promise<PublishedTranslator> {
  const db = await getD1();
  const slug = await uniqueSlug(db, v.name);
  const now = new Date().toISOString();
  const row: Row = {
    slug, name: v.name, subtitle: v.subtitle, lang1: v.lang1, lang2: v.lang2,
    description: v.description, rules_json: rulesJson(v),
    is_private: v.isPrivate ? 1 : 0, edit_token_hash: editTokenHash,
    views: 0, created_at: now, updated_at: now,
  };
  if (db) {
    await db.prepare(
      `INSERT INTO translators (slug,name,subtitle,lang1,lang2,description,rules_json,is_private,edit_token_hash,views,created_at,updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,0,?,?)`,
    ).bind(row.slug, row.name, row.subtitle, row.lang1, row.lang2, row.description,
      row.rules_json, row.is_private, row.edit_token_hash, now, now).run();
  } else {
    memRows().set(slug, row);
  }
  return rowToPublished(row);
}

export async function getTranslator(slug: string): Promise<PublishedTranslator | null> {
  const db = await getD1();
  if (db) {
    const row = await db.prepare("SELECT * FROM translators WHERE slug = ?").bind(slug).first<Row>();
    return row ? rowToPublished(row) : null;
  }
  const row = memRows().get(slug);
  return row ? rowToPublished(row) : null;
}

export async function getEditTokenHash(slug: string): Promise<string | null> {
  const db = await getD1();
  if (db) {
    const row = await db.prepare("SELECT edit_token_hash FROM translators WHERE slug = ?")
      .bind(slug).first<{ edit_token_hash: string }>();
    return row?.edit_token_hash ?? null;
  }
  return memRows().get(slug)?.edit_token_hash ?? null;
}

export async function updateTranslator(
  slug: string, v: ValidatedTranslator,
): Promise<PublishedTranslator | null> {
  const db = await getD1();
  const now = new Date().toISOString();
  if (db) {
    await db.prepare(
      `UPDATE translators SET name=?,subtitle=?,lang1=?,lang2=?,description=?,rules_json=?,is_private=?,updated_at=? WHERE slug=?`,
    ).bind(v.name, v.subtitle, v.lang1, v.lang2, v.description, rulesJson(v),
      v.isPrivate ? 1 : 0, now, slug).run();
  } else {
    const row = memRows().get(slug);
    if (!row) return null;
    Object.assign(row, {
      name: v.name, subtitle: v.subtitle, lang1: v.lang1, lang2: v.lang2,
      description: v.description, rules_json: rulesJson(v),
      is_private: v.isPrivate ? 1 : 0, updated_at: now,
    });
  }
  return getTranslator(slug);
}

export async function deleteTranslator(slug: string): Promise<void> {
  const db = await getD1();
  if (db) {
    await db.prepare("DELETE FROM suggestions WHERE slug = ?").bind(slug).run().catch(() => {});
    await db.prepare("DELETE FROM translators WHERE slug = ?").bind(slug).run();
  } else { memRows().delete(slug); memSuggestions().delete(slug); }
}

export async function listPublicTranslators(
  search = "", limit = 50,
  opts: { sort?: "recent" | "popular"; offset?: number } = {},
): Promise<TranslatorSummary[]> {
  return (await listPublicTranslatorsPage(search, limit, opts)).items;
}

export async function listPublicTranslatorsPage(
  search = "", limit = 50,
  opts: { sort?: "recent" | "popular"; offset?: number } = {},
): Promise<{ items: TranslatorSummary[]; total: number }> {
  const db = await getD1();
  const q = search.trim().toLowerCase();
  const capped = Math.min(Math.max(limit, 1), 100);
  const offset = Math.max(opts.offset ?? 0, 0);
  const order = opts.sort === "popular"
    ? "views DESC, updated_at DESC"
    : "is_official DESC, updated_at DESC";
  let rows: Row[]; let total = 0;
  if (db) {
    const like = `%${q.replace(/[%_]/g, "")}%`;
    const where = q
      ? `is_private = 0 AND (lower(name) LIKE ? OR lower(subtitle) LIKE ? OR lower(lang1) LIKE ? OR lower(lang2) LIKE ? OR lower(description) LIKE ?)`
      : "is_private = 0";
    const params = q ? [like, like, like, like, like] : [];
    const countRow = await db.prepare(`SELECT COUNT(*) AS n FROM translators WHERE ${where}`)
      .bind(...params).first<{ n: number }>();
    total = countRow?.n ?? 0;
    const res = await db.prepare(
      `SELECT * FROM translators WHERE ${where} ORDER BY ${order} LIMIT ? OFFSET ?`,
    ).bind(...params, capped, offset).all<Row>();
    rows = res.results;
  } else {
    const all = [...memRows().values()]
      .filter((r) => r.is_private === 0)
      .filter((r) => !q || [r.name, r.subtitle, r.lang1, r.lang2, r.description].join(" ").toLowerCase().includes(q))
      .sort((a, b) => opts.sort === "popular"
        ? b.views - a.views || b.updated_at.localeCompare(a.updated_at)
        : (b.is_official ?? 0) - (a.is_official ?? 0) || b.updated_at.localeCompare(a.updated_at));
    total = all.length;
    rows = all.slice(offset, offset + capped);
  }
  return {
    total,
    items: rows.map((r) => ({
      slug: r.slug, name: r.name, subtitle: r.subtitle, lang1: r.lang1, lang2: r.lang2,
      description: r.description, views: r.views, updatedAt: r.updated_at,
      ruleCount: ruleCountOf(r.rules_json), isOfficial: r.is_official === 1,
    })),
  };
}

export async function publicTranslatorSlugs(): Promise<{ slug: string; updatedAt: string }[]> {
  try {
    const list = await listPublicTranslators("", 100);
    return list.map((t) => ({ slug: t.slug, updatedAt: t.updatedAt }));
  } catch {
    return [];
  }
}

export async function incrementViews(slug: string): Promise<void> {
  try {
    const db = await getD1();
    if (db) await db.prepare("UPDATE translators SET views = views + 1 WHERE slug = ?").bind(slug).run();
    else { const r = memRows().get(slug); if (r) r.views += 1; }
  } catch { /* views are best-effort */ }
}

/** Basic per-IP write rate limit: 30 writes per hour per IP (hashed). */
export async function checkRateLimit(
  ip: string, bucket = "write", max = 30,
): Promise<boolean> {
  const windowStart = Math.floor(Date.now() / 3_600_000);
  const ipHash = await hashToken(`${bucket}:${ip || "unknown"}`);
  try {
    const db = await getD1();
    if (db) {
      await db.prepare(
        `INSERT INTO rate_limits (ip_hash, window_start, count) VALUES (?,?,1)
         ON CONFLICT(ip_hash, window_start) DO UPDATE SET count = count + 1`,
      ).bind(ipHash, windowStart).run();
      const row = await db.prepare(
        "SELECT count FROM rate_limits WHERE ip_hash = ? AND window_start = ?",
      ).bind(ipHash, windowStart).first<{ count: number }>();
      return (row?.count ?? 0) <= max;
    }
  } catch { /* fall through to memory counter */ }
  const key = `${ipHash}:${windowStart}`;
  const next = (memRate().get(key) ?? 0) + 1;
  memRate().set(key, next);
  return next <= max;
}

/* ---------- Visitor word suggestions ---------- */
interface SuggestionRow {
  id: number; slug: string; from_word: string; to_word: string; note: string; created_at: string;
}
const rowToSuggestion = (r: SuggestionRow): Suggestion => ({
  id: r.id, slug: r.slug, fromWord: r.from_word, toWord: r.to_word,
  note: r.note, createdAt: r.created_at,
});

export async function createSuggestion(
  slug: string, fromWord: string, toWord: string, note: string,
): Promise<Suggestion> {
  const now = new Date().toISOString();
  const db = await getD1();
  if (db) {
    await db.prepare(
      "INSERT INTO suggestions (slug, from_word, to_word, note, created_at) VALUES (?,?,?,?,?)",
    ).bind(slug, fromWord, toWord, note, now).run();
    const row = await db.prepare(
      "SELECT * FROM suggestions WHERE slug = ? ORDER BY id DESC LIMIT 1",
    ).bind(slug).first<SuggestionRow>();
    if (row) return rowToSuggestion(row);
  }
  const suggestion: Suggestion = {
    id: (g.__suggestionSeq = (g.__suggestionSeq ?? 0) + 1),
    slug, fromWord, toWord, note, createdAt: now,
  };
  const list = memSuggestions().get(slug) ?? [];
  list.unshift(suggestion);
  memSuggestions().set(slug, list.slice(0, 200));
  return suggestion;
}

export async function listSuggestions(slug: string): Promise<Suggestion[]> {
  const db = await getD1();
  if (db) {
    const res = await db.prepare(
      "SELECT * FROM suggestions WHERE slug = ? ORDER BY id DESC LIMIT 200",
    ).bind(slug).all<SuggestionRow>();
    return res.results.map(rowToSuggestion);
  }
  return memSuggestions().get(slug) ?? [];
}

export async function getSuggestion(slug: string, id: number): Promise<Suggestion | null> {
  const list = await listSuggestions(slug);
  return list.find((x: Suggestion) => x.id === id) ?? null;
}

export async function deleteSuggestion(slug: string, id: number): Promise<void> {
  const db = await getD1();
  if (db) {
    await db.prepare("DELETE FROM suggestions WHERE slug = ? AND id = ?").bind(slug, id).run();
  } else {
    memSuggestions().set(slug, (memSuggestions().get(slug) ?? []).filter((x: Suggestion) => x.id !== id));
  }
}
