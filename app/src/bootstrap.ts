import { getDb } from './database/client';
import { scrapeAllCities } from './services/scraper.service';
import { upsertPrices } from './services/fuel.service';
import { seedNewsIfEmpty } from './services/news.service';
import { seedEconomyIfEmpty } from './services/economy.service';
import { seedEthanolIfEmpty } from './services/ethanol.service';

export async function seedFuelIfEmpty(): Promise<void> {
  const db = getDb();
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM fuel_prices').get() as { count: number };
  if (count > 0) return;

  console.log('[seed] fuel_prices empty - running initial scrape');
  try {
    const prices = await scrapeAllCities();
    if (prices.length > 0) {
      upsertPrices(prices);
    }
    console.log(`[seed] upserted ${prices.length} fuel rows`);
  } catch (err) {
    console.error('[seed] fuel bootstrap failed:', err);
  }
}

export async function seedSupplementalIfEmpty(): Promise<void> {
  try {
    await Promise.all([seedNewsIfEmpty(), seedEconomyIfEmpty(), seedEthanolIfEmpty()]);
    console.log('[seed] supplemental datasets checked');
  } catch (err) {
    console.error('[seed] supplemental bootstrap failed:', err);
  }
}

export async function seedAllIfEmpty(): Promise<void> {
  await seedFuelIfEmpty();
  await seedSupplementalIfEmpty();
}
