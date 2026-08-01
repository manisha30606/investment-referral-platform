# Investment & Referral Platform — Backend

MERN-stack backend for **Nexachain AI's MERN Stack Developer Technical Assessment**: an investment
platform with daily ROI payouts and a multi-level referral income system.

Built with **Node.js + Express + MongoDB (Mongoose)**, plain JavaScript (CommonJS).

---

## 1. Project Setup

### Prerequisites
- Node.js 18+
- MongoDB **running as a replica set** (required — ROI + referral crediting uses multi-document
  transactions, which MongoDB only supports on a replica set, even a single-node one).

### Quick local replica set (if you don't already have one)
```bash
mongod --replSet rs0 --dbpath ./data --port 27017
# then, in a mongosh shell:
rs.initiate()
```

### Install & run
```bash
npm install
cp .env.example .env      # fill in real secrets before running
npm run seed:plans        # creates sample investment plans (needed before creating investments)
npm run dev                # starts the API with auto-restart on file changes
# or
npm start                  # plain node start
```

The server listens on `PORT` (default `4000`) and exposes `GET /health` for a liveness check.

### Other scripts
| Script | Purpose |
|---|---|
| `npm run seed:plans` | Inserts default investment plans into the `plans` collection. |
| `npm run backfill:investment-plans` | One-off migration helper for existing investment records. |
| `npm run cron:run-once` | Manually triggers the daily ROI job once (for local testing). |
| `npm run demo:cron-idempotency` | Runs the ROI job twice in a row to prove the second run is a no-op. |

---

## 2. Environment Variables

Defined in `.env` (see `.env.example`):

| Variable | Description |
|---|---|
| `MONGODB_URI` | Mongo connection string. **Must point at a replica set** (e.g. `...?replicaSet=rs0`). |
| `PORT` | HTTP port (default `4000`). |
| `NODE_ENV` | `development` / `production`. Controls the `secure` flag on the refresh-token cookie. |
| `JWT_ACCESS_SECRET` | Secret used to sign short-lived access tokens. |
| `JWT_REFRESH_SECRET` | Secret used to sign long-lived refresh tokens. |
| `ACCESS_TOKEN_TTL` | Access token lifetime (default `15m`). |
| `REFRESH_TOKEN_TTL` | Refresh token lifetime (default `30d`). |
| `COOKIE_DOMAIN` | Domain for the `refreshToken` cookie (default `localhost`). |
| `CRON_TIMEZONE` | Timezone used to schedule the daily ROI job (default `Asia/Kolkata`). |

---

## 3. Authentication Model

- **Access token**: short-lived JWT, returned in the JSON response body on login/refresh. Sent by
  the client as `Authorization: Bearer <token>` on every protected request.
- **Refresh token**: long-lived JWT, stored server-side (hashed) and sent to the client as an
  **httpOnly cookie** scoped to `/api/auth`, so it's never touched by frontend JS. Used only to
  mint new access tokens via `POST /api/auth/refresh`.
- All private routes are protected by `authMiddleware`, which validates the access token and
  attaches `req.user.id`.

---

## 4. API Documentation

Base URL: `http://localhost:4000/api`
🔒 = requires `Authorization: Bearer <accessToken>` header.

### Auth — `/auth`
| Method | Route | Auth | Body |
|---|---|---|---|
| POST | `/auth/register` | — | `{ name, email, mobile, password, referralCode? }` |
| POST | `/auth/login` | — | `{ email, password }` → sets refresh-token cookie, returns `{ accessToken, user }` |
| POST | `/auth/refresh` | — (uses cookie) | — → returns new `{ accessToken }` |
| POST | `/auth/logout` | 🔒 | — |
| GET | `/auth/sessions` | 🔒 | — → list of active login sessions/devices |
| DELETE | `/auth/sessions/:id` | 🔒 | — → revoke a specific session |
| POST | `/auth/change-password` | 🔒 | `{ currentPassword, newPassword }` |

### Users — `/users`
| Method | Route | Auth | Body |
|---|---|---|---|
| GET | `/users/me` | 🔒 | — |
| PATCH | `/users/me` | 🔒 | `{ name?, mobile? }` (at least one required) |

### Investment Plans — `/plans`
| Method | Route | Auth |
|---|---|---|
| GET | `/plans` | 🔒 | List available investment plans |

### Investments — `/investments`
| Method | Route | Auth | Body |
|---|---|---|---|
| POST | `/investments` | 🔒 | `{ planId, amount }` — creates an investment |
| GET | `/investments?page=&limit=` | 🔒 | Paginated list of the caller's investments |
| GET | `/investments/:id` | 🔒 | Single investment |
| PATCH | `/investments/:id/cancel` | 🔒 | Cancel an active investment |

### Dashboard — `/dashboard`
| Method | Route | Auth | Returns |
|---|---|---|---|
| GET | `/dashboard/summary` | 🔒 | `{ totalInvestment, totalROIEarned, totalLevelIncomeEarned, walletBalance }` |

### Referrals — `/referrals`
| Method | Route | Auth | Returns |
|---|---|---|---|
| GET | `/referrals/direct` | 🔒 | Direct (level-1) referrals |
| GET | `/referrals/tree` | 🔒 | Full nested referral hierarchy |

### Referral Income History — `/referral-income-history`
| Method | Route | Auth |
|---|---|---|
| GET | `/referral-income-history?page=&limit=` | 🔒 | Paginated level-income earnings for the caller |

### ROI History — `/roi-history`
| Method | Route | Auth |
|---|---|---|
| GET | `/roi-history?page=&limit=` | 🔒 | Paginated daily-ROI credit history for the caller |

**Sample response envelope** (all endpoints):
```json
{ "success": true, "data": { ... } }
```

A ready-to-import Postman collection with sample requests is included:
**`Nexachain-Investment-Backend.postman_collection.json`**.

---

## 5. Business Logic Notes

- **Daily ROI job** (`node-cron`, runs at 12:00 AM `CRON_TIMEZONE`): for every active investment,
  credits `amount × dailyROIPercent`, writes a `ROIHistory` row, updates the user's wallet, and
  distributes level income — all inside a single MongoDB transaction.
- **Idempotency**: enforced at the database layer via unique indexes
  (`ROIHistory: {investment, date}`, `ReferralIncome: {beneficiaryUser, sourceROIHistory, level}`)
  plus a `CronLock` collection that guarantees only one run per calendar day. Re-running the job
  (manually or via a duplicate cron trigger) is a safe no-op.
- **Referral income** walks a precomputed `ancestors[]` array on each `User` (captured once at
  registration) instead of recursively walking `referredBy`, so level-income distribution doesn't
  re-fetch the whole upline chain on every ROI event.
- **Wallet balance / totals** on `User` are denormalized caches, written only through
  `WalletService.credit()` — a single, transaction-aware write path.

---

## 6. Assumptions Made

- Only `Task 1 (Schemas)`, `Task 2 (APIs)`, `Task 3 (Business Logic)`, and `Task 5 (Cron)` from the
  assessment are covered here — this is the **backend only**. Task 4 (React dashboard) is a
  separate frontend deliverable.
- Referral level payout percentages are defined in `src/modules/referrals/referral-levels.config.js`
  and can be tuned without code changes elsewhere.
- Investment "plans" (amount tiers, ROI %, duration) are stored as their own `Plan` collection and
  snapshotted onto each `Investment` at purchase time, so editing a plan later never changes terms
  already sold — the assessment only asked for "plan details" on the Investment model, this was
  added for correctness/auditability.
- Money values are rounded to 2 decimal places (paise-level precision) on every credit.
- `MONGODB_URI` must point to a replica set because ROI crediting depends on multi-document
  transactions (a single standalone `mongod` cannot run transactions).
- Original project was authored in TypeScript; this submission is a direct, behavior-preserving
  transpile to plain JavaScript per the assignment's requested stack.
