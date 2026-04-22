import { buildApp } from '../app';

const DELHI_LAT = 28.6715;
const DELHI_LNG = 77.1064;

const mockElement = {
  type: 'node',
  id: 123456,
  lat: 28.672,
  lon: 77.107,
  tags: { amenity: 'cafe', name: 'Blue Tokai Coffee', opening_hours: 'Mo-Su 08:00-22:00' },
};

describe('GET /api/v1/nearby/cafes', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    app = await buildApp({ logger: false });
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns 400 when lat is missing', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/nearby/cafes?lng=77.1064',
    });
    expect(res.statusCode).toBe(400);
  });

  it('returns 400 when lng is missing', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/nearby/cafes?lat=28.6715',
    });
    expect(res.statusCode).toBe(400);
  });

  it('returns 500 when all Overpass endpoints fail', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response(null, { status: 503 })
    );

    const res = await app.inject({
      method: 'GET',
      url: `/api/v1/nearby/cafes?lat=${DELHI_LAT}&lng=${DELHI_LNG}`,
    });
    expect(res.statusCode).toBe(500);
  });

  it('falls back to second endpoint when first returns non-2xx', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response(null, { status: 429 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ elements: [mockElement] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

    const res = await app.inject({
      method: 'GET',
      url: `/api/v1/nearby/cafes?lat=${DELHI_LAT}&lng=${DELHI_LNG}`,
    });

    expect(res.statusCode).toBe(200);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(fetchSpy.mock.calls[0][0]).toBe('https://overpass-api.de/api/interpreter');
    expect(fetchSpy.mock.calls[1][0]).toBe('https://lz4.overpass-api.de/api/interpreter');
  });

  it('falls back to third endpoint when first two fail', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response(null, { status: 429 }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ elements: [mockElement] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

    const res = await app.inject({
      method: 'GET',
      url: `/api/v1/nearby/cafes?lat=${DELHI_LAT}&lng=${DELHI_LNG}`,
    });

    expect(res.statusCode).toBe(200);
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(fetchSpy.mock.calls[2][0]).toBe('https://overpass.kumi.systems/api/interpreter');
  });

  it('calls Overpass with POST and correct headers', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ elements: [mockElement] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    await app.inject({
      method: 'GET',
      url: `/api/v1/nearby/cafes?lat=${DELHI_LAT}&lng=${DELHI_LNG}&radius=1500`,
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      'https://overpass-api.de/api/interpreter',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json',
        }),
      })
    );

    const body = (fetchSpy.mock.calls[0][1] as RequestInit).body as string;
    const decoded = decodeURIComponent(body);
    expect(body).toContain('data=');
    expect(decoded).toContain(`around:1500,${DELHI_LAT},${DELHI_LNG}`);
    // all three OSM element types for both amenity values
    for (const type of ['node', 'way', 'relation']) {
      expect(decoded).toContain(`${type}["amenity"="cafe"]`);
      expect(decoded).toContain(`${type}["amenity"="coffee_shop"]`);
    }
    expect(decoded).toContain('out center;');
  });

  it('returns an array of elements from Overpass', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ elements: [mockElement] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const res = await app.inject({
      method: 'GET',
      url: `/api/v1/nearby/cafes?lat=${DELHI_LAT}&lng=${DELHI_LNG}`,
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body[0]).toMatchObject({
      lat: expect.any(Number),
      lon: expect.any(Number),
      tags: expect.objectContaining({ amenity: 'cafe' }),
    });
  });

  it('returns an empty array when no cafes are found', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ elements: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const res = await app.inject({
      method: 'GET',
      url: `/api/v1/nearby/cafes?lat=${DELHI_LAT}&lng=${DELHI_LNG}`,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual([]);
  });

  it('uses 1500m as default radius when not specified', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ elements: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    await app.inject({
      method: 'GET',
      url: `/api/v1/nearby/cafes?lat=${DELHI_LAT}&lng=${DELHI_LNG}`,
    });

    const body = (fetchSpy.mock.calls[0][1] as RequestInit).body as string;
    expect(decodeURIComponent(body)).toContain('around:1500');
  });
});
