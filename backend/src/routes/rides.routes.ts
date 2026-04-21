import type { FastifyInstance } from 'fastify';
import * as rideService from '../services/ride.service';

export default async function rideRoutes(app: FastifyInstance) {
  app.get('/', async (req) => {
    const { venue_id } = req.query as Record<string, string>;
    return rideService.listRides(venue_id ? parseInt(venue_id) : undefined);
  });

  app.post('/', async (req, reply) => {
    const body = req.body as {
      venue_id?: number;
      title: string;
      distance_km: number;
      elevation_gain_m?: number;
      estimated_mins: number;
      polyline?: string;
      start_lat?: number;
      start_lng?: number;
      weather_celsius?: number;
    };
    if (!body.title || body.distance_km === undefined || body.estimated_mins === undefined) {
      return reply.badRequest('title, distance_km, and estimated_mins are required');
    }
    return reply.code(201).send(rideService.createRide(body));
  });

  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ride = rideService.getRideById(parseInt(id));
    if (!ride) return reply.notFound('Ride not found');
    return ride;
  });

  app.put('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const updated = rideService.updateRide(parseInt(id), req.body as Record<string, unknown>);
    if (!updated) return reply.notFound('Ride not found');
    return updated;
  });

  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const deleted = rideService.deleteRide(parseInt(id));
    if (!deleted) return reply.notFound('Ride not found');
    return { success: true };
  });

  app.patch('/:id/start', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ride = rideService.startRide(parseInt(id));
    if (!ride) return reply.notFound('Ride not found');
    return ride;
  });

  app.patch('/:id/complete', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ride = rideService.completeRide(parseInt(id));
    if (!ride) return reply.notFound('Ride not found');
    return ride;
  });
}
