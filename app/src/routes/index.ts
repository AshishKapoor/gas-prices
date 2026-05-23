import type { FastifyInstance } from 'fastify';
import pricesRoutes from './prices.routes';
import fxRoutes from './fx.routes';

export default async function routes(app: FastifyInstance) {
  await app.register(pricesRoutes, { prefix: '/prices' });
  await app.register(fxRoutes, { prefix: '/fx' });
}
