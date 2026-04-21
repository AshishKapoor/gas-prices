import type { FastifyInstance } from 'fastify';
import * as checkinService from '../services/checkin.service';

export default async function checkinRoutes(app: FastifyInstance) {
  app.get('/', async (req) => {
    const { venue_id, limit = '50' } = req.query as Record<string, string>;
    return checkinService.listCheckins(venue_id ? parseInt(venue_id) : undefined, parseInt(limit));
  });

  app.post('/', async (req, reply) => {
    const body = req.body as { venue_id: number; ride_id?: number; note?: string };
    if (!body.venue_id) return reply.badRequest('venue_id is required');
    return reply.code(201).send(checkinService.createCheckin(body));
  });
}
