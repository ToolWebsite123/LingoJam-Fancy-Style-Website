-- Abuse reports + deduped view events for published translators.
-- Idempotent: safe to run repeatedly. The app also creates these tables
-- lazily (CREATE TABLE IF NOT EXISTS) before first use, so the feature
-- works on a preview DB where this migration has not been applied yet.
CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT 'other',
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_reports_slug ON reports(slug, id DESC);
CREATE TABLE IF NOT EXISTS view_events (
  visitor_hash TEXT NOT NULL,
  slug TEXT NOT NULL,
  last_seen INTEGER NOT NULL,
  PRIMARY KEY (visitor_hash, slug)
);
CREATE INDEX IF NOT EXISTS idx_view_events_slug ON view_events(slug, last_seen DESC);
