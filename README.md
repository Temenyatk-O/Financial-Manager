# Financial Manager

A full-stack personal finance web application (React + Express + MySQL) for tracking income and expenses, visualizing spending breakdowns, and managing savings goals.

> [!CAUTION]
> **Security Notice — Credential Rotation Required:**
> `server/.env` was previously committed to the public Git history (`1489cde`, `f395fb1`, `4aa1651`). In Phase 0, `server/.env` was untracked from `HEAD` (`git rm --cached`) without rewriting Git history, and root `.gitignore` now blocks future `.env` commits. **Any database passwords or credentials that were ever stored in `server/.env` MUST be considered compromised and rotated immediately.**

---

## Current Status vs. Target Modernization

This repository is being upgraded across **Phases 0–5**:
- **Phase 0 (Current Baseline)**: Git hygiene & documentation complete. Legacy backend (`server/app.js`) and legacy Create React App frontend (`client/src/App.js`) are preserved intact prior to Phase 1–5 implementation.
- **Phases 1–2 (Security & Backend Refactor)**: `bcrypt` hashing, JWT Bearer auth, Zod validation, `helmet`/rate limits, layered `server/src/`, pooled `mysql2/promise` DB, atomic balance fixes, versioned SQL migrations (`001`–`006`), OpenAPI at `/api/docs`.
- **Phase 3 (Frontend Modernization)**: Vite + React 19 + strict TypeScript + CSS Modules & CSS Variables (`tokens.css`) + WCAG 2.1 AA accessibility.
- **Phase 4 (Testing, Docker & CI)**: Local-first automated test suites (Vitest + Supertest + RTL + Playwright/axe), `docker-compose.yml`, and GitHub Actions CI.
- **Phase 5 (Feature Packs 5.1–5.7)**: Inline transaction edit/delete, goal contributions, analytics & trend charts, monthly budgets, recurring transactions, CSV import/export, custom categories & multi-currency, user profile, Dark/Light theme, `EN`/`ES` i18n, and real password reset.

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

### 2. Initialize the Database
- **Phase 0 Baseline**: Import `db.sql` into your local MySQL/MariaDB instance (`CREATE DATABASE financial_manager;` and execute `db.sql`).
- **Phase 2+ Target**: Run versioned idempotent migrations:
  ```powershell
  cd server
  npm run migrate
  ```

### 3. Run Backend (`server/`)
```powershell
cd server
npm install
# Phase 0 baseline:
node app.js
# Phase 2+ target:
# npm run dev
```
The API listens on `http://localhost:5000` (check health via `GET /api/ping-db`).

### 4. Run Frontend (`client/`)
```powershell
cd client
npm install
# Phase 0 baseline (Create React App on port 3000):
npm start
# Phase 3+ target (Vite + TypeScript on port 5173):
# npm run dev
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

- **Architecture Specification**: See [`docs/architecture.md`](docs/architecture.md) for frontend/backend module boundaries, migration history (`001`–`006`), and the legacy-vs-target roadmap.
- **API & Route Contract**: See [`docs/api-contract.md`](docs/api-contract.md) for all `/api/*` endpoints, JWT payload/headers, error envelopes (`{ error, code, details }`), and client routes.
- **Interactive API Docs (Phase 2+ dev)**: `GET http://localhost:5000/api/docs` (Swagger UI serving `server/docs/openapi.yaml`).
