FROM node:20-alpine AS deps

WORKDIR /app

COPY academia-league/package*.json ./
RUN npm ci

FROM node:20-alpine AS builder

WORKDIR /app

ARG BACKEND_PROXY_URL=http://backend:5000
ENV BACKEND_PROXY_URL=$BACKEND_PROXY_URL

COPY --from=deps /app/node_modules ./node_modules
COPY academia-league/ ./
RUN npm run build -- --webpack

FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/next.config.ts ./next.config.ts

EXPOSE 3000

CMD ["npm", "run", "start"]
