export interface FuelPrice {
  id: number;
  city: string;
  state: string;
  fuel_type: 'petrol' | 'diesel';
  price_inr: number;
  price_date: string;
  scraped_at: string;
}

export interface ScrapedPrice {
  city: string;
  state: string;
  fuel_type: 'petrol' | 'diesel';
  price_inr: number;
  price_date: string;
}

export interface CityLatestPrices {
  city: string;
  state: string;
  petrol: number | null;
  diesel: number | null;
  date: string;
}

export interface TrendPoint {
  date: string;
  avg_petrol: number | null;
  avg_diesel: number | null;
}
