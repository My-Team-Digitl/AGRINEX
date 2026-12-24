# AGRINEX Frontend

Vite + React 19 + Tailwind CSS v4. Developed with the Vite dev server and served in production by a small Bun static server (`serve.ts`) that also proxies `/api/*` to the backend.

## Setup

```bash
cd frontend
bun install
cp .env.example .env   # optional: fill in Google Maps key / GA ID
```

## Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Vite dev server on http://localhost:5173, proxies `/api` to `http://localhost:3000` (`VITE_API_PROXY_TARGET` to override) |
| `bun run build` | Production build into `frontend/dist` |
| `bun run lint` | TypeScript check (`tsc --noEmit`) |
| `bun run start` | Serve `dist/` with `serve.ts` (default port `8080`, proxies `/api` to `BACKEND_URL`, default `http://localhost:3000`) |
| `bun run preview` | Vite preview server |

## Environment (`frontend/.env`)

| Variable | Purpose |
| --- | --- |
| `VITE_GOOGLE_MAPS_API_KEY` | Google Maps Platform API key, inlined at build time |
| `VITE_GA_MEASUREMENT_ID` | Optional Google Analytics 4 measurement ID (`G-XXXXXXXXXX`). When set, `gtag.js` is loaded and each SPA page view is tracked automatically (`frontend/src/utils/analytics.ts`) |
| `VITE_API_URL` | Optional absolute backend URL; empty means same-origin `/api` (dev proxy / `serve.ts` proxy) |
| `VITE_BASE_PATH` | Base path for the built bundle (`/` default, `./` for GitHub Pages) |

Vite loads these from `frontend/.env` (`envDir` is the `frontend/` folder). Docker builds also read `frontend/.env`.

## Docker

```bash
docker build -t agrinex-frontend .
```

For the full stack (PostgreSQL + Hono backend + frontend), run from the repository root:

```bash
docker compose up --build
```

Frontend: http://localhost:8080 — the container's `serve.ts` proxies `/api/*` to `http://backend:3000` inside the Compose network. Build args `VITE_API_URL`, `VITE_BASE_PATH`, `VITE_GOOGLE_MAPS_API_KEY`, and `VITE_GA_MEASUREMENT_ID` can override values from `frontend/.env` when building directly with Docker.
