import type { FastifyInstance } from 'fastify';
import * as venueService from '../services/venue.service';

export default async function venueRoutes(app: FastifyInstance) {
  app.get('/', async (req, reply) => {
    const { limit = '50', offset = '0' } = req.query as Record<string, string>;
    return venueService.listVenues(parseInt(limit), parseInt(offset));
  });

  app.get('/nearby', async (req, reply) => {
    const { lat, lng, radius_km } = req.query as Record<string, string>;
    if (!lat || !lng || !radius_km) {
      return reply.badRequest('lat, lng, and radius_km are required');
    }
    return venueService.getNearbyVenues(parseFloat(lat), parseFloat(lng), parseFloat(radius_km));
  });

  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const venue = venueService.getVenueById(parseInt(id));
    if (!venue) return reply.notFound('Venue not found');
    return venue;
  });

  app.post('/', async (req, reply) => {
    const body = req.body as {
      name: string;
      description?: string;
      address?: string;
      latitude: number;
      longitude: number;
      opening_hours: string;
      specialty?: string;
      phone?: string;
    };
    if (!body.name || body.latitude === undefined || body.longitude === undefined || !body.opening_hours) {
      return reply.badRequest('name, latitude, longitude, and opening_hours are required');
    }
    const venue = venueService.createVenue(body);
    return reply.code(201).send(venue);
  });

  app.put('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const updated = venueService.updateVenue(parseInt(id), req.body as Record<string, unknown>);
    if (!updated) return reply.notFound('Venue not found');
    return updated;
  });

  app.get('/:id/reviews', async (req, reply) => {
    const { id } = req.params as { id: string };
    const { limit = '20', offset = '0' } = req.query as Record<string, string>;
    return venueService.getVenueById(parseInt(id))
      ? require('../services/review.service').getReviewsByVenue(parseInt(id), parseInt(limit), parseInt(offset))
      : reply.notFound('Venue not found');
  });

  app.post('/:id/reviews', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = req.body as { rating: number; reviewer?: string; body?: string };
    if (!body.rating) return reply.badRequest('rating is required');
    const venue = venueService.getVenueById(parseInt(id));
    if (!venue) return reply.notFound('Venue not found');
    const review = require('../services/review.service').createReview({ ...body, venue_id: parseInt(id) });
    return reply.code(201).send(review);
  });

  app.delete('/:id/reviews/:reviewId', async (req, reply) => {
    const { id, reviewId } = req.params as { id: string; reviewId: string };
    const deleted = require('../services/review.service').deleteReview(parseInt(id), parseInt(reviewId));
    if (!deleted) return reply.notFound('Review not found');
    return { success: true };
  });
}
