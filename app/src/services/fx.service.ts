import type { FxLatestRates, FxUpstreamResponse } from '../types/models';
import { config } from '../config';

const SOURCE_NAME = 'open.er-api.com';

let cachedRates: FxLatestRates | null = null;
let cachedAtMs = 0;
let inFlightRequest: Promise<FxLatestRates> | null = null;

function mapRates(data: FxUpstreamResponse): FxLatestRates {
  const usdPerInr = data.rates.USD;
  const eurPerInr = data.rates.EUR;

  if (typeof usdPerInr !== 'number' || typeof eurPerInr !== 'number') {
    throw new Error('FX payload missing USD/EUR rates');
  }

  return {
    base: 'INR',
    usdPerInr,
    eurPerInr,
    inrPerUsd: Number((1 / usdPerInr).toFixed(4)),
    inrPerEur: Number((1 / eurPerInr).toFixed(4)),
    asOf: data.time_last_update_utc || new Date().toISOString(),
    source: SOURCE_NAME,
  };
}

async function fetchLatestFromUpstream(): Promise<FxLatestRates> {
  const response = await fetch(config.fxSourceUrl);

  if (!response.ok) {
    throw new Error(`FX upstream request failed with status ${response.status}`);
  }

  const data = (await response.json()) as FxUpstreamResponse;

  if (data.result && data.result !== 'success') {
    throw new Error(`FX upstream error: ${data.result}`);
  }

  return mapRates(data);
}

export async function getLatestFxRates(): Promise<FxLatestRates> {
  const cacheTtlMs = Math.max(1, config.fxCacheTtlHours) * 60 * 60 * 1000;
  const cacheIsFresh = cachedRates && Date.now() - cachedAtMs < cacheTtlMs;

  if (cachedRates && cacheIsFresh) {
    return cachedRates;
  }

  if (inFlightRequest) {
    return inFlightRequest;
  }

  inFlightRequest = (async () => {
    try {
      const latest = await fetchLatestFromUpstream();
      cachedRates = latest;
      cachedAtMs = Date.now();
      return latest;
    } catch (error) {
      if (cachedRates) {
        return cachedRates;
      }
      throw error;
    } finally {
      inFlightRequest = null;
    }
  })();

  return inFlightRequest;
}
