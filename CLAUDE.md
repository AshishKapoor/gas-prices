# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Petrol Prices is a full-stack web app that tracks live petrol and diesel prices across 10 major Indian cities. It scrapes Goodreturns daily, stores prices in SQLite, and serves a dark-mode dashboard with a city grid and 30-day trend chart.

Stack: Node.js / Fastify / TypeScript backend + EJS server-rendered dashboard + vanilla JS (Chart.js).

## Commands

### App (`/app`)

```bash
npm run dev      # Start dev server with hot reload (tsx watch)
npm run build    # Compile TypeScript + copy migrations to dist/
npm start        # Run production build
```

No test or lint commands are configured.

## Architecture

### Backend (`/app/src/`)

- **`server.ts`** — Entry point; runs migrations, starts cron, binds Fastify to port
- **`app.ts`** — Fastify app factory; registers cors + sensible + view plugins and routes
- **`config.ts`** — Runtime-aware config: detects Vercel/Lambda vs. local and sets `DB_PATH`
- **`routes/prices.routes.ts`** — GET /latest, GET /history, GET /trend, POST /scrape
- **`routes/web.ts`** — Serves the EJS dashboard at `/`
- **`services/fuel.service.ts`** — SQLite read/write for fuel_prices table
- **`services/scraper.service.ts`** — Scrapes Goodreturns per-city pages via fetch + cheerio
- **`cron/daily-scrape.ts`** — node-cron job at 08:00 IST (02:30 UTC) daily
- **`database/client.ts`** — Synchronous SQLite connection via `better-sqlite3`
- **`database/migrations/001_schema.sql`** — `fuel_prices` table with UNIQUE(city, fuel_type, price_date)
- **`types/models.ts`** — FuelPrice, ScrapedPrice, CityLatestPrices, TrendPoint interfaces

All API routes are versioned under `/api/v1`. Key route group: `/api/v1/prices`.

### Frontend

- **`views/index.ejs`** — Single-page dashboard template
- **`public/css/style.css`** — Dark-mode stylesheet
- **`public/js/main.js`** — Fetch prices from API, render city grid + Chart.js trend chart

### Data

- SQLite database at `./data/app.db` (local) or `/tmp/petrol-prices/app.db` (Vercel)
- Single table: `fuel_prices`
- 10 cities scraped: Delhi, Mumbai, Bengaluru, Chennai, Hyderabad, Kolkata, Pune, Ahmedabad, Jaipur, Chandigarh

## API Surface

| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/v1/prices/latest | Latest petrol + diesel for all cities |
| GET | /api/v1/prices/history?city=Delhi&days=30 | Price history for a city |
| GET | /api/v1/prices/trend | National 30-day average trend |
| POST | /api/v1/prices/scrape | Manually trigger a scrape |

## Environment Variables

See `/app/.env.example`:

```
PORT=3000
DB_PATH=./data/app.db
HOST=localhost
```
