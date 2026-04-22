import type { FastifyInstance } from 'fastify';
import pricesRoutes from './prices.routes';

export default async function routes(app: FastifyInstance) {
  await app.register(pricesRoutes, { prefix: '/prices' });
}
