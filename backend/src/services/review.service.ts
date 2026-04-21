import { getDb } from '../database/client';
import type { Review } from '../types/models';
import { recalculateVenueRating } from './venue.service';

export function getReviewsByVenue(venueId: number, limit = 20, offset = 0): Review[] {
  return getDb()
    .prepare('SELECT * FROM reviews WHERE venue_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?')
    .all(venueId, limit, offset) as Review[];
}

export function createReview(data: {
  venue_id: number;
  rating: number;
  reviewer?: string;
  body?: string;
}): Review {
  const db = getDb();
  const result = db
    .prepare('INSERT INTO reviews (venue_id, rating, reviewer, body) VALUES (?, ?, ?, ?)')
    .run(data.venue_id, data.rating, data.reviewer ?? 'Anonymous', data.body ?? null);
  recalculateVenueRating(data.venue_id);
  return db.prepare('SELECT * FROM reviews WHERE id = ?').get(result.lastInsertRowid) as Review;
}

export function deleteReview(venueId: number, reviewId: number): boolean {
  const result = getDb()
    .prepare('DELETE FROM reviews WHERE id = ? AND venue_id = ?')
    .run(reviewId, venueId);
  if (result.changes > 0) recalculateVenueRating(venueId);
  return result.changes > 0;
}
