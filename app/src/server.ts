import { buildApp } from './app';
import { runMigrations } from './database/migrate';
import { config } from './config';
import { startDailyScrape } from './cron/daily-scrape';
import { startSupplementalIngest } from './cron/supplemental-ingest';
import { seedAllIfEmpty } from './bootstrap';

async function start() {
  runMigrations();
  startDailyScrape();
  startSupplementalIngest();

  // Don't block server startup — scrape runs in background
  seedAllIfEmpty().catch(err => console.error('[seed] unexpected error:', err));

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
