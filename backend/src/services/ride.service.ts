import { getDb } from '../database/client';
import type { Ride } from '../types/models';

export function listRides(venueId?: number): Ride[] {
  if (venueId) {
    return getDb()
      .prepare('SELECT * FROM rides WHERE venue_id = ? ORDER BY created_at DESC')
      .all(venueId) as Ride[];
  }
  return getDb()
    .prepare('SELECT * FROM rides ORDER BY created_at DESC')
    .all() as Ride[];
}

export function getRideById(id: number): Ride | null {
  return (getDb().prepare('SELECT * FROM rides WHERE id = ?').get(id) as Ride | undefined) ?? null;
}

export function createRide(data: {
  venue_id?: number;
  title: string;
  distance_km: number;
  elevation_gain_m?: number;
  estimated_mins: number;
  polyline?: string;
  start_lat?: number;
  start_lng?: number;
  weather_celsius?: number;
}): Ride {
  const db = getDb();
  const result = db
    .prepare(`
      INSERT INTO rides (venue_id, title, distance_km, elevation_gain_m, estimated_mins, polyline, start_lat, start_lng, weather_celsius)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      data.venue_id ?? null,
      data.title,
      data.distance_km,
      data.elevation_gain_m ?? 0,
      data.estimated_mins,
      data.polyline ?? null,
      data.start_lat ?? null,
      data.start_lng ?? null,
      data.weather_celsius ?? null
    );
  return db.prepare('SELECT * FROM rides WHERE id = ?').get(result.lastInsertRowid) as Ride;
}

export function updateRide(id: number, data: Partial<Omit<Ride, 'id' | 'created_at'>>): Ride | null {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM rides WHERE id = ?').get(id) as Ride | undefined;
  if (!existing) return null;
  const m = { ...existing, ...data };
  db.prepare(`
    UPDATE rides SET venue_id=?, title=?, distance_km=?, elevation_gain_m=?, estimated_mins=?,
    polyline=?, start_lat=?, start_lng=?, weather_celsius=?, status=? WHERE id=?
  `).run(m.venue_id, m.title, m.distance_km, m.elevation_gain_m, m.estimated_mins, m.polyline, m.start_lat, m.start_lng, m.weather_celsius, m.status, id);
  return db.prepare('SELECT * FROM rides WHERE id = ?').get(id) as Ride;
}

export function deleteRide(id: number): boolean {
  return getDb().prepare('DELETE FROM rides WHERE id = ?').run(id).changes > 0;
}

export function startRide(id: number): Ride | null {
  return updateRide(id, { status: 'active' });
}

export function completeRide(id: number): Ride | null {
  return updateRide(id, { status: 'completed' });
}
