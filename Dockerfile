ARG BUN_IMAGE=oven/bun:1.5.0-slim
ARG NODE_IMAGE=node:26.15.1-trixie-slim

FROM ${BUN_IMAGE} AS bun

FROM ${NODE_IMAGE} AS build
WORKDIR /app
ARG NEXT_PUBLIC_SERVER_URL
ARG NEXT_PUBLIC_SENTRY_DSN
ARG AUTH_GITHUB_ID
ARG AUTH_GOOGLE_ID
ARG SENTRY_ORG
ARG SENTRY_PROJECT
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
COPY --from=bun /usr/local/bin/bunx /usr/local/bin/bunx
COPY package.json bun.lock bunfig.toml ./
RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile --ignore-scripts
COPY . .
RUN --mount=type=cache,target=/app/.next/cache \
    --mount=type=secret,id=SENTRY_AUTH_TOKEN,env=SENTRY_AUTH_TOKEN \
    AUTH_GITHUB_SECRET="${AUTH_GITHUB_ID:+build}" \
    AUTH_GOOGLE_SECRET="${AUTH_GOOGLE_ID:+build}" \
    AUTH_SECRET="$(head -c 32 /dev/urandom | base64)" \
    DATABASE_URL=postgresql://build@localhost/build \
    LETTERMINT_PROJECT_TOKEN=build \
    RESEND_API_KEY=build \
    bun run build
RUN bun build --target=bun --outdir=dist src/server/db/migrate.ts

FROM ${BUN_IMAGE} AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000
COPY --link --from=build /app/drizzle ./drizzle
COPY --link --from=build /app/dist/migrate.js ./migrate.js
COPY --link --from=build /app/.next/site ./site
USER bun
EXPOSE 3000
HEALTHCHECK --interval=15m --timeout=5s --start-period=5m --start-interval=2s --retries=3 \
    CMD ["bash", "-c", "exec 3<>/dev/tcp/127.0.0.1/3000 && printf 'GET /robots.txt HTTP/1.1\\r\\nHost: localhost\\r\\nConnection: close\\r\\n\\r\\n' >&3 && read -r _ code _ <&3 && [[ $code == 200 ]]"]
CMD ["./site"]
