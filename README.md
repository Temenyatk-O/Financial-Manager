# Financial Manager

A full-stack personal finance web application (React + Express + MySQL) for tracking income and expenses, visualizing spending breakdowns, and managing savings goals.

> [!CAUTION]
> **Security Notice — Credential Rotation Required:**
> `server/.env` was previously committed to the public Git history (`1489cde`, `f395fb1`, `4aa1651`). In Phase 0, `server/.env` was untracked from `HEAD` (`git rm --cached`) without rewriting Git history, and root `.gitignore` now blocks future `.env` commits. **Any database passwords or credentials that were ever stored in `server/.env` MUST be considered compromised and rotated immediately.**

---

## Modernization Status (Phases 0–5 Complete)

All modernization phases (**Phases 0–5**) are implemented and verified:
- **Phase 0 (Git Hygiene & Docs)**: Reconciled `main`, integrated `client/` into the monorepo, untracked `server/.env` & `node_modules/`, and added `AGENTS.md`, `README.md`, and `docs/`.
- **Phases 1–2 (Security & Backend Architecture)**: `bcrypt` (cost 12) hashing, JWT Bearer auth (`requireAuth`), Zod validation, `helmet`/rate limits, layered `server/src/`, pooled `mysql2/promise` DB (`withTransaction`), atomic balance fixes, versioned SQL migrations (`001`–`006`), and OpenAPI at `/api/docs`.
- **Phase 3 (Frontend Modernization)**: Vite + React 19 + strict TypeScript + CSS Modules & CSS Variables (`tokens.css`) + WCAG 2.1 AA accessibility (`<dialog>` modals, landmarks, `useId()` forms, accessible charts/tables).
- **Phase 4 (Testing, Docker & CI)**: Local-first automated test suites (`node:test` in `server/` & `client/`, Playwright + `@axe-core/playwright` in `e2e/`), `docker-compose.yml`, and `.github/workflows/ci.yml`.
- **Phase 5 (Feature Packs 5.1–5.7)**: Inline transaction edit/delete, goal contributions, search/filters & monthly cashflow analytics, monthly budgets & alerts, recurring transactions with auto-materialization, formula-safe CSV import/export, custom categories & multi-currency (`Intl.NumberFormat`), user profile settings, Dark/Light theme, `EN`/`ES` i18n, and token-based password reset.

---

## Prerequisites

- **Node.js**: `v24.16.0` (Node `>= 22`) and **npm** `11+`
- **Windows TLS Note**: When running `npm install`, `npm audit`, or Playwright browser downloads on Windows, set:
  ```powershell
  $env:NODE_OPTIONS = "--use-system-ca"
  ```
- **Database (Local-First)**:
  - **MySQL 8** or **local MariaDB 10.4+** (e.g., XAMPP MariaDB `10.4.32` running via `mysqld.exe` on an isolated `--datadir` and port, or local MySQL/PostgreSQL if configured).
- **Docker Desktop** *(optional, Phase 4)*: Used for the `docker-compose.yml` stack (`mysql:8`, `server`, `client`). Primary development and verification run locally without Docker.

---

## Local Non-Docker Quickstart

### 1. Configure Environment Variables
Copy the provided templates (never commit `.env` files):

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

Update `server/.env` with your local database credentials and (for Phase 1+) a strong `JWT_SECRET`.

### 2. Initialize / Migrate the Database
Run versioned idempotent migrations (`001`–`006`) against your local MySQL/MariaDB instance (automatically upgrades legacy `db.sql` databases and hashes any plaintext passwords):
```powershell
cd server
npm install
npm run migrate
```

### 3. Run Backend (`server/`)
```powershell
cd server
npm run dev
```
The API listens on `http://localhost:5000` (health: `GET /api/ping-db`, Swagger docs: `http://localhost:5000/api/docs`).

### 4. Run Frontend (`client/`)
```powershell
cd client
npm install
npm run dev
```
The Vite app runs on `http://localhost:5173`.

### 5. Run Automated Tests
```powershell
# Backend API integration suite (Node test runner)
cd server; npm test

# Frontend unit tests & typecheck
cd client; npm test; npm run typecheck

# Playwright E2E + axe-core WCAG 2.1 AA suite (requires running DB, server, and client)
cd e2e; npx playwright test
```

---

## Docker Setup (Phase 4 Target)

> **Note:** `docker-compose.yml` and service `Dockerfile`s are delivered in **Phase 4** as a secondary/CI container stack; local non-Docker execution above is the primary development workflow.

Once Phase 4 deliverables are in place:
```bash
docker compose up --build
```
This starts:
- `mysql` (`mysql:8` with schema migrations)
- `server` (Node 22 Alpine API on port `5000`)
- `client` (Vite build served via Nginx)

---

## Architecture & API Overview

```text
client/ (React + Vite + TS + CSS Modules)
   │  Authorization: Bearer <JWT>
   ▼
server/ (Express 5 Layered API + Zod + Helmet + Rate Limit)
   │  mysql2/promise Pool + Parameterized SQL + Transactions
   ▼
MySQL 8 / MariaDB 10.4+ (Versioned Migrations 001–006)
```

- **Architecture Specification**: See [`docs/architecture.md`](docs/architecture.md) for frontend/backend module boundaries and migration history (`001`–`006`).
- **API & Route Contract**: See [`docs/api-contract.md`](docs/api-contract.md) for all `/api/*` endpoints, JWT payload/headers, error envelopes (`{ error, code, details }`), and client routes.
- **Interactive API Docs (dev)**: `GET http://localhost:5000/api/docs` (Swagger UI serving `server/docs/openapi.yaml`).

---

## Future Upgrades & Extension Roadmap

Clean extension points for upcoming iterations:
- **Email & OAuth Integration**: Wire `SMTP_*` transport in `server/src/services/authService.js` for production password resets and add OAuth2 providers.
- **Multi-Account / Wallet Tracking**: Introduce an `accounts` table (checking, savings, credit) with transfers and per-account balances.
- **Bank Feed / OFX Sync**: Extend the Phase 5.5 import pipeline (`server/src/services/transactionService.js`) with OFX/QIF parsers or bank aggregator webhooks.
- **UI Refinements & PDF Reports**: Layer screen-by-screen visual polish (e.g., via Mobbin references if upgraded) and add downloadable monthly PDF statements.
