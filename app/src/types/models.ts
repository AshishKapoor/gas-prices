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

export interface FxLatestRates {
  base: 'INR';
  usdPerInr: number;
  eurPerInr: number;
  inrPerUsd: number;
  inrPerEur: number;
  asOf: string;
  source: string;
}

export interface FxUpstreamResponse {
  result?: string;
  time_last_update_utc?: string;
  rates: Record<string, number>;
}

export type NewsImpactDirection = 'increase' | 'decrease' | 'neutral';

export type NewsReasonTag =
  | 'crude'
  | 'tax'
  | 'fx'
  | 'supply'
  | 'policy'
  | 'demand'
  | 'geopolitics'
  | 'other';

export interface NewsArticle {
  id: number;
  title: string;
  summary: string;
  url: string;
  source: string;
  published_at: string;
  impact_direction: NewsImpactDirection;
  reason_tags: NewsReasonTag[];
  region_scope: string;
  created_at: string;
  updated_at: string;
}

export interface NewsIngestResult {
  fetched: number;
  inserted: number;
  updated: number;
  timestamp: string;
}

export interface EconomyMetric {
  id: number;
  metric_key: string;
  metric_name: string;
  metric_value: number;
  metric_unit: string;
  period: string;
  region_code: string;
  source: string;
  scraped_at: string;
}

export interface EthanolMetric {
  id: number;
  state: string;
  period: string;
  blend_percent: number;
  volume_ml: number;
  source: string;
  scraped_at: string;
}

export interface AnalysisSummaryResponse {
  city: string;
  days: number;
  generatedAt: string;
  cityPriceChange: {
    petrol: number | null;
    diesel: number | null;
  };
  nationalTrendSlope: {
    petrolPerDay: number | null;
    dieselPerDay: number | null;
  };
  economyHighlights: EconomyMetric[];
  ethanolHighlights: EthanolMetric[];
  driverBreakdown: {
    increase: number;
    decrease: number;
    neutral: number;
    reasons: Record<string, number>;
  };
}
