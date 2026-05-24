import cron from 'node-cron';
import { ingestNews } from '../services/news.service';
import { ingestEconomyMetrics } from '../services/economy.service';
import { ingestEthanolMetrics } from '../services/ethanol.service';

// Runs daily at 06:00 IST.
export function startSupplementalIngest(): void {
  cron.schedule(
    '0 6 * * *',
    async () => {
      console.log('[cron] starting supplemental ingest for news/economy/ethanol');
      try {
        const [news, economy, ethanol] = await Promise.all([
          ingestNews(),
          ingestEconomyMetrics(),
          ingestEthanolMetrics(),
        ]);
        console.log(
          `[cron] supplemental ingest complete news(inserted=${news.inserted}, updated=${news.updated}) economy=${economy.records} ethanol=${ethanol.records}`,
        );
      } catch (err) {
        console.error('[cron] supplemental ingest failed:', err);
      }
    },
    { timezone: 'Asia/Kolkata' },
  );

  console.log('[cron] supplemental ingest scheduled at 06:00 IST');
}
