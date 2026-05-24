import { getDb } from '../database/client';
import { config } from '../config';
import type { EconomyMetric } from '../types/models';

interface MetricDef {
  key: string;
  name: string;
  unit: string;
  worldBankCode: string;
}

const METRICS: MetricDef[] = [
  { key: 'gdp_growth', name: 'GDP growth', unit: '%', worldBankCode: 'NY.GDP.MKTP.KD.ZG' },
  { key: 'inflation', name: 'Inflation (CPI)', unit: '%', worldBankCode: 'FP.CPI.TOTL.ZG' },
  { key: 'current_account', name: 'Current account (% GDP)', unit: '%', worldBankCode: 'BN.CAB.XOKA.GD.ZS' },
];

const FALLBACK_SERIES: Array<{
  metricKey: string;
  metricName: string;
  metricUnit: string;
  period: string;
  value: number;
  source: string;
}> = [
  { metricKey: 'gdp_growth', metricName: 'GDP growth', metricUnit: '%', period: '2023', value: 8.2, source: 'fallback-manual' },
  { metricKey: 'inflation', metricName: 'Inflation (CPI)', metricUnit: '%', period: '2023', value: 5.65, source: 'fallback-manual' },
  { metricKey: 'current_account', metricName: 'Current account (% GDP)', metricUnit: '%', period: '2023', value: -0.7, source: 'fallback-manual' },
];

interface WorldBankRecord {
  date: string;
  value: number | null;
}

async function fetchWorldBankSeries(metric: MetricDef): Promise<WorldBankRecord[]> {
  const url = `${config.economyWorldBankBaseUrl}/country/IN/indicator/${metric.worldBankCode}?format=json&per_page=60`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`World Bank request failed for ${metric.key}: ${response.status}`);
  }

  const payload = (await response.json()) as [unknown, Array<{ date: string; value: number | null }>];
  const records = Array.isArray(payload) && Array.isArray(payload[1]) ? payload[1] : [];

  return records
    .filter((row) => typeof row.date === 'string' && row.value != null)
    .map((row) => ({ date: row.date, value: Number(row.value) }))
    .slice(0, 5);
}

function upsertRows(
  rows: Array<{
    metricKey: string;
    metricName: string;
    metricUnit: string;
    period: string;
    value: number;
    source: string;
  }>,
): void {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO economy_metrics (
      metric_key, metric_name, metric_value, metric_unit, period, region_code, source
    ) VALUES (
      @metric_key, @metric_name, @metric_value, @metric_unit, @period, @region_code, @source
    )
    ON CONFLICT(metric_key, period, region_code) DO UPDATE SET
      metric_name = excluded.metric_name,
      metric_value = excluded.metric_value,
      metric_unit = excluded.metric_unit,
      source = excluded.source,
      scraped_at = datetime('now')
  `);

  const tx = db.transaction((input: typeof rows) => {
    for (const row of input) {
      stmt.run({
        metric_key: row.metricKey,
        metric_name: row.metricName,
        metric_value: row.value,
        metric_unit: row.metricUnit,
        period: row.period,
        region_code: 'IN',
        source: row.source,
      });
    }
  });

  tx(rows);
}

export async function ingestEconomyMetrics(): Promise<{ records: number; source: string }> {
  const preparedRows: Array<{
    metricKey: string;
    metricName: string;
    metricUnit: string;
    period: string;
    value: number;
    source: string;
  }> = [];

  for (const metric of METRICS) {
    try {
      const series = await fetchWorldBankSeries(metric);
      for (const item of series) {
        preparedRows.push({
          metricKey: metric.key,
          metricName: metric.name,
          metricUnit: metric.unit,
          period: item.date,
          value: item.value ?? 0,
          source: 'worldbank',
        });
      }
    } catch {
      // Continue with fallback records below.
    }
  }

  if (preparedRows.length === 0) {
    upsertRows(FALLBACK_SERIES);
    return { records: FALLBACK_SERIES.length, source: 'fallback' };
  }

  upsertRows(preparedRows);
  return { records: preparedRows.length, source: 'worldbank' };
}

export function getLatestEconomyMetrics(): EconomyMetric[] {
  const db = getDb();
  return db
    .prepare(
      `
      SELECT em.*
      FROM economy_metrics em
      INNER JOIN (
        SELECT metric_key, MAX(period) AS period
        FROM economy_metrics
        WHERE region_code = 'IN'
        GROUP BY metric_key
      ) latest
        ON latest.metric_key = em.metric_key
       AND latest.period = em.period
      WHERE em.region_code = 'IN'
      ORDER BY em.metric_key ASC
    `,
    )
    .all() as EconomyMetric[];
}

export async function seedEconomyIfEmpty(): Promise<void> {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) AS count FROM economy_metrics').get() as { count: number };
  if (row.count > 0) return;
  await ingestEconomyMetrics();
}
