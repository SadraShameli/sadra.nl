ARG BUN_IMAGE=oven/bun:1.5.0-slim
ARG NODE_IMAGE=node:26.15.1-trixie-slim

FROM ${BUN_IMAGE} AS bun

FROM ${NODE_IMAGE} AS build
WORKDIR /app
ARG NEXT_PUBLIC_SERVER_URL
ARG NEXT_PUBLIC_SENTRY_DSN
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
COPY --from=bun /usr/local/bin/bunx /usr/local/bin/bunx
COPY package.json bun.lock bunfig.toml ./
RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile --ignore-scripts
COPY . .
RUN --mount=type=cache,target=/app/.next/cache \
    AUTH_SECRET="$(head -c 32 /dev/urandom | base64)" \
    DATABASE_URL=postgresql://build@localhost/build \
    LETTERMINT_PROJECT_TOKEN=build \
    RESEND_API_KEY=build \
    bun run build:next
RUN bun build --target=node --outdir=dist src/server/db/migrate.ts

FROM ${NODE_IMAGE} AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000
COPY --link --from=build /app/.next/standalone/node_modules ./node_modules
COPY --link --from=build /app/.next/standalone/src ./src
COPY --link --from=build /app/.next/standalone/package.json /app/.next/standalone/server.js ./
COPY --link --from=build --chown=1000:1000 /app/.next/standalone/.next ./.next
COPY --link --from=build --chown=1000:1000 /app/.next/static ./.next/static
COPY --link --from=build /app/public ./public
COPY --link --from=build /app/drizzle ./drizzle
COPY --link --from=build /app/dist/migrate.js ./migrate.js
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 \
    CMD ["node", "-e", "fetch('http://127.0.0.1:3000/robots.txt').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "server.js"]
