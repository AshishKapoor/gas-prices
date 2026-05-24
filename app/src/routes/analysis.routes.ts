import type { FastifyInstance } from 'fastify';
import { getAnalysisSummary } from '../services/analysis.service';
import { getLatestEconomyMetrics, ingestEconomyMetrics } from '../services/economy.service';
import { getLatestEthanolMetrics, ingestEthanolMetrics } from '../services/ethanol.service';

export default async function analysisRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { city?: string; days?: string } }>('/summary', async (req) => {
    const city = req.query.city?.trim() || 'Delhi';
    const days = Math.max(7, Math.min(365, parseInt(req.query.days ?? '30', 10) || 30));
    return getAnalysisSummary(city, days);
  });

  app.get('/economy', async () => {
    return getLatestEconomyMetrics();
  });

  app.get('/ethanol', async () => {
    return getLatestEthanolMetrics();
  });

  app.post('/ingest', async () => {
    const [economy, ethanol] = await Promise.all([
      ingestEconomyMetrics(),
      ingestEthanolMetrics(),
    ]);
    return {
      economy,
      ethanol,
      timestamp: new Date().toISOString(),
    };
  });
}
