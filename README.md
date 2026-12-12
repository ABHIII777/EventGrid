# EventGrid — Event Ticket Booking System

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
- **Database:** PostgreSQL + Drizzle ORM (`drizzle-orm`, `drizzle-kit`, `pg`)
- **Testing:** Vitest + Supertest + `@vitest/coverage-v8`

---

## Local Setup & Running

### Prerequisites
- Node.js (v20+ recommended)
- PostgreSQL running locally (e.g., `127.0.0.1:5432`)

### 1. Database Setup
Create the development and test databases in PostgreSQL:
```bash
psql -h 127.0.0.1 -d postgres -c "CREATE DATABASE eventgrid;"
psql -h 127.0.0.1 -d postgres -c "CREATE DATABASE eventgrid_test;"
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Update DATABASE_URL, TEST_DATABASE_URL, and JWT_SECRET in .env if needed
npm install
npm run db:push
npm run db:seed   # Optional: seeds demo admin/user accounts and sample events
npm run dev       # Starts Express API on http://localhost:5001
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

---

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new account |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT |
| `GET` | `/api/events` | Protected | List all upcoming events |
| `GET` | `/api/events/search` | Protected | Filter events (`name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`) |
| `POST` | `/api/events` | Admin | Create a new event (unique `eventCode`) |
| `PUT` | `/api/events/:id` | Admin | Update event details |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/book` | Protected | Book tickets (`{ "tickets": 2 }`) |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seats (`{ "seats": 50 }`) |
| `GET` | `/api/bookings/me` | Protected | List logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Protected | Cancel own booking before event starts |

---

## Screenshots

> Add screenshots of the running application (Events Dashboard, Booking Modal, My Bookings, and Admin Panel) here before final submission.

---

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini):** Used as an interactive coding and architecture assistant throughout the project lifecycle.

### How AI Was Used
- **Project Scaffolding & Database Design:** Used to scaffold the Express.js + Drizzle ORM backend structure, PostgreSQL schema (`users`, `events`, `bookings`), and Vite + React + Tailwind CSS frontend setup.
- **Test-Driven Development (TDD):** Used to draft comprehensive Vitest + Supertest integration tests first (Red phase) before implementing the service and route layers (Green phase) for Auth, Events, and Bookings.
- **Frontend UI Implementation:** Used to build the responsive React components (`EventsPage`, `MyBookingsPage`, `AdminPage`, `AuthPage`, and `Navbar`) wired to the backend API.
- **Debugging & Environment Setup:** Used to diagnose PostgreSQL local connection settings and non-interactive Vite scaffolding.

### Reflection on Workflow Impact
Using an AI assistant in a structured Red-Green-Refactor loop accelerated boilerplate creation and allowed more focus on enforcing business rules (atomic seat reservations, unique event codes, past-event guards, and owner-only cancellations). Every generated test and endpoint was verified directly against a live PostgreSQL test database.
