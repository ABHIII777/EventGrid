# EventGrid Backend Test Report

- **Runner:** Vitest v3.2.7 (`vitest run --coverage`)
- **Database:** PostgreSQL 18.3 (`eventgrid_test`)
- **Test Files:** 3 passed (3 total)
- **Test Cases:** 24 passed (24 total)
- **Duration:** 8.56s

## Test Suites

1. **`tests/auth.test.js`** — 7/7 passed
   - User registration with JWT issuance and password hash exclusion
   - Duplicate email rejection (`409`)
   - Input validation (`400`)
   - Login with valid/invalid credentials and missing fields
2. **`tests/events.test.js`** — 8/8 passed
   - Admin-only event creation (`201`) and non-admin rejection (`403`)
   - Unique `eventCode` enforcement on create & update (`409`)
   - Authentication requirement on `GET /api/events` (`401`)
   - Upcoming-only chronological listing
   - Multi-criteria search (`name`, `venue`, `category`, `minPrice`/`maxPrice`, `startDate`/`endDate`)
   - Admin-only event update and deletion (`404` on missing)
3. **`tests/bookings.test.js`** — 9/9 passed
   - Ticket booking with `totalPrice` calculation and atomic `seatsAvailable` decrement
   - Rejection of invalid ticket counts (`0`, negative, decimal, non-numeric, exceeding available) without modifying seats
   - Past-event booking rejection (`400`)
   - Admin-only `add-seats` and validation
   - `GET /api/bookings/me` scoped to logged-in user with joined event details
   - Owner-only pre-event cancellation with atomic seat restoration and double-cancellation prevention

## Coverage Summary (`@vitest/coverage-v8`)

- **Services (`backend/src/services/`):** 94.14% statements/lines (`authService.js`: 100%, `eventService.js`: 93.10%, `bookingService.js`: 92.15%)
- **Routes (`backend/src/routes/`):** 94.78% statements/lines
- **Middleware (`backend/src/middleware/`):** 93.54% statements/lines
- **Overall (including CLI/config/seed scripts):** 82.16% statements/lines
