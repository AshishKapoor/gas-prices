import { getDb } from '../database/client';
import type { Venue, VenuePhoto, Review } from '../types/models';

export function listVenues(limit = 50, offset = 0): Venue[] {
  return getDb()
    .prepare('SELECT * FROM venues ORDER BY rating DESC LIMIT ? OFFSET ?')
    .all(limit, offset) as Venue[];
}

export function getNearbyVenues(lat: number, lng: number, radiusKm: number): (Venue & { distance_km: number })[] {
  return getDb()
    .prepare(`
      SELECT *, haversine(latitude, longitude, ?, ?) AS distance_km
      FROM venues
      WHERE haversine(latitude, longitude, ?, ?) <= ?
      ORDER BY distance_km ASC
    `)
    .all(lat, lng, lat, lng, radiusKm) as (Venue & { distance_km: number })[];
}

export function getVenueById(id: number): (Venue & { photos: VenuePhoto[]; reviews: Review[] }) | null {
  const db = getDb();
  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(id) as Venue | undefined;
  if (!venue) return null;
  const photos = db.prepare('SELECT * FROM venue_photos WHERE venue_id = ? ORDER BY is_cover DESC').all(id) as VenuePhoto[];
  const reviews = db.prepare('SELECT * FROM reviews WHERE venue_id = ? ORDER BY created_at DESC LIMIT 20').all(id) as Review[];
  return { ...venue, photos, reviews };
}

export function createVenue(data: {
  name: string;
  description?: string;
  address?: string;
  latitude: number;
  longitude: number;
  opening_hours: string;
  specialty?: string;
  phone?: string;
}): Venue {
  const db = getDb();
  const result = db
    .prepare(`
      INSERT INTO venues (name, description, address, latitude, longitude, opening_hours, specialty, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(data.name, data.description ?? null, data.address ?? null, data.latitude, data.longitude, data.opening_hours, data.specialty ?? null, data.phone ?? null);
  return db.prepare('SELECT * FROM venues WHERE id = ?').get(result.lastInsertRowid) as Venue;
}

export function updateVenue(id: number, data: Partial<Omit<Venue, 'id' | 'created_at'>>): Venue | null {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM venues WHERE id = ?').get(id) as Venue | undefined;
  if (!existing) return null;
  const merged = { ...existing, ...data };
  db.prepare(`
    UPDATE venues SET name=?, description=?, address=?, latitude=?, longitude=?,
    opening_hours=?, specialty=?, phone=? WHERE id=?
  `).run(merged.name, merged.description, merged.address, merged.latitude, merged.longitude, merged.opening_hours, merged.specialty, merged.phone, id);
  return db.prepare('SELECT * FROM venues WHERE id = ?').get(id) as Venue;
}

export function addVenuePhoto(venueId: number, url: string, isCover = false): VenuePhoto {
  const db = getDb();
  const result = db
    .prepare('INSERT INTO venue_photos (venue_id, url, is_cover) VALUES (?, ?, ?)')
    .run(venueId, url, isCover ? 1 : 0);
  return db.prepare('SELECT * FROM venue_photos WHERE id = ?').get(result.lastInsertRowid) as VenuePhoto;
}

export function deleteVenuePhoto(venueId: number, photoId: number): boolean {
  const result = getDb()
    .prepare('DELETE FROM venue_photos WHERE id = ? AND venue_id = ?')
    .run(photoId, venueId);
  return result.changes > 0;
}

export function recalculateVenueRating(venueId: number): void {
  const db = getDb();
  const row = db
    .prepare('SELECT AVG(rating) as avg, COUNT(*) as cnt FROM reviews WHERE venue_id = ?')
    .get(venueId) as { avg: number | null; cnt: number };
  db.prepare('UPDATE venues SET rating = ?, rating_count = ? WHERE id = ?')
    .run(Math.round((row.avg ?? 0) * 10) / 10, row.cnt, venueId);
}
