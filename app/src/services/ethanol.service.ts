import { getDb } from '../database/client';
import { config } from '../config';
import type { EthanolMetric } from '../types/models';

interface EthanolSeed {
  state: string;
  period: string;
  blendPercent: number;
  volumeMl: number;
  source: string;
}

const FALLBACK_ETHANOL_DATA: EthanolSeed[] = [
  { state: 'India', period: '2024', blendPercent: 14.6, volumeMl: 640.0, source: 'fallback-manual' },
  { state: 'Uttar Pradesh', period: '2024', blendPercent: 12.4, volumeMl: 120.0, source: 'fallback-manual' },
  { state: 'Maharashtra', period: '2024', blendPercent: 13.2, volumeMl: 115.0, source: 'fallback-manual' },
  { state: 'Karnataka', period: '2024', blendPercent: 15.1, volumeMl: 80.0, source: 'fallback-manual' },
  { state: 'Gujarat', period: '2024', blendPercent: 14.0, volumeMl: 78.0, source: 'fallback-manual' },
  { state: 'Tamil Nadu', period: '2024', blendPercent: 13.0, volumeMl: 60.0, source: 'fallback-manual' },
];

interface EthanolApiRow {
  state: string;
  period: string;
  blendPercent: number;
  volumeMl: number;
  source?: string;
}

function upsertRows(rows: EthanolApiRow[], defaultSource: string): void {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO ethanol_metrics (
      state, period, blend_percent, volume_ml, source
    ) VALUES (
      @state, @period, @blend_percent, @volume_ml, @source
    )
    ON CONFLICT(state, period) DO UPDATE SET
      blend_percent = excluded.blend_percent,
      volume_ml = excluded.volume_ml,
      source = excluded.source,
      scraped_at = datetime('now')
  `);

  const tx = db.transaction((input: EthanolApiRow[]) => {
    for (const row of input) {
      stmt.run({
        state: row.state,
        period: row.period,
        blend_percent: row.blendPercent,
        volume_ml: row.volumeMl,
        source: row.source ?? defaultSource,
      });
    }
  });
  tx(rows);
}

async function fetchFromApi(): Promise<EthanolApiRow[] | null> {
  if (!config.ethanolSourceUrl) return null;

  const response = await fetch(config.ethanolSourceUrl);
  if (!response.ok) {
    throw new Error(`Ethanol API failed with status ${response.status}`);
  }

  const payload = (await response.json()) as unknown;
  if (!Array.isArray(payload)) return null;

  const rows = payload
    .filter((item): item is EthanolApiRow => {
      return (
        typeof item === 'object' &&
        item !== null &&
        typeof (item as EthanolApiRow).state === 'string' &&
        typeof (item as EthanolApiRow).period === 'string' &&
        typeof (item as EthanolApiRow).blendPercent === 'number' &&
        typeof (item as EthanolApiRow).volumeMl === 'number'
      );
    })
    .slice(0, 40);

  return rows;
}

export async function ingestEthanolMetrics(): Promise<{ records: number; source: string }> {
  try {
    const apiRows = await fetchFromApi();
    if (apiRows && apiRows.length > 0) {
      upsertRows(apiRows, 'ethanol-api');
      return { records: apiRows.length, source: 'api' };
    }
  } catch {
    // Fall through to fallback values.
  }

  upsertRows(
    FALLBACK_ETHANOL_DATA.map((item) => ({
      state: item.state,
      period: item.period,
      blendPercent: item.blendPercent,
      volumeMl: item.volumeMl,
      source: item.source,
    })),
    'fallback-manual',
  );
  return { records: FALLBACK_ETHANOL_DATA.length, source: 'fallback' };
}

export function getLatestEthanolMetrics(): EthanolMetric[] {
  const db = getDb();
  return db
    .prepare(
      `
      SELECT em.*
      FROM ethanol_metrics em
      INNER JOIN (
        SELECT state, MAX(period) AS period
        FROM ethanol_metrics
        GROUP BY state
      ) latest
        ON latest.state = em.state
       AND latest.period = em.period
      ORDER BY CASE WHEN em.state = 'India' THEN 0 ELSE 1 END, em.volume_ml DESC, em.state ASC
    `,
    )
    .all() as EthanolMetric[];
}

export async function seedEthanolIfEmpty(): Promise<void> {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) AS count FROM ethanol_metrics').get() as { count: number };
  if (row.count > 0) return;
  await ingestEthanolMetrics();
}
