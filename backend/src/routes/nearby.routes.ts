import type { FastifyInstance } from 'fastify';

interface NearbyCafesQuery {
  lat: string;
  lng: string;
  radius?: string;
}

export default async function nearbyRoutes(app: FastifyInstance) {
  app.get<{ Querystring: NearbyCafesQuery }>('/cafes', async (request, reply) => {
    const { lat, lng, radius = '1500' } = request.query;

    if (!lat || !lng) {
      return reply.badRequest('lat and lng query params are required');
    }

    const query =
      `[out:json][timeout:25];` +
      `(node["amenity"="cafe"](around:${radius},${lat},${lng});` +
      `node["amenity"="coffee_shop"](around:${radius},${lat},${lng}););` +
      `out body;`;

    const overpassRes = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json',
      },
      body: 'data=' + encodeURIComponent(query),
    });

    if (!overpassRes.ok) {
      return reply.internalServerError(`Overpass returned ${overpassRes.status}`);
    }

    const data = (await overpassRes.json()) as { elements: unknown[] };
    return data.elements;
  });
}
