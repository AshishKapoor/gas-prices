# ⛽ Petrol Prices

Live petrol and diesel price tracker for 10 major Indian cities. Scrapes [Goodreturns](https://www.goodreturns.in/) daily, stores historical data in SQLite, and serves a dark-mode dashboard with a city grid and 30-day trend chart.

## Features

- **Daily scraping** — Automatically fetches petrol & diesel prices at 08:00 IST via cron
- **10 cities tracked** — Delhi, Mumbai, Bengaluru, Chennai, Hyderabad, Kolkata, Pune, Ahmedabad, Jaipur, Chandigarh
- **30-day trend chart** — National average price trends powered by Chart.js
- **City grid** — At-a-glance latest prices for all tracked cities
- **Dark-mode dashboard** — Biker-friendly, high-contrast UI optimized for readability
- **REST API** — JSON endpoints for latest prices, city history, and national trends
- **Auto-seed** — On first run, the database is populated automatically via a background scrape

## Tech Stack

| Layer      | Technology              |
| ---------- | ----------------------- |
| Runtime    | Node.js 24              |
| Framework  | Fastify 4               |
| Language   | TypeScript              |
| Database   | SQLite (better-sqlite3) |
| Scraping   | Cheerio + fetch         |
| Templating | EJS (server-rendered)   |
| Charts     | Chart.js (vanilla JS)   |
| Scheduling | node-cron               |
| Deployment | Docker / Vercel         |

## Getting Started

### Prerequisites

- **Node.js 24** (see `app/.nvmrc`)
- **npm**

### Local Development

```bash
# Navigate to the app directory
cd app

# Install dependencies
npm install

# Copy the environment file and adjust if needed
cp .env.example .env

# Start the dev server (hot-reload via tsx)
npm run dev
```

The dashboard will be available at **http://localhost:3000**.

### Docker

```bash
# Build and run with Docker Compose (from project root)
docker compose up --build
```

The container exposes port **3000** and persists data via volumes at `./backend/data` and `./backend/uploads`.

## Environment Variables

| Variable     | Default         | Description               |
| ------------ | --------------- | ------------------------- |
| `PORT`       | `3000`          | Server port               |
| `HOST`       | `localhost`     | Bind address              |
| `DB_PATH`    | `./data/app.db` | SQLite database file path |
| `UPLOAD_DIR` | `./uploads`     | Upload directory          |

## API Reference

All endpoints are prefixed with `/api/v1/prices`.

| Method | Endpoint                                    | Description                                  |
| ------ | ------------------------------------------- | -------------------------------------------- |
| `GET`  | `/api/v1/prices/latest`                     | Latest petrol + diesel prices for all cities |
| `GET`  | `/api/v1/prices/history?city=Delhi&days=30` | Price history for a specific city            |
| `GET`  | `/api/v1/prices/trend`                      | National 30-day average trend                |
| `POST` | `/api/v1/prices/scrape`                     | Manually trigger a scrape                    |

### Example

```bash
# Get latest prices
curl http://localhost:3000/api/v1/prices/latest

# Get 30-day history for Mumbai
curl "http://localhost:3000/api/v1/prices/history?city=Mumbai&days=30"
```

## Project Structure

```
app/
├── src/
│   ├── server.ts              # Entry point — migrations, cron, server start
│   ├── app.ts                 # Fastify app factory — plugins & route registration
│   ├── config.ts              # Runtime config (Vercel vs local detection)
│   ├── routes/
│   │   ├── prices.routes.ts   # /api/v1/prices/* endpoints
│   │   └── web.ts             # Serves the EJS dashboard at /
│   ├── services/
│   │   ├── fuel.service.ts    # SQLite reads/writes for fuel_prices
│   │   └── scraper.service.ts # Goodreturns scraper (cheerio)
│   ├── cron/
│   │   └── daily-scrape.ts    # Daily 08:00 IST cron job
│   ├── database/
│   │   ├── client.ts          # better-sqlite3 connection
│   │   └── migrations/        # SQL migration files
│   └── types/
│       └── models.ts          # TypeScript interfaces
├── views/
│   └── index.ejs              # Dashboard template
├── public/
│   ├── css/style.css          # Dark-mode styles
│   └── js/main.js             # Client-side fetch + Chart.js rendering
├── data/                      # SQLite database (gitignored)
├── Dockerfile
├── vercel.json
└── package.json
```

## Deployment

### Vercel

The app includes a `vercel.json` config that routes all requests through a serverless function. The database path automatically switches to `/tmp/petrol-prices/app.db` when running in a Vercel/Lambda environment.

### Docker

Use the provided `Dockerfile` and `docker-compose.yml` for self-hosted deployments. Data is persisted via Docker volumes.

## License

This project is unlicensed — use it however you like.
