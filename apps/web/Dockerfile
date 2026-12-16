# ---------- Stage 1: build ----------
FROM node:20-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/worker/package.json apps/worker/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN npm ci

COPY packages/shared ./packages/shared
COPY apps/web ./apps/web
RUN npm run build -w @helpdesk/web

# ---------- Stage 2: serve ----------
FROM nginxinc/nginx-unprivileged:alpine AS runner
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
