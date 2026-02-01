# Startup Benefits Platform

A full-stack platform providing exclusive SaaS deals and benefits for startup founders, early-stage teams, and indie hackers.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Auth:** JWT-based authentication

## Project Structure

```
StirringMinds/
├── client/          # Next.js frontend
│   └── src/
│       ├── app/     # App Router pages
│       ├── components/
│       └── lib/     # API client, Auth context
├── server/          # Express backend
│   └── src/
│       ├── models/  # Mongoose schemas
│       ├── routes/
│       ├── middleware/
│       └── scripts/ # Seed script
└── README.md
```

## End-to-End Application Flow

1. **User Registration/Login** → User creates account or logs in via modal
2. **Browse Deals** → User views deals on `/deals`, filters by category and access level
3. **Deal Details** → User clicks a deal to see full description, eligibility, and claim CTA
4. **Claim Deal** → If eligible (logged in, verified for locked deals), user claims the deal
5. **Dashboard** → Claimed deals appear with status (pending, approved, rejected)

## Authentication & Authorization

- **Strategy:** JWT tokens stored in `localStorage`, sent in `Authorization: Bearer <token>` header
- **Protected routes:** `/api/claims`, `POST /api/deals/:id/claim`, `GET /api/auth/me`
- **Deal access:** 
  - Open deals (`isLocked: false`): Any logged-in user can claim
  - Locked deals (`isLocked: true`): Only verified users can claim
- **Verification:** User model has `verified` boolean; demo user `demo@startup.com` is pre-verified

## Internal Flow of Claiming a Deal

1. Frontend calls `POST /api/deals/:id/claim` with JWT
2. Backend `protect` middleware validates token, attaches `req.user`
3. Deal is fetched; if `deal.isLocked && !req.user.verified` → 403
4. Duplicate check: existing claim for same user+deal → 400
5. Claim document created with status `pending`
6. Deal `claimCount` incremented
7. Claim returned with populated deal data

## Frontend-Backend Interaction

- Next.js rewrites `/api/*` to `http://localhost:5000/api/*` (see `next.config.js`)
- API client (`src/lib/api.ts`) uses relative URLs; token from localStorage
- Auth state managed via React Context; persists across page navigations

## Setup & Run

### Prerequisites

- Node.js 18+
- MongoDB running locally or connection string

### Backend

```bash
cd server
cp .env.example .env
# Edit .env: MONGODB_URI, JWT_SECRET
npm install
npm run seed   # Seed sample deals + demo user
npm run dev
```

Server runs at `http://localhost:5000`

### Frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`

### Run Both

From project root:

```bash
npm run install:all
npm run dev
```

## Demo Credentials

- **Email:** demo@startup.com
- **Password:** demo123
- (Verified user – can claim locked deals)

## Known Limitations & Weak Points

1. **Verification:** No real verification flow; `verified` is manually set in DB
2. **Claim status:** No admin UI to approve/reject claims; status stays `pending`
3. **Search:** Regex-based; no full-text indexing
4. **Rate limiting:** None on auth or claim endpoints
5. **Token refresh:** No refresh flow; tokens expire after 7 days

## Production Readiness Improvements

- Add email verification and startup verification workflow
- Admin dashboard for claim approval
- Rate limiting (express-rate-limit)
- Input sanitization and CSP headers
- HTTPS, secure cookie storage for tokens
- MongoDB indexes for production query patterns
- Error tracking (Sentry)
- CI/CD and automated tests

## UI & Performance Considerations

- **Animations:** Framer Motion for page transitions, hover states, layout animations
- **Loading:** Skeleton screens on deals list; spinners on dashboard
- **Responsive:** Tailwind breakpoints for mobile/tablet/desktop
- **Accessibility:** Semantic HTML, focus states, ARIA where needed
