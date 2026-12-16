-- Suggestions + official flag for published translators.
-- Note: ALTER TABLE ADD COLUMN is not idempotent in SQLite; run once.
-- (Seed script checks pragma before applying on the preview DB.)
ALTER TABLE translators ADD COLUMN is_official INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS suggestions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  from_word TEXT NOT NULL,
  to_word TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_suggestions_slug ON suggestions(slug, id DESC);
CREATE INDEX IF NOT EXISTS idx_translators_official ON translators(is_private, is_official DESC, updated_at DESC);
