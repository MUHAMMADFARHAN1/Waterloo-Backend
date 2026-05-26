# Cafe WatSPEED API

A NestJS backend for the **Cafe WatSPEED** platform — a coffee ordering and table reservation system.

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** NestJS v11
- **Validation:** class-validator + class-transformer
- **Security:** bcrypt (password hashing)
- **API Docs:** Swagger (via @nestjs/swagger)
- **Templating:** Handlebars (hbs)
- **Real-time:** Socket.io (WebSocket gateway)
- **Testing:** Jest v30 + Supertest, Playwright

## Prerequisites

- Node.js >= 22
- npm >= 10
- PostgreSQL >= 16
- [Cash Register](../cash-register) service running on port 3001 (required for store status)

## Database Setup

Install [PostgreSQL](https://www.postgresql.org/download/) and ensure `psql` is in your PATH. All commands below are run from the `cafe-watspeed` folder (you'll be prompted for your `postgres` password each time).

Two databases are used — one for development, one for tests — so tests never touch your dev data:

| Database              | Used by                                      |
| --------------------- | -------------------------------------------- |
| `cafe_watspeed`       | `npm run start:dev`                          |
| `cafe_watspeed_test`  | `npm run test:e2e`, `npm run test:playwright` |

### First-time setup

```bash
# Create both databases (one-time only)
psql -U postgres -h localhost -p 5432 -f sql/create-database.sql
psql -U postgres -h localhost -p 5432 -c "CREATE DATABASE cafe_watspeed_test;"

# Create tables and load seed data into both
psql -U postgres -h localhost -p 5432 -d cafe_watspeed      -f sql/create-tables.sql
psql -U postgres -h localhost -p 5432 -d cafe_watspeed      -f sql/seed-data.sql

psql -U postgres -h localhost -p 5432 -d cafe_watspeed_test -f sql/create-tables.sql
psql -U postgres -h localhost -p 5432 -d cafe_watspeed_test -f sql/seed-data.sql
```

> `create-tables.sql` already includes all current columns — no need to run migrations after a fresh setup.

### Resetting or refreshing data

Run this whenever `seed-data.sql` changes or you want a clean slate. The schema script drops and recreates all tables with the latest schema, so migrations are not needed afterwards.

```bash
psql -U postgres -h localhost -p 5432 -d cafe_watspeed      -f sql/create-tables.sql
psql -U postgres -h localhost -p 5432 -d cafe_watspeed      -f sql/seed-data.sql

psql -U postgres -h localhost -p 5432 -d cafe_watspeed_test -f sql/create-tables.sql
psql -U postgres -h localhost -p 5432 -d cafe_watspeed_test -f sql/seed-data.sql
```

## Database Migrations

When the schema changes without a full reset, run only the new migration scripts. Each is idempotent (`IF NOT EXISTS`) — safe to run more than once.

| Migration file                                    | What it does                                |
| ------------------------------------------------- | ------------------------------------------- |
| `sql/migrations/001_add_created_at_to_orders.sql` | Adds `created_at` column to `orders` table  |
| `sql/migrations/002_add_shop_id_to_orders.sql`    | Adds `shop_id` column to `orders` table     |

```bash
psql -U postgres -h localhost -p 5432 -d cafe_watspeed      -f sql/migrations/001_add_created_at_to_orders.sql
psql -U postgres -h localhost -p 5432 -d cafe_watspeed      -f sql/migrations/002_add_shop_id_to_orders.sql

psql -U postgres -h localhost -p 5432 -d cafe_watspeed_test -f sql/migrations/001_add_created_at_to_orders.sql
psql -U postgres -h localhost -p 5432 -d cafe_watspeed_test -f sql/migrations/002_add_shop_id_to_orders.sql
```

## Environment Variables

Copy the example file and fill in your PostgreSQL password:

```bash
cp .env.example .env
```

Then open `.env` and replace `your_password_here` with the password you set for the `postgres` user during PostgreSQL installation.

| Variable              | Default                              | Description                        |
| --------------------- | ------------------------------------ | ---------------------------------- |
| `PORT`                | `3000`                               | HTTP server port                   |
| `DB_HOST`             | `localhost`                          | PostgreSQL host                    |
| `DB_PORT`             | `5432`                               | PostgreSQL port                    |
| `DB_USERNAME`         | `postgres`                           | PostgreSQL username                |
| `DB_PASSWORD`         | —                                    | PostgreSQL password                |
| `DB_NAME`             | `cafe_watspeed`                      | PostgreSQL database name           |
| `CASH_REGISTER_URL`   | `http://localhost:3001/transactions` | Cash register API endpoint         |
| `POLLING_INTERVAL_MS` | `10000`                              | Store status polling interval (ms) |

## Getting Started

The cafe-watspeed backend depends on the cash register service for real-time store status. Start both services:

**1. Start the cash register** (port 3001) — from the repo root:

```bash
cd cash-register
npm install
npm start
```

**2. Start the cafe-watspeed server** (port 3000) — from the `cafe-watspeed` folder:

```bash
npm install
npm run start:dev
```

The API server runs on **http://localhost:3000** by default (configurable via `PORT` env variable).

## API Documentation

Swagger UI is available at **http://localhost:3000/api** when the server is running.

To test the APIs:

1. Start the server with `npm run start:dev`
2. Open **http://localhost:3000/api** in your browser
3. Expand any endpoint, click **Try it out**, fill in the request body, and click **Execute**

### REST Endpoints

| Method | Route                              | Description                                        |
| ------ | ---------------------------------- | -------------------------------------------------- |
| POST   | `/auth/register`                   | Register a new user                                |
| POST   | `/auth/sign-in`                    | Sign in                                            |
| POST   | `/auth/sign-out`                   | Sign out                                           |
| GET    | `/menu`                            | Get all menu items                                 |
| GET    | `/menu/download`                   | Download the café menu as a PDF                    |
| POST   | `/files/upload`                    | Upload an image file (jpg/jpeg/png/gif, max 2 MB)  |
| POST   | `/order`                           | Create a coffee order                              |
| GET    | `/order/export`                    | Export orders as Excel (.xlsx) — see details below |
| PATCH  | `/order/modify/:orderId`           | Modify an order                                    |
| PATCH  | `/order/postpone/:orderId`         | Postpone an order                                  |
| POST   | `/order/cancel/:orderId`           | Cancel an order                                    |
| POST   | `/reservations/reserve-table`      | Reserve a table                                    |
| POST   | `/reservations/cancel-table/:id`   | Cancel a reservation                               |

**Export endpoint query parameters:** `startDate` and `endDate` (required, `YYYY-MM-DD`); `shopId`, `productType`, `productSize` (optional filters). Returns one row per order item including cancelled orders. See Swagger UI at `/api` for full details.

### Pages

| Method | Route                   | Description                       |
| ------ | ----------------------- | --------------------------------- |
| GET    | `/`                     | Home page                         |
| GET    | `/franchise/calculator` | Franchise profit calculator       |
| GET    | `/store-status`         | Real-time café busyness indicator |

### WebSocket (Socket.io)

The store status page connects to the WebSocket gateway automatically. Clients can also connect directly:

| Event (emit)             | Payload               | Description                               |
| ------------------------ | --------------------- | ----------------------------------------- |
| `subscribeToStoreStatus` | `{ storeId: string }` | Subscribe to updates for a specific store |

| Event (listen)      | Payload                                                            | Description                                 |
| ------------------- | ------------------------------------------------------------------ | ------------------------------------------- |
| `storeStatusUpdate` | `{ storeId, status: 'quiet'\|'normal'\|'busy', transactionCount }` | Broadcast every polling cycle               |
| `storeStatusError`  | `{ storeId, error: string }`                                       | Broadcast when cash register is unreachable |

Store IDs match the shop's numeric database ID: shop 1 → `store_1`, shop 2 → `store_2`.

## Project Structure

```
cafe-watspeed/
├── sql/               # Database scripts (schema + seed data)
├── src/
│   ├── common/        # Shared decorators, DTOs, and types
│   ├── daos/          # Data Access Objects
│   ├── domain/        # Domain models and enums
│   ├── mappers/       # Entity ↔ Domain ↔ DTO mappers
│   ├── messages/      # Request and Response DTOs
│   ├── modules/       # NestJS modules
│   │   ├── auth/          # Authentication (sign-in, register, sign-out)
│   │   ├── file-upload/   # Image file upload
│   │   ├── franchise/     # Franchise profit calculator
│   │   ├── menu/          # Menu listing and PDF download
│   │   ├── order/         # Coffee order management
│   │   ├── reservations/  # Table reservation management
│   │   └── store-status/  # Real-time store busyness via WebSocket
│   ├── services/      # Business logic layer
│   ├── app.module.ts  # Root module
│   └── main.ts        # Application entry point
├── uploads/           # Uploaded image files (git-ignored)
├── views/             # Handlebars templates
│   └── partials/      # Reusable template partials (header, footer)
├── public/            # Static assets (CSS, JS)
├── test/              # End-to-end tests
│   └── playwright/    # Playwright browser E2E tests
└── openapi/           # OpenAPI spec files
```

## Running Tests

### Unit tests

Unit tests mock the database entirely and run against no real database.

```bash
# Run all unit tests
npm run test

# Run with coverage report
npm run test:cov
```

### End-to-end and Playwright tests

E2e and Playwright tests boot the real NestJS app against `cafe_watspeed_test` (see [Test database](#test-database-one-time-setup) above). Run the tests:

```bash
# End-to-end tests (API + WebSocket) — uses cafe_watspeed_test automatically
npm run test:e2e

# Playwright tests (Browser) — headless, uses cafe_watspeed_test automatically
npm run test:playwright

# Playwright tests in headed mode (visible browser)
npx dotenv -e .env.test -- playwright test --headed

# Playwright interactive test runner (UI)
npx dotenv -e .env.test -- playwright test --ui
```

> Playwright starts its own server on port **3002** (set in `.env.test`), so it runs independently of your dev server on port 3000 and the cash register on port 3001 — no need to stop anything. On first run, install browsers with `npx playwright install`.

### How test database isolation works

| Command                          | Database used        | Dev data safe? |
| -------------------------------- | -------------------- | -------------- |
| `npm run test`                   | none (mocked)        | ✅              |
| `npm run test:e2e`               | `cafe_watspeed_test` | ✅              |
| `npm run test:playwright`        | `cafe_watspeed_test` | ✅              |
| `npm run start:dev`              | `cafe_watspeed`      | ✅              |

The test commands load `.env.test` (committed to the repo) via `dotenv-cli`, which sets `DB_NAME=cafe_watspeed_test` before any process starts. CI uses the same database name via its own environment variables.

## Linting

```bash
npm run lint
```
