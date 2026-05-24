import type { FastifyInstance } from 'fastify';
import { getLatestNews, ingestNews } from '../services/news.service';

export default async function newsRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { limit?: string } }>('/latest', async (req) => {
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit ?? '20', 10) || 20));
    return getLatestNews(limit);
  });

  app.post<{ Body: { limitPerFeed?: number } }>('/ingest', async (req) => {
    const rawLimit = req.body?.limitPerFeed;
    const limitPerFeed =
      typeof rawLimit === 'number'
        ? Math.max(1, Math.min(40, Math.floor(rawLimit)))
        : 12;
    return ingestNews(limitPerFeed);
  });
}
