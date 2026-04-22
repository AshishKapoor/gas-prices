import * as cheerio from 'cheerio';
import type { ScrapedPrice } from '../types/models';

// Numeric city IDs required by mypetrolprice.com — the URL slug is cosmetic only
const CITIES: { name: string; state: string; id: number; slug: string }[] = [
  { name: 'Delhi',      state: 'Delhi',       id: 2,  slug: 'Delhi' },
  { name: 'Mumbai',     state: 'Maharashtra', id: 3,  slug: 'Mumbai' },
  { name: 'Kolkata',    state: 'West Bengal', id: 4,  slug: 'Kolkata' },
  { name: 'Chennai',    state: 'Tamil Nadu',  id: 5,  slug: 'Chennai' },
  { name: 'Bengaluru',  state: 'Karnataka',   id: 6,  slug: 'Bengaluru' },
  { name: 'Pune',       state: 'Maharashtra', id: 7,  slug: 'Pune' },
  { name: 'Hyderabad',  state: 'Telangana',   id: 8,  slug: 'Hyderabad' },
  { name: 'Ahmedabad',  state: 'Gujarat',     id: 10, slug: 'Ahmedabad' },
  { name: 'Chandigarh', state: 'Punjab',      id: 15, slug: 'Chandigarh' },
  { name: 'Jaipur',     state: 'Rajasthan',   id: 21, slug: 'Jaipur' },
];

const FUEL_LABELS: { type: 'petrol' | 'diesel'; label: string }[] = [
  { type: 'petrol', label: 'Petrol' },
  { type: 'diesel', label: 'Diesel' },
];

const BASE_URL = 'https://www.mypetrolprice.com';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/12localhost Safari/537.36';

function todayIST(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

async function fetchCityPrice(
  cityId: number,
  citySlug: string,
  fuelLabel: string,
): Promise<number | null> {
  const url = `${BASE_URL}/${cityId}/${fuelLabel}-price-in-${citySlug}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': UA },
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) return null;

  const html = await res.text();
  const $ = cheerio.load(html);

  const priceText = $('span[itemprop="price"]').first().text().trim();
  const price = parseFloat(priceText);
  return isNaN(price) ? null : price;
}

export async function scrapeAllCities(): Promise<ScrapedPrice[]> {
  const date = todayIST();
  const results: ScrapedPrice[] = [];

  for (const city of CITIES) {
    for (const fuel of FUEL_LABELS) {
      try {
        const price = await fetchCityPrice(city.id, city.slug, fuel.label);
        if (price !== null) {
          results.push({
            city: city.name,
            state: city.state,
            fuel_type: fuel.type,
            price_inr: price,
            price_date: date,
          });
        } else {
          console.warn(`[scraper] no price for ${city.name} ${fuel.type}`);
        }
      } catch (err) {
        console.error(`[scraper] error for ${city.name} ${fuel.type}:`, err);
      }
    }
  }

  return results;
}
