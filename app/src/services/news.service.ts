import { getDb } from '../database/client';
import { config } from '../config';
import type {
  NewsArticle,
  NewsImpactDirection,
  NewsIngestResult,
  NewsReasonTag,
} from '../types/models';

interface ParsedRssItem {
  title: string;
  summary: string;
  url: string;
  source: string;
  publishedAt: string;
}

const DEFAULT_NEWS_FEEDS = [
  'https://news.google.com/rss/search?q=petrol+diesel+price+india&hl=en-IN&gl=IN&ceid=IN:en',
  'https://news.google.com/rss/search?q=crude+oil+price+india+fuel&hl=en-IN&gl=IN&ceid=IN:en',
];

const REASON_PATTERNS: Array<{ tag: NewsReasonTag; re: RegExp }> = [
  { tag: 'crude', re: /\b(brent|crude|oil prices?|opec)\b/i },
  { tag: 'tax', re: /\b(tax|excise|vat|duty|levy)\b/i },
  { tag: 'fx', re: /\b(rupee|inr|dollar|forex|exchange rate)\b/i },
  { tag: 'supply', re: /\b(stock|inventory|refiner|refinery|supply|shipment)\b/i },
  { tag: 'policy', re: /\b(policy|government|ministry|cabinet|subsidy|blend(?:ing)?)\b/i },
  { tag: 'demand', re: /\b(demand|consumption|mobility|festival|transport)\b/i },
  { tag: 'geopolitics', re: /\b(war|sanction|middle east|russia|ukraine|conflict)\b/i },
];

function decodeHtml(input: string): string {
  const withoutCdata = input.replace(/<!\[CDATA\[(.*?)\]\]>/gs, '$1');
  const decodedEntities = withoutCdata
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  return decodedEntities
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeDescription(summary: string, title: string): string {
  const cleanedSummary = decodeHtml(summary)
    .replace(/\bhttps?:\/\/\S+/gi, ' ')
    .replace(/^\W+|\W+$/g, '')
    .trim();
  if (cleanedSummary.length >= 24) {
    return cleanedSummary;
  }

  return decodeHtml(title);
}

function extractTag(block: string, tagName: string): string {
  const match = block.match(new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i'));
  return match ? decodeHtml(match[1]) : '';
}

function classifyReasons(title: string, summary: string): NewsReasonTag[] {
  const haystack = `${title} ${summary}`;
  const tags = REASON_PATTERNS.filter((entry) => entry.re.test(haystack)).map((entry) => entry.tag);
  return tags.length > 0 ? tags : ['other'];
}

function classifyImpact(title: string, summary: string): NewsImpactDirection {
  const haystack = `${title} ${summary}`;
  if (/\b(hike|rise|up|surge|increase|costlier)\b/i.test(haystack)) return 'increase';
  if (/\b(cut|drop|fall|decline|reduce|cheaper)\b/i.test(haystack)) return 'decrease';
  return 'neutral';
}

function parseRss(xml: string, sourceUrl: string): ParsedRssItem[] {
  const sourceHost = (() => {
    try {
      return new URL(sourceUrl).hostname;
    } catch {
      return sourceUrl;
    }
  })();

  const itemBlocks = xml.match(/<item[\s\S]*?<\/item>/gi) ?? [];
  return itemBlocks
    .map((block) => {
      const title = extractTag(block, 'title');
      const rawSummary = extractTag(block, 'description');
      const summary = normalizeDescription(rawSummary, title);
      const url = extractTag(block, 'link');
      const publishedAt = extractTag(block, 'pubDate');
      if (!title || !url) return null;
      return {
        title,
        summary,
        url,
        source: sourceHost,
        publishedAt: publishedAt || new Date().toISOString(),
      };
    })
    .filter((row): row is ParsedRssItem => row !== null);
}

function buildFeeds(): string[] {
  if (!config.newsSourceUrls.length) {
    return DEFAULT_NEWS_FEEDS;
  }
  return config.newsSourceUrls;
}

function toIsoOrNow(value: string): string {
  const ts = Date.parse(value);
  if (Number.isNaN(ts)) return new Date().toISOString();
  return new Date(ts).toISOString();
}

export async function ingestNews(limitPerFeed = 12): Promise<NewsIngestResult> {
  const feeds = buildFeeds();
  const db = getDb();
  const upsertStmt = db.prepare(`
    INSERT INTO news_articles (
      title, summary, url, source, published_at, impact_direction, reason_tags, region_scope
    ) VALUES (
      @title, @summary, @url, @source, @published_at, @impact_direction, @reason_tags, @region_scope
    )
    ON CONFLICT(url) DO UPDATE SET
      title = excluded.title,
      summary = excluded.summary,
      source = excluded.source,
      published_at = excluded.published_at,
      impact_direction = excluded.impact_direction,
      reason_tags = excluded.reason_tags,
      region_scope = excluded.region_scope,
      updated_at = datetime('now')
  `);
  const existedStmt = db.prepare('SELECT id FROM news_articles WHERE url = ?');

  let fetched = 0;
  let inserted = 0;
  let updated = 0;

  for (const feedUrl of feeds) {
    try {
      const response = await fetch(feedUrl);
      if (!response.ok) {
        continue;
      }

      const xml = await response.text();
      const rows = parseRss(xml, feedUrl).slice(0, limitPerFeed);
      fetched += rows.length;

      const tx = db.transaction((items: ParsedRssItem[]) => {
        for (const item of items) {
          const existing = existedStmt.get(item.url) as { id: number } | undefined;
          if (existing) {
            updated += 1;
          } else {
            inserted += 1;
          }

          upsertStmt.run({
            title: item.title.slice(0, 280),
            summary: item.summary.slice(0, 1200),
            url: item.url,
            source: item.source,
            published_at: toIsoOrNow(item.publishedAt),
            impact_direction: classifyImpact(item.title, item.summary),
            reason_tags: JSON.stringify(classifyReasons(item.title, item.summary)),
            region_scope: 'India',
          });
        }
      });

      tx(rows);
    } catch {
      // Keep ingestion resilient; we can still persist data from other feeds.
    }
  }

  return {
    fetched,
    inserted,
    updated,
    timestamp: new Date().toISOString(),
  };
}

export function getLatestNews(limit = 20): NewsArticle[] {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT *
      FROM news_articles
      ORDER BY datetime(published_at) DESC
      LIMIT ?
    `,
    )
    .all(limit) as Array<Omit<NewsArticle, 'reason_tags'> & { reason_tags: string }>;

  return rows.map((row) => {
    let parsedTags: NewsReasonTag[] = ['other'];
    try {
      const candidate = JSON.parse(row.reason_tags) as NewsReasonTag[];
      if (Array.isArray(candidate) && candidate.length > 0) {
        parsedTags = candidate;
      }
    } catch {
      parsedTags = ['other'];
    }

    return {
      ...row,
      reason_tags: parsedTags,
    };
  });
}

export async function seedNewsIfEmpty(): Promise<void> {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) AS count FROM news_articles').get() as { count: number };
  if (row.count > 0) return;
  await ingestNews();
}
