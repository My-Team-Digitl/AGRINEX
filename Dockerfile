# syntax=docker/dockerfile:1

# ---------- Build stage ----------
FROM node:24-alpine AS builder
WORKDIR /app

# Install dependencies from the lockfile
COPY package.json package-lock.json ./
RUN npm ci

# Copy sources
COPY . .

# Vite variables are inlined into the frontend bundle at build time
ARG VITE_GOOGLE_MAPS_API_KEY=""
ARG VITE_GA_MEASUREMENT_ID=""
ENV VITE_GOOGLE_MAPS_API_KEY=$VITE_GOOGLE_MAPS_API_KEY \
    VITE_GA_MEASUREMENT_ID=$VITE_GA_MEASUREMENT_ID

# Build frontend and bundle the Express server into plain JS
RUN npm run build \
    && npx esbuild server.ts --bundle --platform=node --format=esm --packages=external --outfile=server.mjs

# ---------- Production stage ----------
FROM node:24-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Only production dependencies are needed at runtime
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/db ./db
COPY --from=builder /app/server.mjs ./server.mjs

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health >/dev/null 2>&1 || exit 1

CMD ["node", "server.mjs"]
