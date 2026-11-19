# AGENTS.md — Financial Manager Engineering & Agent Rules

Operational guidelines, architecture contracts, security invariants, and tooling rules for AI agents and contributors working in `financial-manager`.

---

## 1. Architecture Map & Phase Status

This repository is undergoing a structured multi-phase modernization (`Phases 0–5`). Always distinguish the **Phase 0 Baseline** (currently on disk) from the **Target Architecture** (delivered across Phases 1–5):

| Layer | Phase 0 Baseline (Current) | Target Architecture (Phases 2–5) |
|---|---|---|
| **Frontend (`client/`)** | Create React App (`react-scripts@5.0.1`), `.js` files, inline `styles` objects, port `3000`, accidental backend deps in `client/package.json` | **Vite + React 19 + strict TypeScript (`.tsx`/`.ts`) + CSS Modules (`*.module.css`) & CSS Variables (`src/styles/tokens.css`)**, port `5173`, `AuthContext`, `ProtectedRoute`, centralized `apiClient` (`VITE_API_URL`), `ThemeContext`, `I18nContext` (`EN`/`ES`), Chart.js via `react-chartjs-2`, WCAG 2.1 AA with native `<dialog>` modals |
| **Backend (`server/`)** | Flat `server/app.js`, `server/db.js` (single connection), `routes/`, `controllers/`, broken `package.json` `"main": "index.js"`, undeclared `body-parser`, plaintext passwords, `:userId` IDOR | **Express 5 layered clean architecture (`server/src/`)**: `config/`, `db/`, `middleware/`, `validators/`, `routes/`, `controllers/`, `services/`, `repositories/`, `docs/openapi.yaml` (`/api/docs` in non-prod), `mysql2/promise` pool, `bcrypt` + JWT + `zod` + `helmet` + rate limiting |
| **Database (`db.sql` -> `server/migrations/`)** | Manual `db.sql` import (`users`, `categories`, `transactions`, `balances`, `goals`) | Versioned, idempotent SQL migrations `001`–`006` tracked in `schema_migrations`, compatible with both **MySQL 8** and **local XAMPP MariaDB 10.4.32** |
| **Testing & Infra** | No automated tests, no Docker, no CI | Vitest + Supertest (`server/tests/`), Vitest + RTL (`client/src/**/*.test.*`), Playwright + `@axe-core/playwright` (`e2e/`), `docker-compose.yml`, `.github/workflows/ci.yml` |

### Locked-In Architectural Choices (Non-Negotiable)
- **Frontend Styling**: Use **CSS Modules (`*.module.css`) + CSS Variables (`src/styles/tokens.css`)** ONLY. **Do NOT install Tailwind CSS** and **do NOT keep or use `styled-components`**.
- **API Prefix**: All endpoints live under **`/api/*`** (e.g., `/api/auth/*`, `/api/transactions/*`, `/api/goals/*`, `/api/categories/*`, `/api/users/*`, `/api/analytics/*`, `/api/budgets/*`, `/api/recurring/*`). **Do NOT use `/api/v1/*`.**
- **JWT Transport**: `Authorization: Bearer <token>` header (no cookie-based session refactor).
- **Mobbin MCP Restriction**: **Do NOT call `mobbin_mobbin` MCP tools** or fabricate Mobbin references (Mobbin MCP requires a paid plan). Build UI directly with `modern-web-guidance` + `ui-ux-accessibility-a11y` + CSS Variables.
- **Git Secret Remediation**: `.env` files were untracked from `HEAD` only (`git rm --cached`). **Never rewrite Git history** unless explicitly requested by the repository owner.

---

## 2. Repository Folder Conventions

Target monorepo layout:

```text
financial-manager/
├── .gitignore
├── AGENTS.md
├── README.md
├── db.sql                          # Legacy Phase 0 baseline schema
├── docker-compose.yml              # Phase 4 container stack (mysql:8, server, client)
├── .github/workflows/ci.yml        # Phase 4 CI pipeline
├── docs/
│   ├── architecture.md
│   └── api-contract.md
├── e2e/                            # Opaque-box Playwright + axe-core E2E suite
├── server/
│   ├── .env.example
│   ├── Dockerfile                  # Phase 4
│   ├── package.json                # Target "main": "src/server.js" (Phase 2)
│   ├── docs/openapi.yaml           # Phase 2 OpenAPI 3.x spec
│   ├── migrations/                 # Phase 2 & 5 idempotent SQL migrations (001–006)
│   │   ├── 001_initial_schema.sql
│   │   ├── 002_add_indexes_and_constraints.sql
│   │   ├── 003_add_budgets.sql
│   │   ├── 004_add_recurring_transactions.sql
│   │   ├── 005_user_categories_and_currency.sql
│   │   └── 006_password_resets.sql
│   ├── src/                        # Phase 2+ layered backend
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/                 # env.js, db.js
│   │   ├── db/                     # migrate.js
│   │   ├── middleware/             # authMiddleware.js, validate.js, errorHandler.js, rateLimiter.js
│   │   ├── validators/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   └── repositories/
│   └── tests/                      # Phase 4 Vitest + Supertest suite
└── client/
    ├── .env.example
    ├── Dockerfile                  # Phase 4
    ├── nginx.conf                  # Phase 4
    ├── index.html                  # Phase 3 Vite entry
    ├── tsconfig.json               # Phase 3 strict TypeScript
    ├── vite.config.ts              # Phase 3 Vite config
    ├── package.json
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── api/
        ├── context/                # AuthContext.tsx, ThemeContext.tsx, I18nContext.tsx
        ├── styles/                 # tokens.css, global.css
        ├── utils/                  # currency.ts, csv.ts
        ├── components/             # *.tsx, *.module.css
        └── pages/                  # *.tsx, *.module.css
```

---

## 3. Commands (`dev`, `build`, `test`, `lint`, `migrate`)

### Host Runtime Prerequisites
- **Node.js**: `v24.16.0` (Node `>= 22`), **npm**: `11.13.0`, **Git**: `2.35.1+`.
- **Windows TLS Requirement**: On this Windows host, `npm install`, `npm audit`, and Playwright browser downloads **require**:
  ```powershell
  $env:NODE_OPTIONS = "--use-system-ca"
  ```
- **Local-First Database**: Docker is not installed on the primary dev host. Local verification uses an isolated local MySQL-protocol DB (e.g., `C:\xampp\mysql\bin\mysqld.exe` MariaDB `10.4.32` with an isolated `--datadir` and test port, or local MySQL/PostgreSQL if configured).

### Command Matrix (Phase 0 Baseline vs. Target Phases 2–4)

| Scope | Action | Phase 0 Baseline (Current) | Target (Phases 2–4) |
|---|---|---|---|
| `server/` | Start / Dev | `node app.js` (`package.json` `"main": "index.js"` is broken) | `npm start` / `npm run dev` (`node --watch src/server.js`) |
| `server/` | DB Migrate | Import `db.sql` manually | `npm run migrate` (`node src/db/migrate.js`) |
| `server/` | Test | *(Not yet implemented — `npm test` exits `1`)* | `npm test` (Vitest + Supertest) |
| `server/` | Lint | *(Not yet configured)* | `npm run lint` |
| `server/` | Audit | `NODE_OPTIONS=--use-system-ca npm audit --omit=dev` | `npm audit --omit=dev` (0 high/critical) |
| `client/` | Dev | `npm start` (CRA on port `3000`) | `npm run dev` (Vite on port `5173`) |
| `client/` | Build / Typecheck | `npm run build` (CRA) | `npm run typecheck && npm run build` (`tsc --noEmit && vite build`) |
| `client/` | Test | `npm test` (CRA Jest) | `npm test` (Vitest + React Testing Library) |
| `client/` | Lint | *(CRA ESLint)* | `npm run lint` |
| `e2e/` | E2E & A11y | *(Created in E2E Track / Phase 4)* | `npx playwright test` (with `NODE_OPTIONS=--use-system-ca`) |

---

## 4. Auth & Security Invariants

Every backend and frontend change from Phase 1 onward MUST preserve these invariants:

1. **Password Storage**: Hash with `bcrypt` cost factor `12` (`$2b$12$...`). Never store or log plaintext passwords or reset tokens.
2. **JWT Verification**: Issue signed tokens with `sub: String(user.id)`, `email`, `exp` (`JWT_EXPIRES_IN`), `iss: "financial-manager"`, `aud: "financial-manager-client"`. Verify `iss`, `aud`, and signature via `requireAuth` (`Authorization: Bearer <token>`).
3. **Zero IDOR / Strict Ownership**: Never accept `:userId` in protected routes (`/api/transactions/*`, `/api/goals/*`, `/api/budgets/*`, `/api/recurring/*`, `/api/analytics/*`, `/api/users/me`). Derive `userId` exclusively from `req.user.id` and enforce `WHERE id = ? AND user_id = ?` on all single-resource reads/mutations.
4. **Input Validation & Body Limits**: Validate `body`, `params`, and `query` via `zod` middleware; use `express.json({ limit: "100kb" })` (never undeclared `body-parser`).
5. **Parameterized SQL & Atomic Transactions**: Use `mysql2/promise` pool with `?` placeholders only (never string interpolation). Wrap multi-step balance/goal/recurring/import mutations in `withTransaction` (`BEGIN` / `COMMIT` / `ROLLBACK`).
6. **HTTP Hardening & Error Envelope**: Enable `helmet()`, env-driven `CORS_ORIGIN` (never `*` with credentials), and `express-rate-limit` on `/api/auth/*` and `/api`. Return `{ error, code, details? }` from the 4-argument `errorHandler(err, req, res, next)` — **never leak `stack` or raw SQL errors in production**.
7. **CSV Formula Sanitization**: Prefix cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with `'` in CSV exports.
8. **Git & Secret Hygiene**: Never commit `.env`, `.env.*` (except `.env.example`), `node_modules/`, or test credentials. Keep `npm audit --omit=dev` at 0 high/critical vulnerabilities.

---

## 5. Browser Support & Modern Web Policy (`modern-web-guidance`)

- **Target Baseline**: Evergreen modern browsers (**Baseline Widely Available** — `last 2 Chrome, Edge, Firefox, Safari` / `>0.2%, not dead`) without legacy/IE11 polyfills.
- **Newly Available Features**: Allowed only with progressive enhancement or a lightweight (`<= 20` lines) dependency-free fallback.
- **Required Native Patterns**:
  - Native `<dialog>` via React `ref` (`showModal()` / `close()`) for accessible modals with automatic focus trapping, `Escape` key handling, and backdrop click light-dismiss.
  - `useId()` for unique form label/input/error associations (`htmlFor`, `aria-describedby`, `aria-invalid`).
  - CSS Custom Properties (`tokens.css` with `data-theme="light"|"dark"` + `prefers-color-scheme`), CSS Grid / Flexbox, `:focus-visible`, `Intl.NumberFormat`, and WCAG 2.1 AA (`>= 4.5:1` text contrast).

---

## 6. Skill & MCP Routing Rules

Activate **only** the skills and MCP tools matching the active phase. **Never load unrelated domain skills** (science, bioinformatics, Arduino/hardware, Angular, etc.) and **never call Mobbin MCP tools**.

| Phase | Required Skills | Preferred MCPs |
|---|---|---|
| **Phase 0 (Git & Security Hygiene)** | `git-workflow-and-commits`, `app-security-hardening` | — |
| **Phase 1 (Security & Auth)** | `app-security-hardening`, `api-design-openapi` | `context7`, `sequential-thinking` |
| **Phase 2 (Backend & DB)** | `dotnet-node-api-performance`, `api-design-openapi`, `multi-db-performance` | `context7`, `sequential-thinking` |
| **Phase 3 (Frontend & WCAG 2.1 AA)** | `modern-web-guidance` (**execute FIRST before HTML/CSS/DOM tasks**), `ui-ux-accessibility-a11y` | `context7`, `playwright` |
| **Phase 4 (Testing, Docker, CI)** | `systematic-debugging-tdd`, `docker-and-compose`, `cicd-github-actions` | `playwright`, `github` |
| **Phase 5 (Feature Packs 5.1–5.7)** | `api-design-openapi`, `multi-db-performance`, `modern-web-guidance`, `ui-ux-accessibility-a11y` | `context7`, `playwright` |

---

## 7. Token-Optimization & Model-Tiering Rules

1. **Model Tiering**:
   - **Coordinator (`inherit` / Gemini 4 Neon Medium)**: Cross-cutting architecture, security/IDOR reviews, DB transaction atomicity, integration review.
   - **`flash`**: Well-scoped CRUD controllers/routes, Zod schemas, Vite config, React components, Docker/CI configs, Playwright E2E/a11y runs.
   - **`flash_lite`**: Boilerplate, `.gitignore`, `.env.example`, documentation scaffolding, static legal pages (`Terms`, `Privacy`, `Support`), test fixtures.
   - **`pro`**: Reserved strictly for complex SQL deadlocks or concurrency bugs.
2. **Context Hygiene**: Compact context between phases; pass exact file paths and acceptance criteria in subagent dispatches; keep `node_modules/` and build artifacts out of searches and commits.
