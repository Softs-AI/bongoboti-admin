FROM node:22-alpine AS base

WORKDIR /app
ENV HUSKY=0

FROM base AS deps
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# VITE_* values come from .env.production (written by CI from the APP_ENV_FILE secret)
RUN yarn build

FROM caddy:2-alpine AS production
COPY --from=build /app/dist /srv
COPY Caddyfile /etc/caddy/Caddyfile
EXPOSE 3005
