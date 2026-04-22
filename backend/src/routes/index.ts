import type { FastifyInstance } from 'fastify';
import venueRoutes from './venues.routes';
import rideRoutes from './rides.routes';
import checkinRoutes from './checkins.routes';
import photoRoutes from './photos.routes';
import nearbyRoutes from './nearby.routes';

export default async function routes(app: FastifyInstance) {
  await app.register(venueRoutes, { prefix: '/venues' });
  await app.register(rideRoutes, { prefix: '/rides' });
  await app.register(checkinRoutes, { prefix: '/checkins' });
  await app.register(photoRoutes, { prefix: '/venues' });
  await app.register(nearbyRoutes, { prefix: '/nearby' });
}
