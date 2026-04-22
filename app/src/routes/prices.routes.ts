import type { FastifyInstance } from 'fastify';
import {
  getLatestPrices,
  getCityHistory,
  getNationalTrend,
} from '../services/fuel.service';
import { scrapeAllCities } from '../services/scraper.service';
import { upsertPrices } from '../services/fuel.service';

export default async function pricesRoutes(app: FastifyInstance) {
  app.get('/latest', async () => {
    return getLatestPrices();
  });

  app.get<{ Querystring: { city?: string; days?: string } }>('/history', async (req, reply) => {
    const { city, days } = req.query;
    if (!city) {
      return reply.badRequest('city query parameter is required');
    }
    return getCityHistory(city, days ? parseInt(days, 10) : 30);
  });

  app.get('/trend', async () => {
    return getNationalTrend(30);
  });

  app.post('/scrape', async (_, reply) => {
    const prices = await scrapeAllCities();
    upsertPrices(prices);
    return { scraped: prices.length, timestamp: new Date().toISOString() };
  });
}
