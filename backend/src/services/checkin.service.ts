import { getDb } from '../database/client';
import type { CheckIn } from '../types/models';

export function listCheckins(venueId?: number, limit = 50): CheckIn[] {
  if (venueId) {
    return getDb()
      .prepare('SELECT * FROM checkins WHERE venue_id = ? ORDER BY created_at DESC LIMIT ?')
      .all(venueId, limit) as CheckIn[];
  }
  return getDb()
    .prepare('SELECT * FROM checkins ORDER BY created_at DESC LIMIT ?')
    .all(limit) as CheckIn[];
}

export function createCheckin(data: {
  venue_id: number;
  ride_id?: number;
  note?: string;
}): CheckIn {
  const db = getDb();
  const result = db
    .prepare('INSERT INTO checkins (venue_id, ride_id, note) VALUES (?, ?, ?)')
    .run(data.venue_id, data.ride_id ?? null, data.note ?? null);
  return db.prepare('SELECT * FROM checkins WHERE id = ?').get(result.lastInsertRowid) as CheckIn;
}
