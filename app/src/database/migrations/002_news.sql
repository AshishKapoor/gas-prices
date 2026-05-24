CREATE TABLE IF NOT EXISTS news_articles (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  title             TEXT NOT NULL,
  summary           TEXT NOT NULL,
  url               TEXT NOT NULL UNIQUE,
  source            TEXT NOT NULL,
  published_at      TEXT NOT NULL,
  impact_direction  TEXT NOT NULL CHECK(impact_direction IN ('increase', 'decrease', 'neutral')),
  reason_tags       TEXT NOT NULL,
  region_scope      TEXT NOT NULL DEFAULT 'India',
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_news_articles_published_at
  ON news_articles(published_at DESC);

CREATE INDEX IF NOT EXISTS idx_news_articles_impact_direction
  ON news_articles(impact_direction);
