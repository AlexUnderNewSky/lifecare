# LifeCare 🌿

**A full-stack wellness tracker: build habits, journal your mood and log your nutrition — in one place.**

[![CI](https://github.com/AlexUnderNewSky/lifecare/actions/workflows/ci.yml/badge.svg)](https://github.com/AlexUnderNewSky/lifecare/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=black)
![NestJS](https://img.shields.io/badge/NestJS-11-e0234e?logo=nestjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169e1?logo=postgresql&logoColor=white)

| Dashboard                                    | Habits                                          |
| -------------------------------------------- | ----------------------------------------------- |
| ![Dashboard](docs/screenshots/dashboard.jpg) | ![Habits](docs/screenshots/habits.jpg)          |
| **Nutrition**                                | **Mood journal (dark mode)**                    |
| ![Nutrition](docs/screenshots/nutrition.jpg) | ![Mood journal](docs/screenshots/mood-dark.jpg) |

## Features

- **Habit tracker**: flexible weekly schedules (every day, weekdays, custom days), one-tap check-ins on a week grid, **current & best streaks**, weekly progress.
- **Mood journal**: daily check-in (mood, energy, stress on a 1–5 scale, sleep hours, tags, note), 30-day trend chart, averages and top tags.
- **Nutrition log**: meals by type with calories & macros, daily summary against personal goals, 7-day calories chart with a goal line.
- **Dashboard**: today at a glance (habits you can tick off right there, mood, calories ring), plus a "calories vs. mood" weekly chart.
- **Accounts**: registration/login with JWT access + rotating refresh tokens in an httpOnly cookie; personal nutrition goals in settings.
- Responsive layout (mobile drawer), **light/dark theme**, toasts, skeleton loaders, empty and error states.

## Tech stack

| Layer    | Tools                                                                                                                  |
| -------- | ---------------------------------------------------------------------------------------------------------------------- |
| Frontend | React 18, TypeScript, Vite, MUI v5, TanStack Query v5, React Hook Form + Zod, React Router v6, Recharts, Day.js, Axios |
| Backend  | Node.js, NestJS 11, TypeORM, PostgreSQL 16, class-validator, Swagger (OpenAPI), Helmet, Throttler                      |
| Auth     | JWT (access in memory, refresh in httpOnly cookie), bcrypt, refresh-token rotation with reuse detection                |
| Testing  | Jest + Supertest (unit & e2e on real PostgreSQL), Vitest + React Testing Library + MSW                                 |
| Tooling  | npm workspaces monorepo, ESLint 9 (flat config), Prettier, GitHub Actions, Docker Compose                              |

## Engineering highlights

Things worth looking at in the code:

- **Secure session handling** ([auth.service.ts](apps/api/src/auth/auth.service.ts), [client.ts](apps/web/src/api/client.ts))
  - The access token lives only in memory; the session is restored on reload through an httpOnly, `SameSite=Lax` refresh cookie scoped to `/api/auth`.
  - Refresh tokens are **rotated** on every use, and only their SHA‑256 hash is stored. If someone presents an old token, the server treats it as theft and revokes the session.
  - Why SHA‑256 and not bcrypt for tokens: bcrypt ignores input after 72 bytes, and JWTs share a long common prefix.
  - The Axios interceptor retries a request once after a 401 and **de-duplicates concurrent refreshes**, which matters because tokens are single-use.
- **Timezone-safe calendar dates**: days travel as `YYYY-MM-DD` strings in the user's local calendar and are stored as PostgreSQL `DATE`. The `pg` parser is configured to return them as plain strings, and all date math runs in UTC ([date.util.ts](apps/api/src/common/utils/date.util.ts)).
- **Streak algorithm** that respects schedules: unscheduled days are skipped and "today" doesn't break a streak until it's over. It is a pure, fully unit-tested function ([streak.util.ts](apps/api/src/habits/streak.util.ts)).
- **Optimistic UI**: habit check-ins update every cached habits list _and_ the dashboard instantly, roll back on error, and re-sync streaks from the server afterwards ([habits/hooks.ts](apps/web/src/features/habits/hooks.ts)).
- **SQL aggregation**: per-day nutrition totals with `GROUP BY` that are zero-filled for empty days, and tag frequency via `unnest()` ([nutrition.service.ts](apps/api/src/nutrition/nutrition.service.ts), [mood.service.ts](apps/api/src/mood/mood.service.ts)).
- **Data isolation**: every query is scoped by user. Another user's resource returns `404` rather than `403`, so the API doesn't reveal that it exists. This is covered by an e2e test.
- **Validation on both sides**: `class-validator` DTOs with whitelisting on the API, and Zod schemas with friendly number parsing on the client (for example `"10,5"` → `10.5`).
- **Idempotent REST design**: `PUT/DELETE /habits/:id/check-ins/:date` and `PUT /mood/:date` (one entry per day).
- **Hand-written migrations** (no `synchronize`), a deterministic seed script, env validation on startup, Swagger docs, rate-limited auth routes, and route-level code splitting.

## Architecture

```
lifecare/
├── apps/
│   ├── api/                      # NestJS REST API
│   │   ├── src/
│   │   │   ├── auth/             # register / login / refresh / logout
│   │   │   ├── users/            # profile & nutrition goals
│   │   │   ├── habits/           # habits, check-ins, streak calculation
│   │   │   ├── mood/             # daily mood entries & stats
│   │   │   ├── nutrition/        # meals & daily totals
│   │   │   ├── dashboard/        # one-request aggregation for the home page
│   │   │   ├── common/           # guards, decorators, pipes, date utils
│   │   │   └── database/         # TypeORM config, migrations, seed
│   │   └── test/                 # e2e tests (Supertest + PostgreSQL)
│   └── web/                      # React SPA
│       └── src/
│           ├── api/              # axios client, types, query keys
│           ├── features/         # auth, dashboard, habits, mood, nutrition, settings
│           ├── components/       # layout & shared UI
│           ├── lib/ theme/ app/  # helpers, MUI theme, providers & router
│           └── test/             # MSW server, render helpers
├── docker-compose.yml
└── .github/workflows/ci.yml
```

### REST API

All routes are prefixed with `/api`. Interactive docs are at **http://localhost:3000/api/docs**.

| Method           | Route                                   | Description                                      |
| ---------------- | --------------------------------------- | ------------------------------------------------ |
| `POST`           | `/auth/register` · `/auth/login`        | Create a session (access token + refresh cookie) |
| `POST`           | `/auth/refresh` · `/auth/logout`        | Rotate / revoke the refresh token                |
| `GET` `PATCH`    | `/users/me`                             | Profile and nutrition goals                      |
| `GET` `POST`     | `/habits?from&to&today`                 | Habits with check-ins in range and streaks       |
| `PATCH` `DELETE` | `/habits/:id`                           | Update / delete a habit                          |
| `PUT` `DELETE`   | `/habits/:id/check-ins/:date`           | Mark / unmark a day                              |
| `GET`            | `/mood?from&to` · `/mood/stats?from&to` | Entries and aggregated stats                     |
| `PUT` `DELETE`   | `/mood/:date`                           | Upsert / delete the entry for a day              |
| `GET` `POST`     | `/nutrition/meals?date`                 | Meals for a day                                  |
| `PATCH` `DELETE` | `/nutrition/meals/:id`                  | Update / delete a meal                           |
| `GET`            | `/nutrition/summary?from&to`            | Zero-filled daily totals                         |
| `GET`            | `/dashboard?date`                       | Everything for the home page in one call         |
| `GET`            | `/health`                               | Liveness + DB check                              |

## Getting started

**Requirements:** Node.js 20+, plus Docker (or any PostgreSQL 14+).

```bash
git clone https://github.com/AlexUnderNewSky/lifecare.git
cd lifecare
npm install

# 1. Start PostgreSQL
npm run db:up

# 2. Configure the API
cp apps/api/.env.example apps/api/.env

# 3. (optional) Load a demo account with 6 weeks of data
npm run seed

# 4. Run API (http://localhost:3000) and web (http://localhost:5173)
npm run dev
```

Migrations run automatically when the API starts. Demo account: **`demo@lifecare.dev` / `Demo12345`** (the login page also has a "Use demo account" button).

To run the whole stack in containers instead, use `docker compose --profile full up --build` and open http://localhost:8080.

## Scripts

| Command                                                                  | What it does                                                             |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| `npm run dev`                                                            | API (watch mode) + Vite dev server                                       |
| `npm run build`                                                          | Production build of both apps                                            |
| `npm test`                                                               | Unit/component tests for both apps                                       |
| `npm run test:e2e -w apps/api`                                           | API e2e tests (needs PostgreSQL in `DATABASE_URL`; **truncates tables**) |
| `npm run lint` / `npm run typecheck` / `npm run format`                  | Code quality                                                             |
| `npm run seed`                                                           | Recreate the demo account                                                |
| `npm run migration:generate -w apps/api -- src/database/migrations/Name` | Generate a migration from entity changes                                 |

## Testing

- **API unit tests (Jest)**: the streak algorithm, date utilities, and `AuthService` (password hashing, generic login errors, refresh-token rotation and reuse detection).
- **API e2e tests (Jest + Supertest)** run against a real PostgreSQL instance (a service container in CI). They cover auth flows, validation, streaks, cross-user isolation, the mood upsert and stats, and nutrition totals.
- **Web tests (Vitest + RTL + MSW)** cover:
  - login with the real `AuthProvider` and route guards (redirects, server errors, session restore);
  - the habits page (rendering, optimistic check-in and rollback, form validation);
  - nutrition components and schema parsing;
  - date helpers.

## Roadmap

- [ ] Playwright end-to-end tests for the main user flows
- [ ] Water intake tracker and weekly reports
- [ ] Reminders (email / push) for unchecked habits
- [ ] PWA with offline check-ins
- [ ] i18n (EN / RU)
- [ ] CSV export of personal data

## License

[MIT](LICENSE)
