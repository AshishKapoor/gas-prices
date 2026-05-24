import type { FastifyInstance } from 'fastify';
import pricesRoutes from './prices.routes';
import fxRoutes from './fx.routes';
import newsRoutes from './news.routes';
import analysisRoutes from './analysis.routes';

export default async function routes(app: FastifyInstance) {
  await app.register(pricesRoutes, { prefix: '/prices' });
  await app.register(fxRoutes, { prefix: '/fx' });
  await app.register(newsRoutes, { prefix: '/news' });
  await app.register(analysisRoutes, { prefix: '/analysis' });
}
