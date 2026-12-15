import type { TranslatorDef } from "./engine";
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
  createdAt: string;
  updatedAt: string;
}
export interface TranslatorSummary {
  slug: string; name: string; subtitle: string; lang1: string; lang2: string;
  description: string; views: number; updatedAt: string; ruleCount: number;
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
}

function rowToPublished(row: Row): PublishedTranslator {
  const rules = JSON.parse(row.rules_json) as Record<string, unknown>;
  const pairs = (v: unknown) =>
    Array.isArray(v) ? (v as [string, string][]) : [];
  return {
    slug: row.slug,
    views: row.views,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    def: {
      name: row.name, subtitle: row.subtitle, lang1: row.lang1, lang2: row.lang2,
      description: row.description, isPrivate: row.is_private === 1,
      reverse: rules.reverse !== false,
      words: pairs(rules.words), phrases: pairs(rules.phrases),
      prefixes: pairs(rules.prefixes), suffixes: pairs(rules.suffixes), infix: pairs(rules.infix),
    },
  };
}
function ruleCountOf(rulesJson: string): number {
  try {
    const r = JSON.parse(rulesJson) as Record<string, unknown>;
    return ["words", "phrases", "prefixes", "suffixes", "infix"]
      .reduce((n, k) => n + (Array.isArray(r[k]) ? r[k].length : 0), 0);
  } catch { return 0; }
}

/* In-memory fallback (local dev / e2e only) */
const g = globalThis as unknown as { __translatorRows?: Map<string, Row>; __rate?: Map<string, number> };
const memRows = () => (g.__translatorRows ??= new Map());
const memRate = () => (g.__rate ??= new Map());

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
  JSON.stringify({ ...v.rules, reverse: v.reverse });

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
  if (db) await db.prepare("DELETE FROM translators WHERE slug = ?").bind(slug).run();
  else memRows().delete(slug);
}

export async function listPublicTranslators(
  search = "", limit = 50,
): Promise<TranslatorSummary[]> {
  const db = await getD1();
  const q = search.trim().toLowerCase();
  const capped = Math.min(Math.max(limit, 1), 100);
  let rows: Row[];
  if (db) {
    const like = `%${q.replace(/[%_]/g, "")}%`;
    const res = q
      ? await db.prepare(
          `SELECT * FROM translators WHERE is_private = 0 AND
           (lower(name) LIKE ? OR lower(subtitle) LIKE ? OR lower(lang1) LIKE ? OR lower(lang2) LIKE ? OR lower(description) LIKE ?)
           ORDER BY updated_at DESC LIMIT ?`,
        ).bind(like, like, like, like, like, capped).all<Row>()
      : await db.prepare(
          "SELECT * FROM translators WHERE is_private = 0 ORDER BY updated_at DESC LIMIT ?",
        ).bind(capped).all<Row>();
    rows = res.results;
  } else {
    rows = [...memRows().values()]
      .filter((r) => r.is_private === 0)
      .filter((r) => !q || [r.name, r.subtitle, r.lang1, r.lang2, r.description].join(" ").toLowerCase().includes(q))
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
      .slice(0, capped);
  }
  return rows.map((r) => ({
    slug: r.slug, name: r.name, subtitle: r.subtitle, lang1: r.lang1, lang2: r.lang2,
    description: r.description, views: r.views, updatedAt: r.updated_at,
    ruleCount: ruleCountOf(r.rules_json),
  }));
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
export async function checkRateLimit(ip: string): Promise<boolean> {
  const windowStart = Math.floor(Date.now() / 3_600_000);
  const ipHash = await hashToken(ip || "unknown");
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
      return (row?.count ?? 0) <= 30;
    }
  } catch { /* fall through to memory counter */ }
  const key = `${ipHash}:${windowStart}`;
  const next = (memRate().get(key) ?? 0) + 1;
  memRate().set(key, next);
  return next <= 30;
}
