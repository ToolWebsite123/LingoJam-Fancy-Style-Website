import {
  isTranslatorCategory, normalizeAppearance, normalizeTranslatorCategory,
  type TranslatorDef,
} from "./engine";
import {
  RESERVED_SLUGS, hashToken, isBotUserAgent, isPrefetchRequest, slugify,
  type ValidatedTranslator,
} from "./server";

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
  category: string;
}
export interface TranslatorReport {
  id: number; slug: string; reason: string; note: string; createdAt: string;
}
/** Category fallback for official translators seeded before categories existed. */
export const OFFICIAL_CATEGORY_BY_SLUG: Record<string, string> = {
  "uwu-speak": "cute",
  "leet-speak": "gaming",
  "pirate-speak": "fun",
  "shakespeare-speak": "classic",
  "emoji-speak": "fun",
  "gen-z-slang": "slang",
  "old-english-speak": "classic",
  "robot-speak": "fun",
  "cat-speak": "animals",
  "baby-speak": "cute",
};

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

function parseRules(rulesJson: string): Record<string, unknown> {
  try {
    const r = JSON.parse(rulesJson) as unknown;
    return r && typeof r === "object" ? (r as Record<string, unknown>) : {};
  } catch { return {}; }
}
/** Stored category wins; official seeds without one use the slug mapping. */
export function categoryOfRow(row: { slug: string; rules_json: string; is_official?: number }): string {
  // Official seeds were stored with a default category; the slug mapping is authoritative for them.
  if (row.is_official === 1 && OFFICIAL_CATEGORY_BY_SLUG[row.slug]) return OFFICIAL_CATEGORY_BY_SLUG[row.slug]!;
  const stored = parseRules(row.rules_json).category;
  if (isTranslatorCategory(stored)) return stored;
  return OFFICIAL_CATEGORY_BY_SLUG[row.slug] ?? "fun";
}
function sampleSentencesOf(rules: Record<string, unknown>): string[] {
  return Array.isArray(rules.sampleSentences)
    ? rules.sampleSentences
        .filter((x): x is string => typeof x === "string")
        .slice(0, 30).map((x) => x.slice(0, 200))
    : [];
}
function rowToSummary(r: Row): TranslatorSummary {
  return {
    slug: r.slug, name: r.name, subtitle: r.subtitle, lang1: r.lang1, lang2: r.lang2,
    description: r.description, views: r.views, updatedAt: r.updated_at,
    ruleCount: ruleCountOf(r.rules_json), isOfficial: r.is_official === 1,
    category: categoryOfRow(r),
  };
}

function rowToPublished(row: Row): PublishedTranslator {
  const rules = parseRules(row.rules_json);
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
      category: categoryOfRow(row),
      about: typeof rules.about === "string" ? rules.about.slice(0, 6000) : "",
      sampleSentences: sampleSentencesOf(rules),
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
  __reports?: TranslatorReport[]; __reportSeq?: number;
  __viewEvents?: Map<string, number>; __auxTablesReady?: boolean;
};
const memReports = () => (g.__reports ??= []);
const memViewEvents = () => (g.__viewEvents ??= new Map());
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
  JSON.stringify({
    ...v.rules, reverse: v.reverse, appearance: v.appearance, ordering: v.ordering,
    category: normalizeTranslatorCategory(v.category), about: v.about ?? "",
    sampleSentences: (v.sampleSentences ?? []).slice(0, 30),
  });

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
    await db.prepare("DELETE FROM reports WHERE slug = ?").bind(slug).run().catch(() => {});
    await db.prepare("DELETE FROM view_events WHERE slug = ?").bind(slug).run().catch(() => {});
    await db.prepare("DELETE FROM translators WHERE slug = ?").bind(slug).run();
  } else {
    memRows().delete(slug); memSuggestions().delete(slug);
    g.__reports = memReports().filter((r) => r.slug !== slug);
  }
}

export type TranslatorListSort = "recent" | "popular" | "newest";
export type TranslatorListFilter = "all" | "official" | "community";
export interface ListPublicOpts {
  sort?: TranslatorListSort; offset?: number; filter?: TranslatorListFilter;
}

export async function listPublicTranslators(
  search = "", limit = 50,
  opts: ListPublicOpts = {},
): Promise<TranslatorSummary[]> {
  return (await listPublicTranslatorsPage(search, limit, opts)).items;
}

export async function listPublicTranslatorsPage(
  search = "", limit = 50,
  opts: ListPublicOpts = {},
): Promise<{ items: TranslatorSummary[]; total: number }> {
  const db = await getD1();
  const q = search.trim().toLowerCase();
  const capped = Math.min(Math.max(limit, 1), 100);
  const offset = Math.max(opts.offset ?? 0, 0);
  const order = opts.sort === "popular"
    ? "views DESC, updated_at DESC"
    : opts.sort === "newest"
      ? "created_at DESC, updated_at DESC"
      : "is_official DESC, updated_at DESC";
  const filterClause = opts.filter === "official"
    ? " AND COALESCE(is_official, 0) = 1"
    : opts.filter === "community"
      ? " AND COALESCE(is_official, 0) = 0"
      : "";
  let rows: Row[]; let total = 0;
  if (db) {
    const like = `%${q.replace(/[%_]/g, "")}%`;
    const where = (q
      ? `is_private = 0 AND (lower(name) LIKE ? OR lower(subtitle) LIKE ? OR lower(lang1) LIKE ? OR lower(lang2) LIKE ? OR lower(description) LIKE ?)`
      : "is_private = 0") + filterClause;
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
      .filter((r) => opts.filter === "official" ? r.is_official === 1
        : opts.filter === "community" ? r.is_official !== 1 : true)
      .filter((r) => !q || [r.name, r.subtitle, r.lang1, r.lang2, r.description].join(" ").toLowerCase().includes(q))
      .sort((a, b) => opts.sort === "popular"
        ? b.views - a.views || b.updated_at.localeCompare(a.updated_at)
        : opts.sort === "newest"
          ? b.created_at.localeCompare(a.created_at) || b.updated_at.localeCompare(a.updated_at)
          : (b.is_official ?? 0) - (a.is_official ?? 0) || b.updated_at.localeCompare(a.updated_at));
    total = all.length;
    rows = all.slice(offset, offset + capped);
  }
  return { total, items: rows.map(rowToSummary) };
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

/* ---------- Related translators ---------- */
/** Same-category public translators first, filled with other public ones.
 *  Excludes the translator itself and private translators. */
export async function relatedTranslators(
  slug: string, category: string, limit = 6,
): Promise<TranslatorSummary[]> {
  const capped = Math.min(Math.max(limit, 1), 24);
  const db = await getD1();
  let rows: Row[];
  if (db) {
    const res = await db.prepare(
      `SELECT * FROM translators WHERE is_private = 0 AND slug != ?
       ORDER BY COALESCE(is_official, 0) DESC, views DESC, updated_at DESC LIMIT 500`,
    ).bind(slug).all<Row>();
    rows = res.results;
  } else {
    rows = [...memRows().values()]
      .filter((r) => r.is_private === 0 && r.slug !== slug)
      .sort((a, b) => (b.is_official ?? 0) - (a.is_official ?? 0)
        || b.views - a.views || b.updated_at.localeCompare(a.updated_at));
  }
  let wanted = category ? normalizeTranslatorCategory(category) : "";
  if (!wanted) {
    const self = await getTranslator(slug).catch(() => null);
    wanted = self ? normalizeTranslatorCategory(self.def.category) : "fun";
  }
  const same = rows.filter((r) => categoryOfRow(r) === wanted);
  const rest = rows.filter((r) => categoryOfRow(r) !== wanted);
  return [...same, ...rest].slice(0, capped).map(rowToSummary);
}

/* ---------- Reports + deduped views (migration 0003) ---------- */
/** Create reports/view_events lazily: the migration may not be applied
 *  on the preview DB yet. Idempotent DDL, same as 0003_reports_views.sql. */
async function ensureAuxTables(db: D1): Promise<void> {
  if (g.__auxTablesReady) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS reports (
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       slug TEXT NOT NULL,
       reason TEXT NOT NULL DEFAULT 'other',
       note TEXT NOT NULL DEFAULT '',
       created_at TEXT NOT NULL
     )`,
  ).run();
  await db.prepare(
    "CREATE INDEX IF NOT EXISTS idx_reports_slug ON reports(slug, id DESC)",
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS view_events (
       visitor_hash TEXT NOT NULL,
       slug TEXT NOT NULL,
       last_seen INTEGER NOT NULL,
       PRIMARY KEY (visitor_hash, slug)
     )`,
  ).run();
  await db.prepare(
    "CREATE INDEX IF NOT EXISTS idx_view_events_slug ON view_events(slug, last_seen DESC)",
  ).run();
  g.__auxTablesReady = true;
}

export async function createReport(
  slug: string, reason: string, note: string,
): Promise<TranslatorReport> {
  const now = new Date().toISOString();
  const db = await getD1();
  if (db) {
    try {
      await ensureAuxTables(db);
      await db.prepare(
        "INSERT INTO reports (slug, reason, note, created_at) VALUES (?,?,?,?)",
      ).bind(slug, reason, note, now).run();
      const row = await db.prepare(
        "SELECT * FROM reports WHERE slug = ? ORDER BY id DESC LIMIT 1",
      ).bind(slug).first<{ id: number; slug: string; reason: string; note: string; created_at: string }>();
      if (row)
        return { id: row.id, slug: row.slug, reason: row.reason, note: row.note, createdAt: row.created_at };
    } catch { /* fall through to memory fallback */ }
  }
  const report: TranslatorReport = {
    id: (g.__reportSeq = (g.__reportSeq ?? 0) + 1),
    slug, reason, note, createdAt: now,
  };
  memReports().unshift(report);
  return report;
}

export interface RecordViewOpts {
  headers?: { get(name: string): string | null } | Record<string, string | undefined | null>;
  isBot?: boolean;
  isPrefetch?: boolean;
  visitorId?: string;
}
export interface RecordViewResult { counted: boolean; views: number }

const VIEW_DEDUPE_MS = 24 * 60 * 60 * 1000;

/**
 * Count a view at most once per visitor (slug+IP+UA hash) per 24h.
 * Bots and prefetch/prerender requests never count.
 */
export async function recordView(
  slug: string, ip: string, userAgent: string | null | undefined,
  opts: RecordViewOpts = {},
): Promise<RecordViewResult> {
  const current = await getTranslator(slug).catch(() => null);
  if (!current || current.def.isPrivate)
    return { counted: false, views: current?.views ?? 0 };
  if (opts.isBot ?? isBotUserAgent(userAgent))
    return { counted: false, views: current.views };
  if (opts.isPrefetch ?? isPrefetchRequest(opts.headers))
    return { counted: false, views: current.views };

  const now = Date.now();
  const visitorKey = opts.visitorId && /^[A-Za-z0-9-]{8,64}$/.test(opts.visitorId)
    ? `visitor:${opts.visitorId}`
    : `${ip || "unknown"}:${userAgent ?? ""}`;
  const visitorHash = await hashToken(`${slug}:${visitorKey}`);
  const db = await getD1();
  if (db) {
    try {
      await ensureAuxTables(db);
      // Atomic dedupe: insert, or update only if the last view is older than
      // 24h. RETURNING yields no row when deduped (avoids D1 read-lag races).
      const claimed = await db.prepare(
        `INSERT INTO view_events (visitor_hash, slug, last_seen) VALUES (?,?,?)
         ON CONFLICT(visitor_hash, slug) DO UPDATE SET last_seen = excluded.last_seen
         WHERE view_events.last_seen <= ?
         RETURNING last_seen`,
      ).bind(visitorHash, slug, now, now - VIEW_DEDUPE_MS).first<{ last_seen: number }>();
      if (!claimed) return { counted: false, views: current.views };
      await db.prepare("UPDATE translators SET views = views + 1 WHERE slug = ?")
        .bind(slug).run();
      const after = await db.prepare("SELECT views FROM translators WHERE slug = ?")
        .bind(slug).first<{ views: number }>();
      return { counted: true, views: after?.views ?? current.views + 1 };
    } catch { /* fall through to memory fallback */ }
  }
  const key = `${visitorHash}:${slug}`;
  const last = memViewEvents().get(key);
  if (last !== undefined && now - last < VIEW_DEDUPE_MS) {
    const row = memRows().get(slug);
    return { counted: false, views: row?.views ?? current.views };
  }
  memViewEvents().set(key, now);
  const row = memRows().get(slug);
  if (row) row.views += 1;
  return { counted: true, views: row?.views ?? current.views + 1 };
}
