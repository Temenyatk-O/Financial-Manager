# Architecture Specification — Financial Manager

This document defines the implemented production architecture across **Phases 0–5** and maps every legacy Phase 0 baseline defect to its completed fix.

---

## 1. System Overview

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Client (client/) — Vite + React 19 + Strict TypeScript + CSS Modules    │
│  • AuthContext / ProtectedRoute / ThemeContext / I18nContext (EN, ES)   │
│  • Centralized apiClient (VITE_API_URL, Bearer JWT, 401 auto-logout)    │
│  • WCAG 2.1 AA UI (tokens.css, native <dialog>, Chart.js)               │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ HTTPS / JSON (Authorization: Bearer)
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Server (server/src/) — Express 5 Layered Clean Architecture             │
│  • Middleware: helmet, CORS_ORIGIN, rateLimiter, requireAuth, zod,      │
│                compression, 4-arg errorHandler ({ error, code, details})│
│  • Layers:     routes/ -> controllers/ -> services/ -> repositories/    │
│  • Docs:       server/docs/openapi.yaml served at /api/docs (non-prod)  │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ mysql2/promise Pool + withTransaction
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Database — MySQL 8 / MariaDB 10.4+ (server/migrations/ 001–006)         │
│  • Tables: schema_migrations, users, categories, transactions,          │
│            balances, goals, budgets, recurring_transactions,            │
│            password_resets                                              │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Frontend Target Architecture (`client/`)

- **Build & Language**: Vite + React 19 + strict TypeScript (`tsconfig.json`, `.tsx`/`.ts`).
- **Styling System**: **CSS Modules (`*.module.css`) + semantic CSS Custom Properties (`src/styles/tokens.css`)** supporting light/dark themes (`data-theme` attribute + `prefers-color-scheme`). **Tailwind CSS and `styled-components` are explicitly excluded.**
- **State & Contexts (`client/src/context/`)**:
  - `AuthContext.tsx`: Replaces raw `localStorage.getItem("user")` checks; manages JWT token, authenticated user profile (`id`, `name`, `email`, `currency`), login/register/logout, and 401 session expiry handling.
  - `ThemeContext.tsx` *(Phase 5.7)*: Light/dark mode toggle synced with `prefers-color-scheme`.
  - `I18nContext.tsx` *(Phase 5.7)*: Real `EN` / `ES` localization dictionary replacing the placeholder `Header` dropdown.
- **API Client (`client/src/api/`)**:
  - Single centralized HTTP client reading `import.meta.env.VITE_API_URL`.
  - Injects `Authorization: Bearer <token>`, parses `{ error, code, details }` errors, and triggers auto-logout on `401 Unauthorized`.
- **Charts & Formatting (`client/src/components/`, `client/src/utils/`)**:
  - Single reusable accessible Chart.js (`react-chartjs-2`) wrapper (eliminating duplicate chart code and invalid CSS/canvas colors).
  - `currency.ts`: `Intl.NumberFormat` formatting across KPI cards, tables, budgets, goals, and charts.
  - `csv.ts`: Client-side CSV parsing/preview helpers for Phase 5.5 import.
- **Accessibility (WCAG 2.1 AA)**:
  - Skip-to-content link, semantic `<header>`, `<nav>`, `<main>`, `<footer>`, strict `h1 -> h2 -> h3` hierarchy.
  - Native `<dialog>` modals (`showModal()`) with focus trap, `Escape` key & backdrop light-dismiss, and `>= 4.5:1` contrast (e.g., `#ffffff` on `#d32f2f`).
  - Unique `useId()` field labels, `<fieldset><legend>` radio groups, `aria-invalid`/`aria-describedby` errors, `role="alert"` / `role="status"` live regions, `<caption className="sr-only">` & `<th scope="col">` tables, `role="progressbar"` goal/budget bars, and screen-reader chart summaries.

---

## 3. Backend Target Architecture (`server/src/`)

- **Layered Clean Architecture**:
  - `config/env.js`: Fail-fast `zod` validation of environment variables (`NODE_ENV`, `PORT`, `DB_*`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, optional `SMTP_*`).
  - `config/db.js`: `mysql2/promise` connection pool (`connectionLimit: 10`, `waitForConnections: true`, `queueLimit: 0`) plus `withTransaction(fn)` helper (`getConnection` -> `beginTransaction` -> `commit` / `rollback` -> `release`).
  - `db/migrate.js`: Runs numbered SQL files in `server/migrations/` idempotently using `schema_migrations`.
  - `middleware/`:
    - `authMiddleware.js` (`requireAuth`, `optionalAuth`): Verifies `Authorization: Bearer <token>` with `iss: "financial-manager"`, `aud: "financial-manager-client"`.
    - `validate.js`: Validates `body`, `params`, and `query` with `zod` schemas (`validators/`).
    - `rateLimiter.js`: `express-rate-limit` on `/api/auth/*` and general `/api/*` traffic.
    - `errorHandler.js`: Proper 4-argument `(err, req, res, next)` returning `{ error, code, details? }` without raw SQL messages or stack traces in `production`.
  - `routes/` -> `controllers/` -> `services/` -> `repositories/`: Strict separation of HTTP transport, business/transaction logic, and parameterized SQL queries.
- **Middleware & Security**: `helmet()`, env-driven `CORS_ORIGIN`, `express.json({ limit: "100kb" })`, `compression()`, `bcrypt` (cost `12`), and Swagger UI at `/api/docs` (non-production) backed by `server/docs/openapi.yaml`.

---

## 4. Database Schema & Migrations (`001`–`006`)

`db.sql` is replaced by versioned, idempotent migrations in `server/migrations/` tracked via `schema_migrations`:

| Migration | Scope | Key Tables / Changes |
|---|---|---|
| `001_initial_schema.sql` | Phase 2 | `users`, `categories` (4 income + 9 expense default seeds), `transactions`, `balances`, `goals` |
| `002_add_indexes_and_constraints.sql` | Phase 2 | Composite indexes `idx_transactions_user_date (user_id, date DESC, created_at DESC)`, `idx_transactions_user_category (user_id, category_id)`, `idx_goals_user_created (user_id, created_at DESC)`; `CHECK (amount > 0)`, `CHECK (target_amount > 0)`, `CHECK (current_amount >= 0)`, `updated_at` timestamps |
| `003_add_budgets.sql` | Phase 5.3 | `budgets` (`user_id`, `category_id`, `monthly_limit`, `month_year`, unique key `(user_id, category_id, month_year)`) |
| `004_add_recurring_transactions.sql` | Phase 5.4 | `recurring_transactions` (`user_id`, `category_id`, `amount`, `description`, `frequency` enum `weekly`/`monthly`/`yearly`, `next_run_date`, `active`, `last_materialized_at`) |
| `005_user_categories_and_currency.sql` | Phase 5.6 | Nullable `categories.user_id` (`NULL` = global default, non-null = user custom category) + `users.currency` (`CHAR(3)` default `'USD'`) |
| `006_password_resets.sql` | Phase 5.7 | `password_resets` (`user_id`, hashed `token_hash`, `expires_at`, `used_at`) |

### Local Non-Docker DB Compatibility
- All SQL migrations (`001`–`006`) MUST remain compatible with **both MySQL 8** (`mysql:8` Docker image) and **local XAMPP MariaDB 10.4.32** (avoid MySQL 8-only syntax unsupported by MariaDB 10.4).
- Primary verification runs locally without Docker using an isolated local DB instance (e.g., `mysqld.exe` on an isolated `--datadir` and test port such as `3307`, or local PostgreSQL if configured).

---

## 5. Legacy Baseline vs. Target Upgrade Roadmap

| Area | Phase 0 Baseline Issue | Target Fix | Milestone |
|---|---|---|---|
| **Git & Secrets** | Stale `main` (`f395fb1`), nested `client/.git` (`160000` gitlink), `server/.env` & `server/node_modules/` tracked in `HEAD`, no `.gitignore` or docs | Reconciled `main`, `client/` tracked in root repo, `.env`/`node_modules/` untracked from `HEAD`, `.env.example` + docs | **M1 (Phase 0)** |
| **Auth & IDOR** | Plaintext `password === user.password_hash`, no JWT issued, `:userId` in URLs with zero ownership checks, hardcoded `CORS` | `bcrypt` (cost 12), JWT Bearer auth, `req.user.id` + ownership SQL checks, `zod`, `helmet`, `CORS_ORIGIN`, rate limits | **M2 (Phase 1)** |
| **Backend & DB** | `body-parser` missing from `package.json`, broken `"main": "index.js"`, single DB connection, 2-arg `(err, res)` handler, **first-expense inserts `+amount` into `balances`**, no pagination or `PUT/DELETE /transactions/:id` | Layered `server/src/`, `mysql2/promise` pool + `withTransaction`, atomic signed initial-expense balance, 4-arg `errorHandler`, pagination & filters, `001`–`002` migrations, `openapi.yaml` | **M2 (Phase 2)** |
| **Frontend & A11y** | CRA `react-scripts`, accidental backend deps in `client/package.json`, `Dashboard.js` `useState` crash (`const [setRefreshTrigger]`), `GoalsList.js` uses `currentOverallBalance`, duplicate charts, non-accessible `<div>` modal/menus | Vite + React 19 + strict TS + CSS Modules/`tokens.css`, `apiClient`, `AuthContext`, `ProtectedRoute`, bug fixes, WCAG 2.1 AA (`<dialog>`, landmarks, `useId()`, live regions) | **M3 (Phase 3)** |
| **Tests, Docker, CI** | No tests, no `docker-compose.yml`, no CI workflow | `node:test` suites (`server/tests/`, `client/src/**/*.test.ts`), Playwright + `@axe-core/playwright` (`e2e/`), `docker-compose.yml`, `.github/workflows/ci.yml` | **M4 (Phase 4)** |
| **Feature Packs** | Static single-page tracking, fake `Forget.js` alert, fake `Header.js` language dropdown | 5.1 Edit/Delete & Goal Contribute -> 5.2 Filters & Analytics -> 5.3 Budgets -> 5.4 Recurring -> 5.5 CSV Export/Import -> 5.6 Custom Categories & Currency -> 5.7 Profile, Theme, `EN`/`ES` i18n, Password Reset | **M5–M6 (Phase 5)** |
