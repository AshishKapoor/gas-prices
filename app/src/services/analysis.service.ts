import type { AnalysisSummaryResponse, NewsArticle, TrendPoint } from '../types/models';
import { getCityHistory, getNationalTrend } from './fuel.service';
import { getLatestEconomyMetrics } from './economy.service';
import { getLatestEthanolMetrics } from './ethanol.service';
import { getLatestNews } from './news.service';

function round2(input: number): number {
  return Number(input.toFixed(2));
}

function computeCityFuelChange(city: string, days: number): { petrol: number | null; diesel: number | null } {
  const history = getCityHistory(city, days);
  if (history.length === 0) return { petrol: null, diesel: null };

  const byType = history.reduce<Record<'petrol' | 'diesel', number[]>>(
    (acc, row) => {
      acc[row.fuel_type].push(row.price_inr);
      return acc;
    },
    { petrol: [], diesel: [] },
  );

  const compute = (values: number[]): number | null => {
    if (values.length < 2) return null;
    const latest = values[0];
    const oldest = values[values.length - 1];
    return round2(latest - oldest);
  };

  return {
    petrol: compute(byType.petrol),
    diesel: compute(byType.diesel),
  };
}

function computeSlope(trend: TrendPoint[], key: 'avg_petrol' | 'avg_diesel'): number | null {
  const filtered = trend.filter((item) => typeof item[key] === 'number');
  if (filtered.length < 2) return null;
  const first = filtered[0][key] as number;
  const last = filtered[filtered.length - 1][key] as number;
  return round2((last - first) / (filtered.length - 1));
}

function buildDriverBreakdown(news: NewsArticle[]): AnalysisSummaryResponse['driverBreakdown'] {
  const reasons: Record<string, number> = {};
  let increase = 0;
  let decrease = 0;
  let neutral = 0;

  for (const article of news) {
    if (article.impact_direction === 'increase') increase += 1;
    else if (article.impact_direction === 'decrease') decrease += 1;
    else neutral += 1;

    for (const tag of article.reason_tags) {
      reasons[tag] = (reasons[tag] ?? 0) + 1;
    }
  }

  return { increase, decrease, neutral, reasons };
}

export function getAnalysisSummary(city = 'Delhi', days = 30): AnalysisSummaryResponse {
  const trend = getNationalTrend(days);
  const cityPriceChange = computeCityFuelChange(city, days);
  const economyHighlights = getLatestEconomyMetrics();
  const ethanolHighlights = getLatestEthanolMetrics().slice(0, 6);
  const recentNews = getLatestNews(25);

  return {
    city,
    days,
    generatedAt: new Date().toISOString(),
    cityPriceChange,
    nationalTrendSlope: {
      petrolPerDay: computeSlope(trend, 'avg_petrol'),
      dieselPerDay: computeSlope(trend, 'avg_diesel'),
    },
    economyHighlights,
    ethanolHighlights,
    driverBreakdown: buildDriverBreakdown(recentNews),
  };
}
