
# EventGrid — Event Ticket Booking System

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/abhiii777/eventgrid?utm_source=readme&utm_medium=badge)

EventGrid is a full-stack Event Ticket Booking System built with **React (Vite + Tailwind CSS)**, **Express.js**, and **PostgreSQL + Drizzle ORM**, following **Test-Driven Development (Red-Green-Refactor)** practices.

## Features

- **Authentication & RBAC:** User registration and login with `bcryptjs` password hashing and JWT bearer tokens (`user` and `admin` roles).
- **Event Discovery & Search:** View all upcoming events ordered chronologically, and filter by name, venue, category, date range, and price range.
- **Ticket Booking & Cancellation:** Atomic PostgreSQL transactions for booking tickets (validating whole-number counts, seat availability, and upcoming event dates) and owner-only pre-event cancellation with automatic seat restoration.
- **Admin Management:** Create, update, and delete events (enforcing unique event codes), plus add seat capacity to existing events.
- **Responsive SPA:** Modern React + Tailwind CSS interface with dedicated views for Events, My Bookings, and Admin Management.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Lucide Icons
- **Backend:** Node.js, Express.js, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Database:** PostgreSQL 18 (Docker) + Drizzle ORM (`drizzle-orm`, `drizzle-kit`, `pg`)
- **Testing:** Vitest + Supertest + `@vitest/coverage-v8`

## Architecture

[![EventGrid architecture diagram](docs/architecture.png)](docs/architecture.png)

Interactive version: [gitdiagram.com/abhiii777/eventgrid](https://gitdiagram.com/abhiii777/eventgrid). Diagram source: [`docs/architecture.mmd`](docs/architecture.mmd).

---

## Local Setup & Running

### Prerequisites

- Node.js (v20+ recommended)
- Docker Desktop (or Docker Engine with Docker Compose)

### 1. Database Setup (Docker)

PostgreSQL runs in a container and is exposed on host port `5433` so it does not collide with a local Postgres on `5432`:

```bash
docker compose up -d db
```

On first start the container creates two databases:

- `eventgrid` — application data
- `eventgrid_test` — isolated database for the Vitest suite

Data is stored in the named volume `eventgrid-pgdata`. To wipe the database and start fresh:

```bash
docker compose down -v
```

Useful container commands:

```bash
docker compose ps          # Container status
docker compose logs -f db  # Follow Postgres logs
```

To use a different host port, set `POSTGRES_PORT` for Compose and update `DATABASE_URL` / `TEST_DATABASE_URL` in `backend/.env` to match.

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# The defaults match docker-compose.yml (postgres/postgres @ 127.0.0.1:5433)
npm install
npm run db:migrate   # Apply Drizzle migrations
npm run db:seed      # Optional: seeds demo admin/user accounts and sample events
npm run dev          # Starts Express API on http://localhost:5001
```

Demo accounts created by `npm run db:seed`:

- **User:** `alex@eventgrid.io` / `user123`
- **Admin:** `admin@eventgrid.io` / `admin123`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev       # Starts Vite dev server on http://localhost:5173 (proxies /api -> :5001)
```

### 4. Running Tests

```bash
cd backend
npm test              # Run all integration tests
npm run test:coverage # Run tests with V8 coverage report
```

## Test Report

The backend is covered by integration tests that exercise the real Express app
against a dedicated PostgreSQL test database (`eventgrid_test`).

```text
Test Files  3 passed (3)
     Tests  24 passed (24)
  Duration  8.71s
```

| Suite                      | Tests | Result     | Focus                                                                    |
| -------------------------- | ----- | ---------- | ------------------------------------------------------------------------ |
| `tests/auth.test.js`     | 7     | 7/7 passed | Registration, duplicate email, input validation, login                   |
| `tests/events.test.js`   | 8     | 8/8 passed | Admin CRUD, unique event codes, upcoming listing, multi-criteria search  |
| `tests/bookings.test.js` | 9     | 9/9 passed | Booking, seat additions, past-event guard, booking history, cancellation |

**Coverage by layer** (`@vitest/coverage-v8`):

| Layer                             | Statements / Lines |
| --------------------------------- | ------------------ |
| Services                          | 94.14%             |
| Routes                            | 94.78%             |
| Middleware                        | 93.54%             |
| Overall (incl. config, seed, CLI) | 82.16%             |

Full details are in [`TEST_REPORT.md`](TEST_REPORT.md). Run the suite yourself with
`cd backend && npm test` (or `npm run test:coverage`).

---

## API Endpoints

| Method     | Endpoint                      | Access    | Description                                                                                               |
| ---------- | ----------------------------- | --------- | --------------------------------------------------------------------------------------------------------- |
| `POST`   | `/api/auth/register`        | Public    | Register a new account                                                                                    |
| `POST`   | `/api/auth/login`           | Public    | Log in and receive a JWT                                                                                  |
| `GET`    | `/api/events`               | Protected | List all upcoming events                                                                                  |
| `GET`    | `/api/events/search`        | Protected | Filter events (`name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`) |
| `POST`   | `/api/events`               | Admin     | Create a new event (unique `eventCode`)                                                                 |
| `PUT`    | `/api/events/:id`           | Admin     | Update event details                                                                                      |
| `DELETE` | `/api/events/:id`           | Admin     | Delete an event                                                                                           |
| `POST`   | `/api/events/:id/book`      | Protected | Book tickets (`{ "tickets": 2 }`)                                                                       |
| `POST`   | `/api/events/:id/add-seats` | Admin     | Add seats (`{ "seats": 50 }`)                                                                           |
| `GET`    | `/api/bookings/me`          | Protected | List logged-in user's bookings                                                                            |
| `POST`   | `/api/bookings/:id/cancel`  | Protected | Cancel own booking before event starts                                                                    |

---

## Screenshots

![1797149665914](image/README/1797149665914.png)

![1797149486014](image/README/1797149486014.png)

![1797149497293](image/README/1797149497293.png)

![1797149506703](image/README/1797149506703.png)

![1797149514947](image/README/1797149514947.png)

![1797149527648](image/README/1797149527648.png)

![1797149605414](image/README/1797149605414.png)

---

## My AI Usage

### AI Tools Used

- **Antigravity (Gemini):** Used as an interactive coding and architecture assistant throughout the project lifecycle.
- **Opencode (DeepSeek):** Used for generating test cases to validate functionality, identify edge cases, and improve test coverage.

### How AI Was Used

- **Project Scaffolding & Database Design:** Used to scaffold the Express.js + Drizzle ORM backend structure, PostgreSQL schema (`users`, `events`, `bookings`), and Vite + React + Tailwind CSS frontend setup.
- **Test-Driven Development (TDD):** Used to draft comprehensive Vitest + Supertest integration tests first (Red phase) before implementing the service and route layers (Green phase) for Auth, Events, and Bookings.
- **Frontend UI Implementation:** Used to build the responsive React components (`EventsPage`, `MyBookingsPage`, `AdminPage`, `AuthPage`, and `Navbar`) wired to the backend API.
- **Debugging & Environment Setup:** Used to diagnose PostgreSQL local connection settings and non-interactive Vite scaffolding.

### Reflection on Workflow Impact

Using an AI assistant in a structured Red-Green-Refactor loop accelerated boilerplate creation and allowed more focus on enforcing business rules (atomic seat reservations, unique event codes, past-event guards, and owner-only cancellations). Every generated test and endpoint was verified directly against a live PostgreSQL test database.
