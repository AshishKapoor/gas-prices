import { buildApp } from './app';
import { runMigrations } from './database/migrate';
import { config } from './config';
import { startDailyScrape } from './cron/daily-scrape';
import { startSupplementalIngest } from './cron/supplemental-ingest';
import { getDb } from './database/client';
import { scrapeAllCities } from './services/scraper.service';
import { upsertPrices } from './services/fuel.service';
import { seedNewsIfEmpty } from './services/news.service';
import { seedEconomyIfEmpty } from './services/economy.service';
import { seedEthanolIfEmpty } from './services/ethanol.service';

async function seedIfEmpty(): Promise<void> {
  const db = getDb();
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM fuel_prices').get() as { count: number };
  if (count > 0) return;

  console.log('[seed] database is empty — running initial scrape');
  try {
    const prices = await scrapeAllCities();
    upsertPrices(prices);
    console.log(`[seed] inserted ${prices.length} price records`);
  } catch (err) {
    console.error('[seed] initial scrape failed:', err);
  }
}

async function seedSupplementalIfEmpty(): Promise<void> {
  try {
    await Promise.all([seedNewsIfEmpty(), seedEconomyIfEmpty(), seedEthanolIfEmpty()]);
    console.log('[seed] supplemental datasets checked');
  } catch (err) {
    console.error('[seed] supplemental seed failed:', err);
  }
}

async function start() {
  runMigrations();
  startDailyScrape();
  startSupplementalIngest();

  // Don't block server startup — scrape runs in background
  seedIfEmpty().catch(err => console.error('[seed] unexpected error:', err));
  seedSupplementalIfEmpty().catch(err => console.error('[seed] supplemental unexpected error:', err));

  const app = await buildApp({ logger: true });

  try {
    await app.listen({ port: config.port, host: config.host });
    console.log(`Server running at http://${config.host}:${config.port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
