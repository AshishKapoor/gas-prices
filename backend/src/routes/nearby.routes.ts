import type { FastifyInstance } from 'fastify';

interface NearbyCafesQuery {
  lat: string;
  lng: string;
  radius?: string;
}

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

async function queryOverpass(query: string): Promise<{ elements: unknown[] }> {
  let lastError: Error | undefined;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'data=' + encodeURIComponent(query),
      });

      if (!res.ok) {
        lastError = new Error(`${endpoint} returned ${res.status}`);
        continue;
      }

      return res.json() as Promise<{ elements: unknown[] }>;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError ?? new Error('All Overpass endpoints failed');
}

export default async function nearbyRoutes(app: FastifyInstance) {
  app.get<{ Querystring: NearbyCafesQuery }>('/cafes', async (request, reply) => {
    const { lat, lng, radius = '1500' } = request.query;

    if (!lat || !lng) {
      return reply.badRequest('lat and lng query params are required');
    }

    const around = `(around:${radius},${lat},${lng})`;
    const query =
      `[out:json][timeout:25];` +
      `(` +
      `node["amenity"="cafe"]${around};` +
      `way["amenity"="cafe"]${around};` +
      `relation["amenity"="cafe"]${around};` +
      `node["amenity"="coffee_shop"]${around};` +
      `way["amenity"="coffee_shop"]${around};` +
      `relation["amenity"="coffee_shop"]${around};` +
      `);` +
      `out center;`;

    try {
      const data = await queryOverpass(query);
      return data.elements;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'All Overpass endpoints failed';
      return reply.internalServerError(message);
    }
  });
}
