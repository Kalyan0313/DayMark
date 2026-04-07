# Backend

## Setup

1. Copy `.env.example` to `.env` and set **`JWT_ACCESS_SECRET`** (≥32 characters).
2. Start MongoDB (e.g. `docker compose up -d` from repo root).
3. `npm install`
4. `npm run dev`

## Health

`GET /api/v1/health`

## Auth (`/api/v1/auth`)

| Method | Path | Notes |
|--------|------|--------|
| `POST` | `/register` | Body: `{ email, password, name? }`. Sets **httpOnly** `refreshToken` cookie; returns `{ accessToken, user }`. |
| `POST` | `/login` | Body: `{ email, password }`. Same cookie + JSON. |
| `POST` | `/refresh` | Uses `refreshToken` cookie; rotates refresh token; returns new `{ accessToken, user }`. |
| `POST` | `/logout` | Clears refresh cookie; revokes stored refresh token. |
| `GET` | `/me` | Header: `Authorization: Bearer <accessToken>`. Returns `{ user }`. |

Use **`credentials: 'include'`** on the frontend for cookie-based refresh.

## Goals (`/api/v1/goals`)

All routes require **`Authorization: Bearer <accessToken>`**.

| Method | Path | Body / notes |
|--------|------|----------------|
| `GET` | `/` | List goals for the user. |
| `POST` | `/` | `{ title, description?, status?, startDate?, targetDate? }` (dates `YYYY-MM-DD`). |
| `GET` | `/:id` | Single goal. |
| `PATCH` | `/:id` | Partial update; at least one field. |
| `DELETE` | `/:id` | Remove goal. |
| `GET` | `/:id/outline` | Saved outline or `{ outline: null }`. |
| `POST` | `/:id/outline/draft` | Body `{ promptContext? }`. Returns `{ draft: { sections } }` (not saved). Requires `GOOGLE_AI_API_KEY`. Rate limited. |
| `PUT` | `/:id/outline` | Body `{ sections, source?: 'ai' \| 'manual' }`. Saves outline. |

## Tasks (`/api/v1/tasks`)

| Method | Path | Body / notes |
|--------|------|----------------|
| `GET` | `/?date=YYYY-MM-DD` | List tasks for that calendar day. |
| `POST` | `/` | `{ date, title, status?, goalId?, outlineItemId?, estimatedMinutes?, actualMinutes? }`. |
| `PATCH` | `/:id` | Partial update; `goalId` must belong to the user if set. |
| `DELETE` | `/:id` | Remove task. |

## Day reviews (`/api/v1/reviews`)

| Method | Path | Notes |
|--------|------|--------|
| `GET` | `/day?date=YYYY-MM-DD` | `{ review: null }` if none yet. |
| `POST` | `/day` | Upsert: `{ date, completedTaskIds?, wastedTimeMinutes?, reflection?, mood? }`. Task ids must belong to the user and match `date`. |

## Analytics (`/api/v1/analytics`)

| Method | Path | Notes |
|--------|------|--------|
| `GET` | `/summary?from=YYYY-MM-DD&to=YYYY-MM-DD&goalId=` | Returns `{ summary: { from, to, goalId, series[] } }`. Each day: `tasksTotal`, `tasksDone`, `tasksDoneWithGoal`, `wastedMinutes` (from reviews). Optional `goalId` limits tasks to that goal. Max range ~400 days. |

## Users (`/api/v1/users`)

| Method | Path | Notes |
|--------|------|--------|
| `PATCH` | `/me` | Body (at least one field): `name?`, `timezone?` (IANA string or `null` to clear), `weekStartsOn?` (`monday` \| `sunday` or `null` to clear). Returns `{ user }` with public profile fields. |

## Errors

JSON shape: `{ "error": { "message": string, "code"?: string } }`.

Common `code` values: `VALIDATION_ERROR`, `UNAUTHORIZED`, `NOT_FOUND`, `RATE_LIMITED`, `AI_RATE_LIMITED`, `EMAIL_IN_USE`, `INTERNAL_ERROR`, `GEMINI_QUOTA`, `GEMINI_MODEL`, `GEMINI_ERROR`.

## Gemini outline drafts (troubleshooting)

If you see **429** / `GEMINI_QUOTA` / “quota exceeded” from Google:

- **Wait** and retry (per-minute limits reset quickly).
- Set **`GOOGLE_AI_MODEL`** to another model your project allows (e.g. `gemini-2.5-flash-lite` in `.env.example`; see [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits)).
- In [Google AI Studio](https://aistudio.google.com/), confirm the API key’s project still has free-tier quota or **enable billing** for higher limits.
- **`limit: 0`** in the error usually means no quota left for that model on the free tier, or the model is restricted for the project—try another model id or a new key/project.

## Rate limits (approximate)

| Scope | Window | Limit |
|-------|--------|------|
| Global `/api` | 15 min | 300 requests / IP |
| Login & register | 15 min | 10 / IP |
| Refresh | 15 min | 30 / IP |
| Logout | 15 min | 60 / IP |
| AI outline draft | 1 hour | 15 / IP |

## Logging

In **production**, startup and DB connect emit **JSON lines** to stdout (`ts`, `level`, `msg`, fields). Unhandled errors are logged with `unhandled_error` (no stack in production).

## Production checklist

- **HTTPS** for the API and the Next.js app so cookies and tokens are not sent in clear text.
- Set **`NODE_ENV=production`**, strong **`JWT_ACCESS_SECRET`**, and **`CORS_ORIGIN`** to your real frontend URL.
- **`trust proxy`** is enabled in production (`app.set('trust proxy', 1)`) so rate limiting uses the client IP behind a reverse proxy; configure your proxy to set `X-Forwarded-*` correctly.
- Run `npm audit` regularly; fix or accept risk for dev-only tooling issues.
