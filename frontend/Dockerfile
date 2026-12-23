FROM oven/bun:1-alpine AS builder
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .

# Optional build-time overrides (otherwise Vite reads frontend/.env)
ARG VITE_API_URL
ARG VITE_BASE_PATH
ARG VITE_GOOGLE_MAPS_API_KEY
ARG VITE_GA_MEASUREMENT_ID

RUN bun run build

FROM oven/bun:1-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    PORT=8080 \
    BACKEND_URL=http://backend:3000

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/serve.ts ./serve.ts

USER bun

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/ >/dev/null 2>&1 || exit 1

CMD ["bun", "run", "serve.ts"]
