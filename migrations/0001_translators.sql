CREATE TABLE IF NOT EXISTS translators (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  lang1 TEXT NOT NULL DEFAULT 'English',
  lang2 TEXT NOT NULL DEFAULT 'Translated',
  description TEXT NOT NULL DEFAULT '',
  rules_json TEXT NOT NULL,
  is_private INTEGER NOT NULL DEFAULT 0,
  edit_token_hash TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_translators_public_recent ON translators(is_private, updated_at DESC);
CREATE TABLE IF NOT EXISTS rate_limits (
  ip_hash TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ip_hash, window_start)
);
