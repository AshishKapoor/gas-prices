import type { FastifyInstance } from 'fastify';
import { getLatestFxRates } from '../services/fx.service';

export default async function fxRoutes(app: FastifyInstance) {
  app.get('/latest', async (_, reply) => {
    try {
      return await getLatestFxRates();
    } catch (err) {
      app.log.error({ err }, '[fx/latest] failed to fetch exchange rates');
      return reply.code(503).send({
        error: 'FX_UNAVAILABLE',
        message: 'Unable to fetch INR exchange rates right now',
      });
    }
  });
}
