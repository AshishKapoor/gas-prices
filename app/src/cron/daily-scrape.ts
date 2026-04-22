import cron from 'node-cron';
import { scrapeAllCities } from '../services/scraper.service';
import { upsertPrices } from '../services/fuel.service';

// Runs at 08:00 IST (02:30 UTC) every day
export function startDailyScrape(): void {
  cron.schedule('30 2 * * *', async () => {
    console.log('[cron] starting daily fuel price scrape');
    try {
      const prices = await scrapeAllCities();
      upsertPrices(prices);
      console.log(`[cron] upserted ${prices.length} price records`);
    } catch (err) {
      console.error('[cron] daily scrape failed:', err);
    }
  }, { timezone: 'UTC' });

  console.log('[cron] daily scrape scheduled at 08:00 IST');
}
