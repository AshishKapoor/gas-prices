import { getDb } from '../database/client';
import type { FuelPrice, ScrapedPrice, CityLatestPrices, TrendPoint } from '../types/models';

export function upsertPrices(prices: ScrapedPrice[]): void {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO fuel_prices (city, state, fuel_type, price_inr, price_date)
    VALUES (@city, @state, @fuel_type, @price_inr, @price_date)
    ON CONFLICT(city, fuel_type, price_date) DO UPDATE SET
      price_inr = excluded.price_inr,
      scraped_at = datetime('now')
  `);

  const upsertMany = db.transaction((rows: ScrapedPrice[]) => {
    for (const row of rows) stmt.run(row);
  });

  upsertMany(prices);
}

export function getLatestPrices(): CityLatestPrices[] {
  const db = getDb();
  return db.prepare(`
    SELECT
      city,
      state,
      MAX(CASE WHEN fuel_type = 'petrol' THEN price_inr END) AS petrol,
      MAX(CASE WHEN fuel_type = 'diesel' THEN price_inr END) AS diesel,
      MAX(price_date) AS date
    FROM fuel_prices
    WHERE price_date = (
      SELECT MAX(price_date) FROM fuel_prices fp2
      WHERE fp2.city = fuel_prices.city
    )
    GROUP BY city, state
    ORDER BY city
  `).all() as CityLatestPrices[];
}

export function getCityHistory(city: string, days = 30): FuelPrice[] {
  const db = getDb();
  return db.prepare(`
    SELECT * FROM fuel_prices
    WHERE city = ?
      AND date(price_date) >= date(
        (
          SELECT MAX(date(price_date))
          FROM fuel_prices
          WHERE city = ?
        ),
        '-' || ? || ' days'
      )
    ORDER BY price_date DESC, fuel_type
  `).all(city, city, days) as FuelPrice[];
}

export function getNationalTrend(days = 30): TrendPoint[] {
  const db = getDb();
  return db.prepare(`
    SELECT
      price_date AS date,
      ROUND(AVG(CASE WHEN fuel_type = 'petrol' THEN price_inr END), 2) AS avg_petrol,
      ROUND(AVG(CASE WHEN fuel_type = 'diesel' THEN price_inr END), 2) AS avg_diesel
    FROM fuel_prices
    WHERE date(price_date) >= date(
      (
        SELECT MAX(date(price_date))
        FROM fuel_prices
      ),
      '-' || ? || ' days'
    )
    GROUP BY price_date
    ORDER BY price_date ASC
  `).all(days) as TrendPoint[];
}
