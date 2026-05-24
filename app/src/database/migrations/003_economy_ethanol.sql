CREATE TABLE IF NOT EXISTS economy_metrics (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  metric_key    TEXT NOT NULL,
  metric_name   TEXT NOT NULL,
  metric_value  REAL NOT NULL,
  metric_unit   TEXT NOT NULL,
  period        TEXT NOT NULL,
  region_code   TEXT NOT NULL DEFAULT 'IN',
  source        TEXT NOT NULL,
  scraped_at    TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(metric_key, period, region_code)
);

CREATE INDEX IF NOT EXISTS idx_economy_metrics_key_period
  ON economy_metrics(metric_key, period DESC);

CREATE TABLE IF NOT EXISTS ethanol_metrics (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  state         TEXT NOT NULL,
  period        TEXT NOT NULL,
  blend_percent REAL NOT NULL,
  volume_ml     REAL NOT NULL,
  source        TEXT NOT NULL,
  scraped_at    TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(state, period)
);

CREATE INDEX IF NOT EXISTS idx_ethanol_metrics_period
  ON ethanol_metrics(period DESC);
