#!/usr/bin/env node
/**
 * Seed official translators into the preview D1 database (idempotent).
 * Usage:
 *   node scripts/seed-official-translators.mjs           # apply migration (if needed) + seed via `cf d1 query`
 *   node scripts/seed-official-translators.mjs --sql     # only write migrations/seed_official.sql
 * Data: lib/translator/official.json (10 translators, 30+ word rules each).
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const DB_ID = "61f4aa46-8069-4b35-8522-fc38a9fbfc7b"; // lingojam-translators
const officials = JSON.parse(readFileSync(join(root, "lib/translator/official.json"), "utf8"));

const slugify = (name) =>
  name.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "translator";
const q = (v) => `'${String(v).replace(/'/g, "''")}'`;

const now = new Date().toISOString();
const statements = officials.map((t) => {
  const rules = JSON.stringify({
    words: t.words, phrases: t.phrases, prefixes: t.prefixes ?? [],
    suffixes: t.suffixes ?? [], infix: t.infix ?? [], regex: t.regex ?? [],
    reverse: true, appearance: t.appearance, ordering: "",
  });
  return `INSERT INTO translators (slug,name,subtitle,lang1,lang2,description,rules_json,is_private,is_official,edit_token_hash,views,created_at,updated_at)
VALUES (${q(slugify(t.name))},${q(t.name)},${q(t.subtitle)},${q(t.lang1)},${q(t.lang2)},${q(t.description)},${q(rules)},0,1,'official-locked',0,${q(now)},${q(now)})
ON CONFLICT(slug) DO UPDATE SET name=excluded.name,subtitle=excluded.subtitle,lang1=excluded.lang1,lang2=excluded.lang2,description=excluded.description,rules_json=excluded.rules_json,is_private=0,is_official=1,updated_at=excluded.updated_at;`;
});
const sql = statements.join("\n") + "\n";
writeFileSync(join(root, "migrations/seed_official.sql"), sql);
console.log(`Wrote migrations/seed_official.sql (${officials.length} official translators)`);
if (process.argv.includes("--sql")) process.exit(0);

const cf = (args) => execFileSync("npx", ["cf", ...args], { cwd: root, encoding: "utf8" });

// Apply migration 0002 only if is_official column is missing.
const cols = cf(["d1", "query", DB_ID, "--sql", "PRAGMA table_info(translators);"]);
if (!cols.includes("is_official")) {
  console.log("Applying migration 0002…");
  const migration = readFileSync(join(root, "migrations/0002_suggestions_official.sql"), "utf8")
    .replace(/^--.*$/gm, "");
  console.log(cf(["d1", "query", DB_ID, "--sql", migration]).slice(0, 500));
} else {
  console.log("Migration 0002 already applied (is_official present).");
  // Ensure suggestions table exists even if column was added another way.
  cf(["d1", "query", DB_ID, "--sql",
    "CREATE TABLE IF NOT EXISTS suggestions (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL, from_word TEXT NOT NULL, to_word TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL); CREATE INDEX IF NOT EXISTS idx_suggestions_slug ON suggestions(slug, id DESC);"]);
}
console.log("Seeding official translators…");
console.log(cf(["d1", "query", DB_ID, "--sql", sql]).slice(0, 500));
console.log(cf(["d1", "query", DB_ID, "--sql",
  "SELECT slug, is_official FROM translators ORDER BY slug;"]));
