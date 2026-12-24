# AGRINEX Backend

Hono API running natively on Bun, backed by PostgreSQL (`pg`). The database schema (`db/schema.sql`) is applied automatically on startup.

## Setup

```bash
cd backend
bun install
cp .env.example .env   # adjust AUTH_SECRET etc.
```

## Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start Hono with watch mode on http://localhost:3000 |
| `bun run start` | Production start |
| `bun run lint` | TypeScript check (`tsc --noEmit`) |

## Environment (`backend/.env`)

Bun loads `backend/.env` automatically and `src/index.ts` also loads it explicitly (so the server works from any working directory).

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (default `postgresql://agrinex:agrinex@localhost:5433/agrinex`) |
| `PORT` | API port (default `3000`) |
| `AUTH_SECRET` | Secret used to sign auth tokens — change in production |
| `ADMIN_NOTIFICATION_EMAIL` | Optional admin notification recipient |
| `EMAIL_PROVIDER` | Email API provider for verification emails: `resend`, `brevo`, `sendgrid`, `webhook` or `console` (default) |
| `EMAIL_API_KEY` | API key for the chosen email provider |
| `EMAIL_FROM` / `EMAIL_FROM_NAME` | Verified sender address and display name |
| `EMAIL_REPLY_TO` | Optional reply-to address |
| `APP_URL` | Public URL of the site used to build verification links (`?verify-email=...`) |
| `EMAIL_VERIFICATION_TTL_HOURS` | Verification link lifetime in hours (default `24`, max `168`) |
| `EMAIL_WEBHOOK_URL` | Optional HTTPS webhook for transactional email relay (`/api/notify` or `EMAIL_PROVIDER=webhook`) |
| `CORS_ORIGIN` | Allowed browser origin (default `*`) |

## Email API integration (verification emails)

All email-provider code lives in **`backend/src/email/`** (see `backend/src/email/README.md`). To connect your email API, set `EMAIL_PROVIDER` and `EMAIL_API_KEY` in `backend/.env`, then set `EMAIL_FROM` and `APP_URL`.

- `resend` → `https://api.resend.com/emails`
- `brevo` → `https://api.brevo.com/v3/smtp/email`
- `sendgrid` → `https://api.sendgrid.com/v3/mail/send`
- `webhook` → HTTPS POST to `EMAIL_WEBHOOK_URL`
- `console` → development mode: logs the verification link and returns it as `devUrl` outside production

New accounts are created with `email_verified = FALSE`; the verification link opens the site with `?verify-email=<token>`, which calls `POST /api/auth/verify-email`. Tokens are stored hashed in `email_verification_tokens` and expire after `EMAIL_VERIFICATION_TTL_HOURS`.

## API Routes

| Area | Routes |
| --- | --- |
| Health | `GET /api/health` |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `POST /api/auth/forgot-password`, `POST /api/auth/verify-email`, `POST /api/auth/resend-verification` |
| Catalog | `GET /api/catalog` |
| Profile | `GET/PUT /api/users/me/profile` |
| Orders | `POST /api/orders`, `GET /api/orders/me` |
| Meetings | `POST /api/meetings`, `GET /api/meetings/me` |
| Leads | `POST /api/leads`, `GET /api/leads/me` |
| Admin | `/api/admin/orders`, `/api/admin/meetings`, `/api/admin/leads`, `/api/admin/users`, `/api/admin/backups`, `/api/admin/backups/status` |
| Catalog admin | `PUT/DELETE /api/products/:id`, `PUT/DELETE /api/projects/:id`, `PUT/DELETE /api/articles/:id` |
| Notifications | `POST /api/notify` |

## Docker

```bash
docker build -t agrinex-backend .
docker run --rm -p 3000:3000 --env-file backend/.env agrinex-backend
```

For the full stack (PostgreSQL + backend + frontend), run from the repository root:

```bash
docker compose up --build
```

Compose loads `backend/.env` into the container (if present) and overrides `PORT` and `DATABASE_URL` so the API connects to the `postgres` service. Compose-level overrides can be passed via shell environment (all have defaults): `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT` (5433), `BACKEND_PORT` (3000), `FRONTEND_PORT` (8080).

## Legacy Firebase files

`firestore.rules`, `firestore.rules.test.ts`, `firebase-blueprint.json`, `firebase-applet-config.json`, `security_spec.md`, and `eslint.config.js` are kept for reference only; the running backend uses PostgreSQL/Hono.
