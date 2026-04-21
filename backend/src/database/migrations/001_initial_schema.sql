CREATE TABLE IF NOT EXISTS venues (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  description   TEXT,
  address       TEXT,
  latitude      REAL    NOT NULL,
  longitude     REAL    NOT NULL,
  rating        REAL    NOT NULL DEFAULT 0.0,
  rating_count  INTEGER NOT NULL DEFAULT 0,
  opening_hours TEXT    NOT NULL DEFAULT '6AM-10PM',
  specialty     TEXT,
  phone         TEXT,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS venue_photos (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  venue_id   INTEGER NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  url        TEXT    NOT NULL,
  is_cover   INTEGER NOT NULL DEFAULT 0,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS rides (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  venue_id         INTEGER REFERENCES venues(id),
  title            TEXT    NOT NULL,
  distance_km      REAL    NOT NULL,
  elevation_gain_m INTEGER NOT NULL DEFAULT 0,
  estimated_mins   INTEGER NOT NULL,
  polyline         TEXT,
  start_lat        REAL,
  start_lng        REAL,
  weather_celsius  REAL,
  status           TEXT    NOT NULL DEFAULT 'planned',
  created_at       TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reviews (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  venue_id   INTEGER NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  rating     INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  reviewer   TEXT    NOT NULL DEFAULT 'Anonymous',
  body       TEXT,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS checkins (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  venue_id   INTEGER NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  ride_id    INTEGER REFERENCES rides(id),
  note       TEXT,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_venues_location ON venues(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_reviews_venue   ON reviews(venue_id);
CREATE INDEX IF NOT EXISTS idx_checkins_venue  ON checkins(venue_id);
