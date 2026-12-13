# Encore: Event Ticket Booking System

A full-stack web application to discover events, book tickets and manage an event catalogue. Built for the Incubyte TDD kata.

## Features

**Visitors (signed in)**
- Debounced search (300 ms) with request cancellation, multi-keyword matching and typo suggestions
- Category, venue, date, price and availability filters, four sort orders, removable chips, state kept in the URL
- Seat availability refreshed every 10 to 15 seconds and when the tab regains focus
- Booking with live total, price-change confirmation and duplicate-submission protection
- My Bookings (Upcoming, Past, Cancelled), ticket with QR code, PNG and PDF download, calendar file
- Saved events

**Administrators**
- Create, edit and soft-delete events, add seats, sales overview

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, React Router, Tailwind CSS, Framer Motion, Vite |
| Backend | Node.js 22, Express 4, JWT, bcrypt |
| Database | MongoDB with Mongoose (transactions) |
| Tests | node:test, Supertest, mongodb-memory-server, Vitest |

## Project structure

```
backend/
  src/{config,models,validators,services,controllers,routes,middleware,utils,scripts}
  tests/{unit,integration}
frontend/
  src/{api,context,hooks,utils,pages,components/{layout,common,events,bookings,admin}}
  tests/
docs/screenshots/
prompts/
```

## Getting started

### Requirements
- Node.js 22 or newer
- MongoDB running as a **replica set** (required for transactions). A free MongoDB Atlas cluster already is one.
  For a local server: `mongod --replSet rs0 --dbpath ./data` then `mongosh --eval "rs.initiate()"`,
  and use `mongodb://127.0.0.1:27017/encore?replicaSet=rs0`.

### Backend
```bash
cd backend
npm install
cp .env.example .env    # then edit the values
npm run seed            # creates the admin account and sample events
npm run dev             # http://localhost:5000
```

| Variable | Purpose |
| --- | --- |
| `PORT` | API port |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | At least 32 random characters. Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | Token lifetime, for example `2h` |
| `CLIENT_ORIGIN` | Allowed frontend origins, comma separated |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin account created by the seed script |

### Frontend
```bash
cd frontend
npm install
npm run dev             # http://localhost:5173
```
The development server proxies `/api` to port 5000. Set `VITE_API_URL` when the API is hosted elsewhere.

## Tests and test report

```bash
cd backend && npm run test:report    # writes backend/test-report.txt
cd frontend && npm run test:report   # writes frontend/test-report.txt
```
- Detailed results are recorded in [TEST_REPORT.md](TEST_REPORT.md) (76 backend tests + 22 frontend tests passing, 95.73% backend line coverage).
- The first backend run downloads a MongoDB binary, so it needs an internet connection.

## API

All `/api/events` and `/api/bookings` routes require `Authorization: Bearer <token>`.

| Method | Route | Access | Notes |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | |
| POST | `/api/auth/login` | Public | |
| GET | `/api/auth/me` | User | |
| GET | `/api/events` | User | Upcoming events, paginated |
| GET | `/api/events/search` | User | `q, category, venue, from, to, minPrice, maxPrice, available, sort, page, limit` |
| GET | `/api/events/:id` | User | |
| POST | `/api/events` | Admin | |
| PUT | `/api/events/:id` | Admin | Send `revision` to detect conflicting edits |
| DELETE | `/api/events/:id` | Admin | Blocked while confirmed bookings exist |
| POST | `/api/events/:id/add-seats` | Admin | `{ "seats": 50 }` |
| POST | `/api/events/:id/book` | User | `{ "tickets": 2 }`, optional `expectedPrice`, `Idempotency-Key` header |
| GET | `/api/events/venues`, `/api/events/saved` | User | |
| PUT, DELETE | `/api/events/:id/save` | User | |
| GET | `/api/bookings/me` | User | `tab, sort, category, page` |
| GET | `/api/bookings/:id`, `/api/bookings/key/:key` | Owner | |
| POST | `/api/bookings/:id/cancel` | Owner | |
| GET | `/api/admin/stats` | Admin | |

Errors share one shape: `{ "error": { "code", "message", "fields" } }`.

## Design decisions

- **No overselling:** seats are deducted by one conditional update inside a transaction that also creates the booking.
- **Idempotency:** a unique index on user and request key means a retried booking is returned, not repeated.
- **Money:** stored as integer paise. Each booking keeps the price paid.
- **Time:** stored in UTC, shown and filtered in Asia/Kolkata. The server clock decides what has started.
- **Deletion:** soft delete, so booking history survives. Event codes stay reserved.
- **Roles:** the role is read from the database on every request and cannot be set at registration.

## Known limitations

- The token is kept in `localStorage`. An httpOnly cookie with CSRF protection would be a stronger choice for production.
- Availability uses polling rather than WebSockets.
- Typo suggestions cover small spelling mistakes only.
- Payments are not part of this project.

## Screenshots

| Events | Event detail |
| --- | --- |
| ![Events](docs/screenshots/events.png) | ![Event detail](docs/screenshots/event-detail.png) |

| Ticket | Admin |
| --- | --- |
| ![Ticket](docs/screenshots/ticket.png) | ![Admin](docs/screenshots/admin.png) |

## My AI Usage

**Tools:** Claude (Anthropic), Gemini 4 Hydrogen (Antigravity IDE).

**How I used them:**
- **Claude:** Generated the initial backend, frontend, tests, and README from the assessment PDF, edge-case list, and design reference (without running the code).
- **Gemini 4 Hydrogen (Antigravity IDE):** Used to run and seed the app locally, match the UI across Auth, Discover, Filters, Booking confirmation, and Ticket views, smooth animations/carousels, fix word-prefix search matching, write `TEST_REPORT.md`, and configure `.gitignore`.

**What I did myself:** Configured `.env` and MongoDB Atlas, supplied the design references and images in `frontend/public/Images/`, tested every user/admin flow in the browser, and reviewed diffs and test results.

**Reflection:** AI produced a strong starting point quickly, but the initial code was untested and unexecuted. Running the app and test suites locally caught real issues—like Tailwind CSS build errors, carousel crossfade flicker, scroll blur lag, and noisy 2-character search matches—that needed iterative verification and fixes.
