export interface Venue {
  id: number;
  name: string;
  description: string | null;
  address: string | null;
  latitude: number;
  longitude: number;
  rating: number;
  rating_count: number;
  opening_hours: string;
  specialty: string | null;
  phone: string | null;
  created_at: string;
  distance_km?: number;
}

export interface VenuePhoto {
  id: number;
  venue_id: number;
  url: string;
  is_cover: number;
  created_at: string;
}

export interface Ride {
  id: number;
  venue_id: number | null;
  title: string;
  distance_km: number;
  elevation_gain_m: number;
  estimated_mins: number;
  polyline: string | null;
  start_lat: number | null;
  start_lng: number | null;
  weather_celsius: number | null;
  status: 'planned' | 'active' | 'completed';
  created_at: string;
}

export interface Review {
  id: number;
  venue_id: number;
  rating: number;
  reviewer: string;
  body: string | null;
  created_at: string;
}

export interface CheckIn {
  id: number;
  venue_id: number;
  ride_id: number | null;
  note: string | null;
  created_at: string;
}

export interface Waypoint {
  lat: number;
  lng: number;
  label?: string;
}
