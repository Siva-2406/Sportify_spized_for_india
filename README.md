# Sportify — Spized for India

Custom sportswear e-commerce platform with an interactive **3D garment customization studio** across **15 sports**, built with React 19 + Vite + Three.js (`client/`), Node.js + Express 5 (`server/`), and MySQL (`database/`).

> Merged safely from **Repo A (`sportify_studio`)** and **Repo B (`Sportify_spized_for_india`)**. See [`CHANGELOG.md`](./CHANGELOG.md) for every change made.

---

## Architecture

```text
[ Browser: React 19 + Vite + Three.js / R3F ]  (Vercel)
                    |
         HTTPS / fetch (httpOnly JWT cookie)
                    v
[ Node.js + Express 5 API (server/) ]          (Render or Railway)
       |                    |
       v                    v
[ MySQL / TiDB Cloud ]   [ Optional: Google OAuth, Gemini AI, Razorpay (Phase D), Cloudinary (planned) ]
```

```text
disek/
├── client/     # React + Vite + Tailwind + Three.js/R3F frontend + 21 GLB models
├── server/     # Express 5 + MySQL API + scripts + 86-product catalogue.json
├── database/   # schema.sql, ordered additive migrations (001–010), archive/
├── CHANGELOG.md
└── README.md
```

---

## Local Setup

### One-Command Root Scripts (from `disek/`)
```powershell
npm run dev            # Runs Express backend (server/) + Vite frontend (client/) together
npm run db:setup       # Idempotent schema + migrations + 86-product catalogue seed
npm run db:demo        # Non-production demo staff accounts (refuses NODE_ENV=production)
npm run build          # Builds client/dist
npm run validate:glbs  # Validates all 21 GLB models in client/public/models/
npm run smoke          # Runs automated API smoke tests (uses SMOKE_API_URL or live Railway)
```

### 1. Database
Create a MySQL database (`sportify_studio`) and run the SQL files listed in [`database/README.md`](./database/README.md) **in exact order**.

### 2. Backend (`server/`)
```powershell
cd server
copy .env.example .env
# Edit server/.env with your DB password and a 32+ char JWT_SECRET
npm install
npm run seed            # Safely imports all 86 products (idempotent)
npm run seed:dev-admin  # Creates dev admin (disabled in NODE_ENV=production)
npm run dev             # Starts API at http://localhost:5000
```

### 3. Frontend (`client/`)
```powershell
cd client
copy .env.example .env
# Leave VITE_API_URL empty locally to use the Vite /api proxy
npm install
npm run dev             # Starts app at http://localhost:5173
```

---

## Environment Variables (Names Only)

### `server/` (Backend — never commit real values)
| Variable | Purpose |
| --- | --- |
| `PORT` | Server port (default `5000`; set automatically by Render/Railway) |
| `NODE_ENV` | `development` or `production` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | MySQL / TiDB Cloud / Railway MySQL credentials |
| `DB_SSL`, `DB_SSL_REJECT_UNAUTHORIZED` | Enable TLS (`DB_SSL=true`) for TiDB Cloud or SSL-required hosts |
| `JWT_SECRET` | Random secret (32+ chars required in production) |
| `COOKIE_SAMESITE` | `lax` locally; `none` when client & server are on different domains |
| `CLIENT_ORIGIN` | Comma-separated allowed frontend origin(s) for CORS |
| `GOOGLE_CLIENT_ID` | Optional Google OAuth Web Client ID for ID token verification |
| `AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_CHAT_MODEL`, `GEMINI_EMBEDDING_MODEL` | Optional AI chatbot & design assistant |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Phase D (test mode only) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Planned cloud uploads |
| `DEV_ADMIN_EMAIL`, `DEV_ADMIN_PASSWORD` | Used only by `npm run seed:dev-admin` (blocked in production) |

### `client/` (Frontend — public values only)
| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend base URL (empty locally to use Vite proxy; rebuilt on change) |
| `VITE_GOOGLE_CLIENT_ID` | Optional public Google OAuth Web Client ID |

---

## Feature Status

| Feature | Status |
| --- | --- |
| Auth (register, login, logout, me, bcrypt, httpOnly JWT cookie) | **Working** |
| 15 sports & 86-product DB-backed catalogue | **Working** |
| 3D Customization Studio (21 GLBs in `client/public/models/`, 2D fallback, PNG export) | **Working** (Polo `glb-verified`; others expanding in Phase B) |
| Custom Design save / load / duplicate / submit / admin review | **Working** |
| Cart, server-side pricing, idempotent COD/demo checkout | **Working** |
| Order history, tracking API, cancel, reorder, admin status updates | **Working** (UI wiring for Repo B PDF/timeline components next) |
| Product reviews, ratings, helpful/report, moderation | **Working** |
| Admin Dashboard (orders, customers, sports, products, designs, reviews, chat, notifications) | **Working** |
| 6 Indian languages (`en`, `ta`, `hi`, `bn`, `mr`, `te`) | **Working** |
| AI Design Assistant & Disek RAG Chatbot | **Working** (requires `GEMINI_API_KEY` or local Ollama) |
| Google Sign-In (Customer portal, verified-email linking) | **Working** (requires `GOOGLE_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID` + Google Cloud Authorized JS origins) |
| DISEK full rebrand (logo, favicon, copy) | **Working** (Phase A) |
| Payments provider layer (COD, Razorpay test mode + webhooks, dev-only `test_only`) | **Working** (Phase D — Razorpay activates once test keys are set in Railway) |
| Cloudinary uploads (replace base64 in MySQL) | **Planned** |
| Production, Team/Club, and Support portals | **Working** (Phase E — real MySQL tables & RBAC APIs) |
| 3D Studio loading UX & 20-pattern procedural engine | **Working** (`GlbLoadingOverlay`, 20 patterns, `validateGlbs.js`, `docs/3D_MODEL_SPEC.md`) |

---

## Design System & Sport Images

- **Tokens:** `client/src/styles/tokens.css` defines the colour palette (with WCAG AA-safe `--tricolour-saffron-btn`), typography scale, spacing scale, radii, shadows, z-index tiers, and dark-mode calibration.
- **Reusable UI Primitives:** `client/src/components/ui/` (`Button`, `Badge`, `Card`, `Input`, `Select`, `Textarea`, `Skeleton`, `Spinner`, `EmptyState`, `ErrorState`, `Modal`, `Drawer`, `Tabs`, `Pagination`, `SportImage`).
- **Sport Images:** Stored locally under `client/public/images/sports/<slug>/hero.jpg` (zero hotlinking) and attributed in [`client/public/images/CREDITS.md`](./client/public/images/CREDITS.md). To add or replace a sport image, place the licensed/generated file at `client/public/images/sports/<slug>/hero.jpg`, update `SPORT_EDITORIAL_GALLERY` in `client/src/constants/mediaAssets.js`, and record it in `CREDITS.md`.
- **Pending images:** `boxing`, `chess`, `handball`, and `swimming` render a clean branded gradient + icon fallback via `<SportImage />` until images are added.

---

## Admin Portal & Restricted Admin Google Sign-In

- **Login URL:** `/admin/login` (separate from customer `/login`).
- **Allowlist env var (`server/.env` / Railway):** `ADMIN_GOOGLE_EMAILS=you@domain.com` (comma-separated, case-insensitive). If empty or missing, admin Google Sign-In is completely disabled.
- **Security:** Customer Google Sign-In (`POST /api/auth/google`) can **never** create or upgrade privileged roles — even for allowlisted emails. Only `POST /api/auth/admin/google` allows verified allowlisted emails, and every promotion or rejected attempt is recorded in `audit_logs` / `security_events` (never logging tokens).
- **Demo staff accounts (non-production only):**
  ```powershell
  cd server
  $env:SEED_DEMO_PASSWORD="YourLocalPassword!"
  npm run seed:demo
  ```
  Creates `admin@disek.demo`, `production@disek.demo`, `team@disek.demo`, and `support@disek.demo`. Both the seeder and login endpoint **block `@disek.demo` when `NODE_ENV=production`**.
- **Roles & Portals:** `customer` (`/dashboard`), `admin` (`/admin/dashboard`), `production` (`/production`), `team` (`/team`), `support` (`/support`).

---

## AI Design & Chatbox Setup (Batch 2)

All AI calls go through the backend (`server/aiProvider.js`) with retry/backoff, `MAX_SAFE_TOKENS = 1500`, rate limiting, and metadata-only logging. No API keys are ever placed in `client/`.

To enable Gemini responses locally (`server/.env`) and in production (Railway `disek-api` Variables), set **all three** variables:
- `AI_PROVIDER=gemini`
- `GEMINI_API_KEY=<your-gemini-api-key>`
- `GEMINI_CHAT_MODEL=gemini-2.5-flash` (or your enabled Gemini model ID)

If any of these are missing, both features disable gracefully with `aiConfigured: false` and HTTP `503` instead of crashing.

---

## Payments (Phase D — Provider Layer & Razorpay Test Mode)

- **Endpoints:**
  - `GET /api/payments/config` — Public provider availability (`cod`, `razorpay`, `test_only`). Exposes only public `keyId`, never secrets.
  - `POST /api/payments/create-order` — Authenticated; computes exact amount in INR and paise from `orders.total` in MySQL (ignores any client-sent amount).
  - `POST /api/payments/verify` — Authenticated; verifies Razorpay payment signature using timing-safe HMAC-SHA256 inside a DB transaction, updates `payments` & `orders`, logs `payment_status_history`, `order_status_history`, and `audit_logs`.
  - `POST /api/payments/webhook` — Verifies `x-razorpay-signature` against raw request body (`req.rawBody`) for `payment.captured` and `payment.failed`.
- **Provider safety rules:**
  - `cod` (Cash on Delivery) is always enabled.
  - `test_only` (development placeholder) is **strictly disabled** when `NODE_ENV=production`.
  - `razorpay` is enabled only when both `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are set.
- **Razorpay Test Mode setup (when ready):**
  1. In **Razorpay Dashboard (Test Mode)**, generate Test API keys and set `RAZORPAY_KEY_ID` (`rzp_test_...`) and `RAZORPAY_KEY_SECRET` in `server/.env` / Railway.
  2. Create a webhook pointing to `https://disek-api-production.up.railway.app/api/payments/webhook`, subscribe to `payment.captured` and `payment.failed`, and set `RAZORPAY_WEBHOOK_SECRET` in `server/.env` / Railway.

---

## Google Sign-In Setup (Customer Portal)

1. In **Google Cloud Console → APIs & Services → Credentials**, create an **OAuth 2.0 Client ID** (type: **Web application**).
2. Add **Authorized JavaScript origins**:
   - Local development: `http://localhost:5173`
   - Production (Vercel): `https://disek-spized-india.vercel.app`
3. Copy **only the Client ID** (ends in `.apps.googleusercontent.com`) — **no client secret is needed** for ID token verification:
   - `client/.env`: `VITE_GOOGLE_CLIENT_ID=<your-client-id>`
   - `server/.env`: `GOOGLE_CLIENT_ID=<your-client-id>`
   - Vercel env var: `VITE_GOOGLE_CLIENT_ID` (redeploy after changing!)
   - Railway env var: `GOOGLE_CLIENT_ID`
4. Restart both servers locally. If `VITE_GOOGLE_CLIENT_ID` is unset, the button and `"OR"` divider hide cleanly. If `GOOGLE_CLIENT_ID` is unset, `POST /api/auth/google` returns `503` without crashing the server.
5. Password login on a Google-only account returns `"This account uses Google Sign-In."`. Signing in with Google using an existing customer email links the account (`auth_provider = 'hybrid'`). Staff/admin accounts cannot sign in or be created/upgraded through Google Sign-In.

---

## Deployment Summary

1. **Database (TiDB Cloud / Railway MySQL):** Import SQL files from [`database/README.md`](./database/README.md), set `DB_SSL=true` if required, run `npm run seed`, and run `npm run create-admin` once with env vars.
2. **Backend (Render / Railway):** Root directory = `server`, build = `npm install`, start = `npm start`, health check = `/health`, set all env vars in the dashboard.
3. **Frontend (Vercel):** Root directory = `client`, framework = `Vite`, build = `npm run build`, output = `dist`, set `VITE_API_URL` (and redeploy whenever changing `VITE_*`). `client/vercel.json` handles SPA refreshes.
4. **Google OAuth:** Add your Vercel URL under *Authorized JavaScript origins*.
5. **Free-tier note (Render):** Free web services sleep after ~15 minutes of inactivity; visit `/health` 1–2 minutes before a demo to warm it up.
