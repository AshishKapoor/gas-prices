# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Weekend Rides is a biker-centric app for discovering nearby chai addas (tea spots) and planning bicycle rides. It consists of a SwiftUI iOS app and a Node.js/Fastify REST API backed by SQLite.

## Commands

### Backend (`/backend`)

```bash
npm run dev      # Start dev server with hot reload (tsx watch)
npm run build    # Compile TypeScript + copy migrations to dist/
npm start        # Run production build
```

No test or lint commands are configured.

### iOS

Build and run via Xcode. No npm scripts.

### Docker (local full-stack)

```bash
docker compose up   # Start backend + database
```

## Architecture

### Backend (`/backend/src/`)

- **`server.ts`** — Entry point; binds Fastify app to port
- **`app.ts`** — Fastify app factory; registers plugins and routes
- **`config.ts`** — Runtime-aware config: detects Vercel/Lambda vs. local and sets `DB_PATH` and `UPLOAD_DIR` accordingly (Vercel uses `/tmp/weekend-rides/`, local uses `./data/` and `./uploads/`)
- **`routes/`** — Thin route handlers; delegate to services
- **`services/`** — All business logic (venue, ride, review, checkin)
- **`database/client.ts`** — Synchronous SQLite connection via `better-sqlite3`; registers a custom `haversine()` function for geospatial distance queries
- **`database/migrations/`** — SQL migration files run in order on startup (`001_initial_schema.sql`, `002_seed_data.sql`)
- **`types/models.ts`** — Shared TypeScript interfaces (Venue, Ride, Review, CheckIn, etc.)

All API routes are versioned under `/api/v1`. Key route groups: `/api/v1/venues`, `/api/v1/rides`, `/api/v1/checkins`.

### iOS (`/ios/WeekendRides/`)

Feature-based folder structure:

- **`Core/Network/`** — `APIClient` with async/await + snake_case→camelCase key decoding; `APIEndpoint` enum defines all backend URLs
- **`Core/Location/`** — `LocationManager` wrapping Core Location
- **`Core/Theme/`** — `AppTheme` constants (dark mode first; `.preferredColorScheme(.dark)` applied globally)
- **`Features/`** — One subfolder per screen: Home (time-slider for recommendations), Explore (venue discovery), RidePlanner (route + elevation + weather), MyRides, Community, Profile

### Data

- SQLite database at `./data/app.db` (local) or `/tmp/weekend-rides/app.db` (Vercel)
- User-uploaded photos at `./uploads/` (local) or `/tmp/weekend-rides/uploads/` (Vercel)
- Five tables: `venues`, `venue_photos`, `rides`, `reviews`, `checkins`

## Environment Variables

See `/backend/.env.example`:

```
PORT=3000
DB_PATH=./data/app.db
UPLOAD_DIR=./uploads
HOST=0.0.0.0
```
