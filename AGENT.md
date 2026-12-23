# Agent.md

This file provides guidance to AI coding agents working with this repository.

## Project Overview

A Node.js RESTful API that ingests daily stock quote data from the Papua New Guinea Exchange (PNGX) and serves it via HTTP endpoints.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  Cron Job (8:30 AM daily)                                       │
│  └─> Fetch CSV from https://www.pngx.com.pg/data/symbol.csv         │
│  └─> Parse CSV rows                                             │
│  └─> Upsert into MongoDB (time-series collection)               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  REST API (Express)                                             │
│  └─> Query MongoDB by symbol + date range                       │
│  └─> Return JSON to client                                      │
└─────────────────────────────────────────────────────────────────┘
```

### Key Components

| Layer              | Responsibility                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------ |
| **Cron Scheduler** | Triggers daily ingestion at 08:30 (server local time / configurable TZ)                          |
| **CSV Fetcher**    | Downloads raw CSV from `https://www.pngx.com.pg/data/symbol.csv`                                 |
| **CSV Parser**     | Transforms raw CSV rows into structured quote documents                                          |
| **MongoDB Store**  | Persists quotes in a **time-series collection** (`stock_quotes`) keyed on `symbol` + `timestamp` |
| **REST API**       | Exposes read endpoints filtered by symbol and date                                               |

## Directory Structure (expected)

```
src/
├── index.js              # App entry — starts server & cron
├── config/
│   └── db.js             # MongoDB connection
├── cron/
│   └── ingestQuotes.js   # Cron job: fetch → parse → store
├── services/
│   ├── pngxClient.js     # HTTP fetch of symbol.csv
│   ├── csvParser.js      # CSV → quote objects
│   └── quoteService.js   # DB read/write operations
├── models/
│   └── Quote.js          # Mongoose schema (time-series)
├── routes/
│   └── quotes.js         # /api/quotes endpoints
└── middleware/
    └── errorHandler.js
```

## Data Model

MongoDB **time-series collection** named `stock_quotes`:

```js
{
  symbol: "BSP",           // string, indexed
  timestamp: ISODate(...), // time field
  open: Number,
  high: Number,
  low: Number,
  close: Number,
  volume: Number,
  // metaField: symbol, timeField: timestamp
}
```

Create the collection explicitly on startup (time-series options cannot be changed later):

```js
db.createCollection("stock_quotes", {
  timeseries: {
    timeField: "timestamp",
    metaField: "symbol",
    granularity: "hours",
  },
  expireAfterSeconds: 60 * 60 * 24 * 365 * 5, // optional 5yr retention
});
```

## API Endpoints

| Method | Path                         | Query Params            | Description                            |
| ------ | ---------------------------- | ----------------------- | -------------------------------------- |
| GET    | `/api/quotes/:symbol`        | `from`, `to` (ISO date) | Quotes for a symbol within date range  |
| GET    | `/api/quotes/:symbol/latest` | —                       | Most recent quote for symbol           |
| GET    | `/api/quotes`                | `symbol`, `from`, `to`  | Multi-symbol query                     |
| GET    | `/api/symbols`               | —                       | Distinct list of available symbols     |
| POST   | `/api/admin/ingest`          | —                       | Manually trigger ingestion (protected) |
| GET    | `/health`                    | —                       | Health check                           |

**Date format:** `YYYY-MM-DD` (inclusive). Defaults: `from` = 30 days ago, `to` = today.

## Environment Variables

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/pngx
PNGX_CSV_URL=https://www.pngx.com.pg/data/symbol.csv
CRON_SCHEDULE="30 8 * * *"
CRON_TIMEZONE=Pacific/Port_Moresby
ADMIN_API_KEY=change-me
```

## Common Commands

```bash
npm run dev          # Start with nodemon
npm start            # Production start
npm test             # Run test suite
npm run lint         # ESLint
npm run ingest       # Run ingestion once (manual, for debugging)
```

## Coding Conventions

- **Module system:** CommonJS (`require`) unless the project migrates to ESM.
- **Async:** Use `async/await`; never leave floating promises.
- **Errors:** Throw typed errors; let `errorHandler` middleware format responses.
- **Logging:** Use `pino` (or `winston`). Never `console.log` in production paths.
- **Config:** All secrets/env via `config/index.js` — no `process.env` scattered in code.
- **Validation:** Validate `:symbol` and date query params with `zod` or `joi` before DB access.
- **Date handling:** Store as UTC `Date`; parse incoming dates as UTC midnight; format output as ISO 8601.

## Cron Job Rules

- Runs **once daily at 08:30** (`CRON_SCHEDULE="30 8 * * *"`).
- Use `node-cron` with `timezone: process.env.CRON_TIMEZONE`.
- **Idempotent:** ingestion upserts by `(symbol, timestamp)` so re-runs never duplicate.
- **Failure handling:** retry CSV fetch 3× with exponential backoff; log failures; never crash the process.
- **Guard:** use a lock/flag to prevent overlapping runs.
- Trigger the same function from `POST /api/admin/ingest` for manual backfills.

## Ingest Pipeline Rules

1. **Fetch** `PNGX_CSV_URL` with a timeout (10s) and `User-Agent` header.
2. **Validate** response is 200 + non-empty body.
3. **Parse** CSV → `{ symbol, date, open, high, low, close, volume }[]`.
4. **Normalize** symbols (uppercase, trim) and dates (UTC midnight).
5. **Skip** malformed rows — log a warning with row index, do not abort the batch.
6. **Bulk upsert** with `bulkWrite` using `updateOne` + `upsert: true` on `{ symbol, timestamp }`.
7. **Log summary:** rows fetched / upserted / skipped / errors.

## Testing Guidance

- Mock the PNGX fetch with `nock` or MSW — never hit the real endpoint in tests.
- Use `mongodb-memory-server` for integration tests.
- Cover: CSV parser edge cases (empty fields, bad dates), upsert idempotency, date-range filtering, invalid query params → 400.

## Security

- `POST /api/admin/ingest` requires `x-api-key: $ADMIN_API_KEY`.
- Rate-limit public endpoints (e.g. `express-rate-limit`, 100 req/min/IP).
- Sanitize `symbol` param (allow `[A-Z0-9._-]+` only) before DB queries.
- Never log raw API keys or full CSV bodies.

## What NOT To Do

- ❌ Don't create the time-series collection implicitly on first insert — create it explicitly in startup/bootstrap.
- ❌ Don't store quotes in a regular collection; time-series is required for date-range performance.
- ❌ Don't block the event loop — parse large CSVs with streaming (`csv-parse` stream) if row count grows.
- ❌ Don't hardcode the PNGX URL — always read from env.
- ❌ Don't remove or rename fields in the existing document shape without a migration plan.

## Agent Checklist (before completing a task)

- [ ] Does it match the cron → fetch → parse → MongoDB → API flow?
- [ ] Are new env vars documented above?
- [ ] Does ingestion stay idempotent?
- [ ] Are query params validated with proper 400 responses?
- [ ] Are dates handled in UTC end-to-end?
- [ ] Are tests passing (`npm test`) and lint clean (`npm run lint`)?
