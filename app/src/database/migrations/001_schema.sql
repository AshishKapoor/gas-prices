CREATE TABLE IF NOT EXISTS fuel_prices (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  city        TEXT    NOT NULL,
  state       TEXT    NOT NULL,
  fuel_type   TEXT    NOT NULL CHECK(fuel_type IN ('petrol','diesel')),
  price_inr   REAL    NOT NULL,
  price_date  TEXT    NOT NULL,
  scraped_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE(city, fuel_type, price_date)
);

CREATE INDEX IF NOT EXISTS idx_fuel_prices_date ON fuel_prices(price_date DESC);
CREATE INDEX IF NOT EXISTS idx_fuel_prices_city ON fuel_prices(city, fuel_type);
