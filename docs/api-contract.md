# API & Route Contract — Financial Manager

Authoritative REST API and frontend route contract for `server/`, `client/`, and `e2e/` across Phases 0–5. All endpoints live under `/api/*` (never `/api/v1/*`).

---

## 1. Authentication, Headers & Error Envelope

### JWT Transport (Phase 1+)
- **Header**: `Authorization: Bearer <token>`
- **Signing Claims**:
  - `sub`: `String(user.id)`
  - `email`: `user.email`
  - `iss`: `"financial-manager"`
  - `aud`: `"financial-manager-client"`
  - `exp`: configured via `JWT_EXPIRES_IN` (e.g., `1h`)
- Protected routes derive `userId` exclusively from `req.user.id`. Any `:userId` URL parameter is eliminated in Phase 1.

### Standard Error Envelope (Phase 2+)
```json
{
  "error": "Human-readable message",
  "code": "ERROR_CODE",
  "details": []
}
```
- `details` is optional (included on `400`/`422` Zod validation errors).
- In `NODE_ENV=production`, `500` responses NEVER expose `err.stack` or raw SQL errors.

### Standard HTTP Status Codes
| Code | Meaning |
|---|---|
| `200` | OK |
| `201` | Resource created |
| `400` / `422` | Request validation error (Zod) or invalid input |
| `401` | Missing/invalid/expired JWT or invalid login credentials |
| `403` | Forbidden (e.g., modifying global category or cross-user resource) |
| `404` | Resource not found or not owned by authenticated user |
| `409` | Conflict (duplicate email/category or category referenced by existing records) |
| `429` | Rate limit exceeded |
| `500` | Internal server error |

---

## 2. REST API Endpoints

### Health & Documentation
| Method | Path | Auth | Phase | Request | Response |
|---|---|---|---|---|---|
| `GET` | `/api/ping-db` | Public | 0 / 2 | — | `200 { "ok": true, "status": "connected" }` |
| `GET` | `/api/docs` | Public (non-prod) | 2 | — | Swagger UI serving `server/docs/openapi.yaml` (`bearerAuth`) |

### Authentication (`/api/auth/*`)
| Method | Path | Auth | Phase | Request Body | Response |
|---|---|---|---|---|---|
| `POST` | `/api/auth/register` | Public (rate-limited) | 1 | `{ name, email, password }` | `201 { success: true, token, user: { id, name, email, currency } }` |
| `POST` | `/api/auth/login` | Public (rate-limited) | 1 | `{ email, password }` | `200 { success: true, token, user: { id, name, email, currency } }` |
| `POST` | `/api/auth/change-password` | JWT | 5.7 | `{ currentPassword, newPassword }` | `200 { success: true, message }` |
| `POST` | `/api/auth/forgot-password` | Public (rate-limited) | 5.7 | `{ email }` | `200 { success: true, message }` *(uses `SMTP_*` if configured; otherwise safe dev console fallback)* |
| `POST` | `/api/auth/reset-password` | Public (rate-limited) | 5.7 | `{ token, newPassword }` | `200 { success: true, message }` |

### Users (`/api/users/*`)
| Method | Path | Auth | Phase | Request Body | Response |
|---|---|---|---|---|---|
| `GET` | `/api/users/me` | JWT | 5.7 | — | `200 { user: { id, name, email, currency, created_at } }` |
| `PATCH` | `/api/users/me` | JWT | 5.7 | `{ name?, currency? }` | `200 { user: { id, name, email, currency } }` |

### Categories (`/api/categories/*`)
| Method | Path | Auth | Phase | Request | Response |
|---|---|---|---|---|---|
| `GET` | `/api/categories` | Optional JWT | 0 / 5.6 | Query: `?type=income\|expense` | `200 { items: Category[] }` *(returns global `user_id IS NULL` categories, plus user custom categories when authenticated)* |
| `POST` | `/api/categories` | JWT | 1 / 5.6 | `{ name, type }` | `201 { category }` |
| `PUT` | `/api/categories/:id` | JWT | 5.6 | `{ name?, type? }` | `200 { category }` *(`403` on global category, `403`/`404` on other user)* |
| `DELETE` | `/api/categories/:id` | JWT | 5.6 | — | `200 { success: true }` *(`403` on global, `409` if referenced by transactions/budgets/recurring)* |

### Transactions (`/api/transactions/*` — ALL JWT)
| Method | Path | Phase | Request | Response |
|---|---|---|---|---|
| `GET` | `/api/transactions` | 2 / 5.2 | Query: `{ page=1, pageSize=20 (1..100), type?, categoryId?, startDate?, endDate?, search?, sort? }` | `200 { items, page, pageSize, totalCount }` |
| `POST` | `/api/transactions` | 1 / 2 | `{ categoryId, amount (>0), description?, date (YYYY-MM-DD) }` | `201 { transaction, balance }` *(atomic signed balance update, fixing first-expense sign)* |
| `PUT` | `/api/transactions/:id` | 2 / 5.1 | `{ categoryId?, amount?, description?, date? }` | `200 { transaction, balance }` *(atomic delta reconciliation)* |
| `DELETE` | `/api/transactions/:id` | 2 / 5.1 | — | `200 { success: true, balance }` *(atomic balance reversal)* |
| `GET` | `/api/transactions/balance` | 1 / 2 | — | `200 { balance: number }` |
| `GET` | `/api/transactions/spending` | 1 / 2 | Query: `?startDate=&endDate=` | `200 { items: [{ categoryId, categoryName, total }] }` |
| `DELETE` | `/api/transactions` | 1 / 2 | — | `200 { success: true, balance: 0 }` |
| `DELETE` | `/api/transactions/expenses` | 1 / 2 | — | `200 { success: true, balance }` |
| `PUT` | `/api/transactions/balance/reset` | 1 / 2 | — | `200 { success: true, balance: 0 }` |
| `GET` | `/api/transactions/export` | 5.5 | Query: `?format=csv` (+ optional filters) | `200` `text/csv; charset=utf-8` *(neutralizes leading `=`, `+`, `-`, `@`, `\t`, `\r` with `'`)* |
| `POST` | `/api/transactions/import` | 5.5 | `{ rows \| csvText, mapping?, dryRun? }` | `200`/`201` preview validation summary or atomic import + balance reconciliation |

### Goals (`/api/goals/*` — ALL JWT)
| Method | Path | Phase | Request Body | Response |
|---|---|---|---|---|
| `GET` | `/api/goals` | 1 / 2 | — | `200 { items: Goal[] }` |
| `POST` | `/api/goals` | 1 / 2 | `{ name, targetAmount (>0), currentAmount (>=0), monthlyContribution (>=0\|null), deadline? }` | `201 { goal }` |
| `PUT` | `/api/goals/:id` | 1 / 2 | `{ name?, targetAmount?, currentAmount?, monthlyContribution?, deadline? }` | `200 { goal }` |
| `DELETE` | `/api/goals/:id` | 1 / 2 | — | `200 { success: true }` |
| `DELETE` | `/api/goals` | 1 / 2 | — | `200 { success: true }` |
| `POST` | `/api/goals/:id/contribute` | 5.1 | `{ amount (>0) }` | `200 { goal, balance }` *(atomically updates `goals.current_amount` & `balances.current_balance`)* |

### Analytics, Budgets & Recurring (Phase 5.2–5.4 — ALL JWT)
| Method | Path | Phase | Request | Response |
|---|---|---|---|---|
| `GET` | `/api/analytics/monthly` | 5.2 | Query: `?months=6` (`1..24`) | `200 { months: [{ month: "YYYY-MM", income, expense, net, savingsRate }], summary: { totalIncome, totalExpense, savingsRate } }` |
| `GET` | `/api/budgets` | 5.3 | Query: `?month=YYYY-MM` | `200 { month, items: [{ id, categoryId, categoryName, monthYear, monthlyLimit, spent, percentage, status }] }` (`status`: `"On Track"` \| `"80% Warning"` \| `"Over Budget"`) |
| `PUT` | `/api/budgets` | 5.3 | `{ categoryId, monthlyLimit (>0), monthYear }` | `200 { budget }` |
| `GET` | `/api/recurring` | 5.4 | — | `200 { items: RecurringRule[] }` *(runs idempotent atomic materialization for due rules `next_run_date <= CURRENT_DATE`)* |
| `POST` | `/api/recurring` | 5.4 | `{ categoryId, amount (>0), description?, frequency ("weekly"\|"monthly"\|"yearly"), nextRunDate (YYYY-MM-DD), active? }` | `201 { item }` |
| `PATCH` | `/api/recurring/:id` | 5.4 | `{ active?, amount?, description?, frequency?, nextRunDate? }` | `200 { item }` |
| `DELETE` | `/api/recurring/:id` | 5.4 | — | `200 { success: true }` |

---

## 3. Frontend Routes (`client/`)

| Route | Access | Component | Notes |
|---|---|---|---|
| `/` | Public | `Login` | Redirects/navigates to `/dashboard` on auth |
| `/register` | Public | `Register` | User registration |
| `/forget` | Public | `Forget` | Password reset request (Phase 5.7 real flow) |
| `/reset-password` | Public | `ResetPassword` | Token password reset (Phase 5.7) |
| `/terms` | Public | `Terms` | Terms of service |
| `/privacy` | Public | `Privacy` | Privacy policy |
| `/docs` | Public | `Documentation` | App documentation |
| `/support` | Public | `Support` | Support page |
| `/dashboard` | Protected (`ProtectedRoute`) | `Dashboard` | Redirects to `/` if unauthenticated |
| `/settings` | Protected (`ProtectedRoute`) | `AccountSettings` | Profile, currency, password change, theme & language (Phase 5.7) |
| `*` | Public | `NotFound` | Accessible 404 fallback (Phase 3) |

---

## 4. Phase 0 Legacy Server Route Mapping (Deprecated)

Before Phase 1–2 completes, the legacy `server/routes/*.js` files expose unprotected routes with `:userId` parameters and `/add` suffixes. These are **deprecated** and replaced in Phase 1–2:

| Legacy Phase 0 Route | Target Phase 1–2 Replacement |
|---|---|
| `POST /api/transactions/add` | `POST /api/transactions` (JWT) |
| `GET /api/transactions/user/:userId` | `GET /api/transactions` (JWT + pagination/filters) |
| `GET /api/transactions/user/:userId/spending` | `GET /api/transactions/spending` (JWT) |
| `GET /api/transactions/user/:userId/balance` | `GET /api/transactions/balance` (JWT) |
| `DELETE /api/transactions/user/:userId` | `DELETE /api/transactions` (JWT) |
| `DELETE /api/transactions/user/:userId/expenses` | `DELETE /api/transactions/expenses` (JWT) |
| `PUT /api/transactions/user/:userId/balance/reset` | `PUT /api/transactions/balance/reset` (JWT) |
| `POST /api/goals/add` | `POST /api/goals` (JWT) |
| `GET /api/goals/:userId` | `GET /api/goals` (JWT) |
| `DELETE /api/goals/user/:userId` | `DELETE /api/goals` (JWT) |
