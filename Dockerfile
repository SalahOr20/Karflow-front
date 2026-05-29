# ── Stage 1 : build Angular ───────────────
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci --silent

COPY . .
RUN npm run build -- --configuration production

# ── Stage 2 : serve avec Nginx ────────────
FROM nginx:1.27-alpine AS runtime

# Config Nginx : SPA routing + proxy API
COPY --from=builder /app/dist/karflow-frontend/browser /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
