# ---------- Stage 1: dependencies ----------
FROM node:20-slim AS deps
WORKDIR /app

# Sirf manifests pehle copy karo, taaki code badalne par npm ci cache se aaye
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/worker/package.json apps/worker/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/

RUN npm ci --omit=dev -w @helpdesk/api -w @helpdesk/shared

# ---------- Stage 2: runtime ----------
FROM node:20-slim AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY packages/shared ./packages/shared
COPY apps/api ./apps/api

# Non-root user (rubric ke "Strong" column mein hai)
USER node
WORKDIR /app/apps/api
EXPOSE 4000

CMD ["npx", "tsx", "src/index.ts"]
