# Nexachain Investment — Frontend

React + Vite dashboard for the investment & referral platform described in the
NexaChain AI MERN assessment. Talks to the existing Node/Express backend
(`backend-js`) through `/api`, proxied by Vite in dev.

Converted from the original TypeScript build to plain JavaScript (`.jsx`/`.js`,
no type annotations, no `tsc` build step) and restyled with an original visual
identity — see **Design** below.

## Setup

```bash
npm install
npm run dev       # http://localhost:5173, proxies /api to http://localhost:4000
npm run build      # production build to dist/
npm run preview    # serve the production build locally
```

No environment variables are required in dev — the Vite proxy in
`vite.config.js` forwards `/api/*` to `http://localhost:4000`, where the
backend runs. Point that proxy target at wherever your backend is deployed,
or serve `dist/` from the same origin as the API in production.

Start the backend first (see `backend-js/backend/README.md`), then this app.

## Project structure

```
src/
  components/   Reusable UI: Button, Input, MetricCard, DataTable, Modal, ...
  contexts/     AuthContext — access token in memory, refresh-cookie session restore
  hooks/        useAsync — fetch-on-mount + refetch for GET calls
  lib/          api.js (fetch wrapper matching the backend's success/error envelope),
                format.js, cn.js
  pages/        One component per route
```

## API contract

`src/lib/api.js` calls every endpoint the backend exposes:

- `POST /api/auth/register`, `/login`, `/refresh`, `/logout`
- `GET /api/auth/sessions`, `DELETE /api/auth/sessions/:id`
- `POST /api/auth/change-password`
- `GET/PATCH /api/users/me`
- `GET /api/dashboard/summary`
- `GET /api/plans`
- `POST /api/investments`, `GET /api/investments`, `GET /api/investments/:id`,
  `PATCH /api/investments/:id/cancel`
- `GET /api/roi-history`, `GET /api/referral-income-history`
- `GET /api/referrals/direct`, `GET /api/referrals/tree`

Auth: the access token is kept in memory only (never `localStorage`) and
refreshed silently via the httpOnly refresh cookie on boot and on any 401.

## Assessment coverage (Task 4: React Dashboard)

- **Dashboard cards** — Total Investment, Daily ROI (computed client-side as
  the run-rate across active investments: `Σ amount × dailyROIPercent / 100`,
  since the backend tracks a cumulative `totalROIEarned` rather than a daily
  figure), Total Level Income, Wallet Balance.
- **Tables** — Investment History, ROI History, Referral Income History, all
  paginated, loading/error/empty states included.
- **Referral Tree** — nested, collapsible, keyboard-navigable, searchable.
- **Chart** — `EarningsChart` (pure SVG, no extra dependency) stacks daily ROI
  and referral income for the last 14 days, sourced from the history endpoints.
- Loading and error states are handled per-widget (skeletons + retry) rather
  than one page-level spinner, so a slow endpoint doesn't block the rest of
  the dashboard.

## Design

The original build used the generic "AI dashboard" defaults — Geist fonts,
a `#3457D5` blue accent, white cards on `#F7F8FA`, 1.25rem rounded corners.
This pass gives it an actual point of view, grounded in what the product is:
a passbook/ledger for money going in and out.

- **Palette** — deep pine-ink background (`#101E1A`) instead of white, warm
  brass gold as the primary accent (`#CB9A44`) for actions and the referral
  code, mint green for ROI/growth (`#6FCF9E`), rust for cancellations/losses
  (`#E0705A`), dusty blue for pending states (`#7FA3C9`).
- **Type** — Fraunces (serif, a little editorial) for headings, IBM Plex Sans
  for body copy, IBM Plex Mono with tabular numerals for every rupee figure —
  so amounts line up in a column the way they would on a real statement.
- **Signature element** — the Wallet Balance card is styled like a passbook
  page: a perforated left edge and a brass rule along the top, distinct from
  the plainer cards around it.
- Referral tree nodes get small pill badges (`You` / `L2`, `L3`, ...) instead
  of plain text, and dashed connector lines evoke a family tree rather than a
  generic nested list.
