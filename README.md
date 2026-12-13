# Encore: Event Ticket Booking System

A full-stack web application to discover events, book tickets, and manage an event catalogue. Built for the Incubyte TDD kata.

**Live Demo:** [https://encore-event-booking-sepia.vercel.app](https://encore-event-booking-sepia.vercel.app/login)  
*(The backend runs on Render's free tier, so the first request after inactivity may take ~30–50 seconds to wake up.)*

## Demo Credentials

Seeded via `npm run seed`:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `ChangeMe123` |
| User | `user@example.com` | `UserPass123` |

## Features

**Visitors (signed in)**
- Split-screen auth flow with 3-slide auto-fading hero carousel and password strength feedback
- Featured event carousel and 4-column Discover grid with debounced search (300 ms), request cancellation, word-start prefix matching, and typo suggestions
- Category pills, city selector, date presets, dual-thumb price range slider, venue/availability filters, four sort orders, removable chips, and URL-persisted state
- Seat availability refreshed every 15 seconds and on tab focus
- Transactional ticket booking with live total, price-change confirmation, and `Idempotency-Key` duplicate-submission protection
- My Bookings (`Upcoming`, `Past`, `Cancelled`), horizontal QR/barcode ticket pass, PNG/PDF/ICS downloads, and Saved events

**Administrators**
- Create, edit (with optimistic revision conflict detection), and soft-delete events, add seats idempotently, and view sales overview stats

## Tech Stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, React Router, Tailwind CSS, Framer Motion, Vite |
| Backend | Node.js 22, Express 4, JWT, bcrypt |
| Database | MongoDB with Mongoose (replica-set transactions) |
| Tests | `node:test`, Supertest, `mongodb-memory-server`, Vitest |

## Getting Started

### Requirements
- Node.js 22 or newer
- MongoDB running as a **replica set** (required for transactions; MongoDB Atlas provides this by default).
  For local MongoDB: `mongod --replSet rs0 --dbpath ./data`, then `mongosh --eval "rs.initiate()"`, using `mongodb://127.0.0.1:27017/encore?replicaSet=rs0`.

### Backend
```bash
cd backend
npm install
cp .env.example .env    # update MONGODB_URI, JWT_SECRET, etc.
npm run seed            # creates admin@example.com, user@example.com, and 10 sample events
npm run dev             # http://localhost:5000
```

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default `5000`) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | At least 32 random characters |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `2h`) |
| `CLIENT_ORIGIN` | Allowed frontend origins, comma separated |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Seeded admin account |
| `USER_NAME`, `USER_EMAIL`, `USER_PASSWORD` | Seeded sample user account |

### Frontend
```bash
cd frontend
npm install
npm run dev             # http://localhost:5173 (proxies /api to port 5000)
```
Set `VITE_API_URL` in `frontend/.env` (or Vercel environment variables) when the API is hosted separately.

## Tests & Test Report

```bash
cd backend && npm test          # 76 unit + integration tests (95.73% line coverage via npm run test:coverage)
cd frontend && npm test         # 22 Vitest unit tests
```
See [TEST_REPORT.md](TEST_REPORT.md) for full results, coverage breakdown, and verified business rules.

## API

All `/api/events`, `/api/bookings`, and `/api/admin` routes require `Authorization: Bearer <token>`.

| Method | Route | Access | Notes |
| --- | --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | Public | |
| GET | `/api/auth/me` | User | |
| GET | `/api/events`, `/api/events/search` | User | `q, category, city, venue, from, to, minPrice, maxPrice, available, sort, page, limit` |
| GET | `/api/events/:id`, `/api/events/venues`, `/api/events/saved` | User | |
| PUT, DELETE | `/api/events/:id/save` | User | |
| POST / PUT / DELETE | `/api/events`, `/api/events/:id` | Admin | `revision` prevents conflicting edits; delete blocked if confirmed bookings exist |
| POST | `/api/events/:id/add-seats` | Admin | `{ "seats": 50 }` |
| POST | `/api/events/:id/book` | User | `{ "tickets": 2 }`, optional `expectedPrice`, `Idempotency-Key` |
| GET | `/api/bookings/me`, `/api/bookings/:id`, `/api/bookings/key/:key` | Owner | `tab, sort, category, page` |
| POST | `/api/bookings/:id/cancel` | Owner | |
| GET | `/api/admin/stats` | Admin | |

Errors follow one shape: `{ "error": { "code", "message", "fields" } }`.

## Design Decisions

- **No overselling:** Seats are deducted by one conditional atomic update inside a Mongoose transaction alongside booking creation.
- **Idempotency:** A unique index on `(user, idempotencyKey)` ensures retried bookings return the existing booking instead of duplicating it.
- **Money & snapshots:** Prices are stored in integer paise; each booking stores a snapshot so later event edits never alter past totals.
- **Time & roles:** Stored in UTC and displayed/filtered in `Asia/Kolkata`; roles are checked from the database on every request.

## Screenshots

| Login | Events |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Events](docs/screenshots/events.png) |

| Event detail | Booking |
| --- | --- |
| ![Event detail](docs/screenshots/event-detail.png) | ![Booking](docs/screenshots/booking.png) |

| Ticket | Admin |
| --- | --- |
| ![Ticket](docs/screenshots/ticket.png) | ![Admin](docs/screenshots/admin.png) |

## My AI Usage

**Tools:** Claude (Anthropic), Gemini 4 Hydrogen (Antigravity IDE).

**How I used them:**
- **Claude:** Generated the initial backend, frontend, tests, and README from the assessment PDF, edge-case list, and design reference (without running the code).
- **Gemini 4 Hydrogen (Antigravity IDE):** Used to run and seed the app locally, match the UI across Auth, Discover, Filters, Booking confirmation, and Ticket views, smooth animations/carousels, fix word-prefix search matching, write `TEST_REPORT.md`, configure `.gitignore`, and prepare Vercel/Render deployment.

**What I did myself:** Configured `.env`, MongoDB Atlas, Vercel, and Render, supplied the design references and images in `frontend/public/Images/`, tested every user/admin flow locally and live, and reviewed diffs and test results.

**Reflection:** AI produced a strong starting point quickly, but the initial code was untested and unexecuted. Running the app and test suites locally and in production caught real issues—like Tailwind CSS build errors, carousel crossfade flicker, scroll blur lag, noisy 2-character search matches, and Render proxy/CORS configuration—that needed iterative verification and fixes.
