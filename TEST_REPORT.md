# Automated Test Report — Encore Event Ticket Booking System

**Date:** 2026-12-13  
**Runtime:** Node.js `v22.17.1`

---

## Summary

| Scope | Total Tests | Passed | Failed | Skipped | Status |
| --- | ---: | ---: | ---: | ---: | --- |
| Backend (`backend/`) | 76 | 76 | 0 | 0 | Passed |
| Frontend (`frontend/`) | 22 | 22 | 0 | 0 | Passed |
| **Combined Total** | **98** | **98** | **0** | **0** | **Passed** |

- **Frontend Production Build (`npm run build`):** Passed (`2282 modules transformed`, built in `14.65s`).

---

## Testing Commands

### Backend
```bash
cd backend
npm test
```
Coverage run:
```bash
cd backend
npm run test:coverage
```

### Frontend
```bash
cd ../frontend
npm test
npm run build
```

---

## Testing Tools Used

- **Backend:**
  - `node:test` (Node.js built-in test runner with `--test-concurrency=1` and `--experimental-test-coverage`)
  - `node:assert/strict`
  - `supertest` (`^7.0.0`) for HTTP API assertions
  - `mongodb-memory-server` (`^10.1.3`) for isolated replica-set MongoDB transactions
- **Frontend:**
  - `vitest` (`v2.1.9`) for unit tests
  - `vite` (`v6.4.6`) for production bundle verification (`vite build`)

---

## Test Breakdown by Suite

### Backend (`76 / 76` passed, `21.97s`)

| Suite | Tests | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| `authentication` (`tests/integration/auth.test.js`) | 5 | 5 | 0 | 0 |
| `booking` (`tests/integration/bookings.test.js`) | 13 | 13 | 0 | 0 |
| `cancellation` (`tests/integration/bookings.test.js`) | 3 | 3 | 0 | 0 |
| `event management` (`tests/integration/events.test.js`) | 9 | 9 | 0 | 0 |
| `search` (`tests/integration/events.test.js`) | 5 | 5 | 0 | 0 |
| `search helpers` (`tests/unit/search.test.js`) | 7 | 7 | 0 | 0 |
| `registration` (`tests/unit/validators.test.js`) | 8 | 8 | 0 | 0 |
| `event validation` (`tests/unit/validators.test.js`) | 13 | 13 | 0 | 0 |
| `ticket and seat counts` (`tests/unit/validators.test.js`) | 8 | 8 | 0 | 0 |
| `event query` (`tests/unit/validators.test.js`) | 5 | 5 | 0 | 0 |

### Frontend (`22 / 22` passed, `2.66s`)

| Suite | Tests | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| `tests/utils.test.js` (`money`, `seats`, `dates`, `forms and filters`, `event images`) | 22 | 22 | 0 | 0 |

---

## Test Coverage

### Backend Coverage (`npm run test:coverage`)

- **All files:** **95.73%** lines | **88.08%** branches | **91.55%** functions

| File | Line % | Branch % | Funcs % | Uncovered Lines |
| --- | ---: | ---: | ---: | --- |
| `src/app.js` | 100.00 | 100.00 | 50.00 | — |
| `src/config/constants.js` | 100.00 | 100.00 | 100.00 | — |
| `src/config/db.js` | 100.00 | 100.00 | 100.00 | — |
| `src/config/env.js` | 100.00 | 33.33 | 100.00 | — |
| `src/controllers/authController.js` | 93.33 | 80.00 | 66.67 | 14 |
| `src/controllers/bookingController.js` | 93.75 | 83.33 | 60.00 | 23, 31 |
| `src/controllers/eventController.js` | 81.93 | 90.48 | 71.43 | 22-23, 44, 65-71, 75-77, 81-82 |
| `src/middleware/auth.js` | 100.00 | 90.91 | 100.00 | — |
| `src/middleware/errorHandler.js` | 87.50 | 71.43 | 50.00 | 12-13 |
| `src/middleware/rateLimiters.js` | 100.00 | 100.00 | 100.00 | — |
| `src/middleware/validateId.js` | 100.00 | 66.67 | 100.00 | — |
| `src/models/Booking.js` | 100.00 | 100.00 | 100.00 | — |
| `src/models/Event.js` | 100.00 | 100.00 | 100.00 | — |
| `src/models/User.js` | 100.00 | 100.00 | 100.00 | — |
| `src/routes/authRoutes.js` | 100.00 | 100.00 | 100.00 | — |
| `src/routes/bookingRoutes.js` | 100.00 | 100.00 | 100.00 | — |
| `src/routes/eventRoutes.js` | 100.00 | 100.00 | 100.00 | — |
| `src/services/authService.js` | 89.19 | 76.92 | 100.00 | 27-29, 36 |
| `src/services/bookingService.js` | 95.81 | 79.59 | 73.33 | 29-30, 47, 116-119 |
| `src/services/eventService.js` | 92.05 | 83.33 | 86.67 | 43-44, 47-48, 62-64, 100-102, 149-150 |
| `src/services/statsService.js` | 20.83 | 100.00 | 0.00 | 6-24 |
| `src/utils/asyncHandler.js` | 100.00 | 100.00 | 100.00 | — |
| `src/utils/errors.js` | 100.00 | 100.00 | 66.67 | — |
| `src/utils/money.js` | 100.00 | 100.00 | 100.00 | — |
| `src/utils/presenters.js` | 100.00 | 66.67 | 100.00 | — |
| `src/utils/search.js` | 100.00 | 96.15 | 92.86 | — |
| `src/validators/authValidator.js` | 100.00 | 85.00 | 100.00 | — |
| `src/validators/common.js` | 100.00 | 100.00 | 100.00 | — |
| `src/validators/eventValidator.js` | 97.44 | 84.62 | 100.00 | 26-27 |
| `src/validators/queryValidator.js` | 94.29 | 84.31 | 100.00 | 26-28, 37-39 |

### Frontend Coverage
- Coverage reporting is not configured in `frontend/package.json` (`vitest run` executes unit tests without a coverage provider).
- Production build verification (`npm run build`) succeeded cleanly.

---

## Important Business Rules Tested

1. **Authentication & Authorization**
   - Passwords are hashed with bcrypt and never stored in plaintext.
   - Client-supplied `role` fields are ignored during registration (`role` always defaults to `user`).
   - Duplicate emails are rejected regardless of capitalization (`409`).
   - Unknown email and invalid password return identical `401` error payloads.
   - Protected event routes reject unauthenticated or malformed bearer tokens (`401`), and normal users cannot create events (`403`).
   - Registration rejects weak, space-only, numeric-only, or mismatched confirmation passwords.

2. **Booking Concurrency, Idempotency & Pricing**
   - Booking calculates integer-paise totals accurately without floating-point drift and atomically deducts `availableSeats`.
   - Invalid ticket quantities (`0`, `-1`, `1.5`, `'abc'`, or exceeding available seats) leave remaining seats unchanged.
   - Past/started events cannot be booked (`EVENT_STARTED`).
   - Concurrent booking requests never oversell seats (`[201, 409]`).
   - Repeated requests with the same `Idempotency-Key` create exactly one booking and deduct seats once.
   - Database transaction rollback restores seats if `Booking.create` fails.
   - Stale client prices trigger `PRICE_CHANGED` confirmation; existing confirmed bookings retain their original paid total even if the admin updates the event price later.
   - Users can only list and access their own bookings.

3. **Cancellation Rules**
   - Concurrent/repeated cancellations restore seats exactly once (`[200, 409]`).
   - Another user attempting to cancel someone else's booking receives `403`.
   - Cancellation is blocked once an event has started (`EVENT_STARTED`), keeping the booking `confirmed`.

4. **Event Management & Search**
   - Duplicate event codes are rejected on both creation and update (`409`), ignoring case and surrounding whitespace.
   - Past event start dates are rejected (`400`), leap-day dates (`2028-02-29` vs `2027-02-29`) are validated accurately, and invalid `imageUrl` schemes (e.g. `javascript:alert(1)`) are blocked while valid HTTP(S) and local `/Images/...` paths are allowed.
   - Optimistic revision checks detect stale conflicting edits (`EDIT_CONFLICT`).
   - Capacity cannot be reduced below already-booked tickets (`CAPACITY_TOO_LOW`).
   - Events with confirmed bookings cannot be deleted (`409`).
   - Seat additions are idempotent per `Idempotency-Key` and reject non-positive or fractional values.
   - Search supports multi-keyword matching across fields, word-start prefix matching without mid-word/short-prefix noise, filler-word stripping, typo suggestions (`coldply` → `coldplay`), IST day-boundary date filtering, city filtering, and operator-injection defense.

5. **Frontend Utilities & Presentation Rules**
   - `FREE` label for zero-rupee events and float-safe ticket total multiplication.
   - Accurate seat availability badges (`Sold out`, `Only 1 seat left`, `Only N seats left`, `N seats available`, `Available`, `Booking closed`) and quantity validation.
   - IST date/time input round-tripping and weekend range computation.
   - Reversed price-range filter validation, date-range/city active chip formatting, and seeded event poster image resolution.
