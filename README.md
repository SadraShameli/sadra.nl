# sadra.nl

Sadra Shameli's personal site combines a portfolio and résumé with tools for trading, accounting and strength training. The application uses the Next.js App Router, React, TypeScript, tRPC, Better Auth and PostgreSQL through Drizzle.

## What's on the site

- The portfolio presents selected work. The résumé tools include an owner-only CV editor, cover letters and PDF export.
- The prop-firm calculator compares plans and models evaluations, drawdowns and payouts. It includes a simulator and position-size calculator.
- The trade checklist includes session preparation, a journal, a calendar and analytics.
- The private accounting workspace manages connections, imports, transactions and reconciliation rules.
- The private lifting tools track workouts, routines, training programs, progress and goals.

## Local development

Use Bun 1.5 or later, Make and Docker with `docker-compose` available. From the repository root, copy [the environment example](.env.example) and configure `.env` before running setup. Bun runs Next.js. The build starts the CLI directly so Turbopack can isolate PostCSS and source loaders in child processes without forwarding Bun flags to Node.js. Use Node.js 26 LTS for the full Vitest suite because the TypeScript 7.1 synchronous compiler API requires Node child-process streams. For the bundled database, point `DATABASE_URL` at the local PostgreSQL service defined in [docker-compose.yml](docker-compose.yml).

```sh
cp .env.example .env
```

Set `NEXT_PUBLIC_SERVER_URL` to the local app origin. Set `AUTH_SECRET` to a secret of at least 32 characters and supply development credentials for the email providers. Then initialise the database and start the app.

```sh
make install
bun run dev
```

`make install` installs the Bun dependencies, starts the Compose PostgreSQL service and applies the Drizzle schema. Open <http://localhost:3000>. Use `make down` to stop the containers. The [Makefile](Makefile) has the other local targets.

### Environment variables

| Purpose                       | Variables                                                                                             |
| ----------------------------- | ----------------------------------------------------------------------------------------------------- |
| Required application settings | `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `LETTERMINT_PROJECT_TOKEN`, `RESEND_API_KEY` |
| Optional sign-in providers    | `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`                        |
| Email sender and logging      | `EMAIL_FROM`, `LOG_LEVEL`, `NODE_ENV`                                                                 |
| Sentry                        | `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN`           |

### Production runtime

`bun run build` generates the Next.js standalone server and compiles it with Bun 1.5's experimental AOT compiler. Build on the target operating system and architecture. Run `bun run start` or copy `.next/site` to the host and supply the runtime environment there. The executable reads `.env` from its launch directory. Browser code still runs as JavaScript. Development keeps Next.js hot reload.

The executable embeds the site assets and server routes. The build uses Sentry's Bun plugin to instrument bundled modules before compiling them. Next.js installs its clock hook on a writable Date subclass because AOT protects built-in prototypes. The embedded filesystem is read-only, so the standalone server uses memory for revalidation and disables image disk caching.

The hosted site runs this executable: the [Dockerfile](Dockerfile) builds it for Linux.

### Scripts and tests

| Command                                      | Purpose                                                                                               |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `bun run build` / `bun run start`            | Build and serve the production application.                                                           |
| `bun run db:generate` / `bun run db:migrate` | Generate and apply Drizzle migrations.                                                                |
| `bun run db:seed`                            | Run the seed command.                                                                                 |
| `bun lint` / `bun fmt --check`               | Check code and formatting with Bun using [bunfig.toml](bunfig.toml).                                  |
| `bun run fix`                                | Apply lint fixes and format the project. Stylelint checks CSS and SCSS rules.                         |
| `bun run check`                              | Run Bun type checks, lint and formatting checks, Stylelint, Knip and route tests.                     |
| `bun run test`                               | Run the Vitest suites in [tests/unit](tests/unit).                                                    |
| `bun run test:e2e`                           | Run the Playwright suites in [tests/e2e](tests/e2e), including the homepage and endpoint smoke tests. |

Install the Playwright browser with `bunx playwright install chromium` before the first browser test run. The default [Playwright configuration](playwright.config.ts) can start the local development server.

## Production deployment

The site and its PostgreSQL database run as one Compose service in Dokploy, defined in [docker-compose.production.yml](docker-compose.production.yml). Every push to `release`, so every merged pull request, makes GitHub call the Dokploy webhook of that service. Dokploy builds the image, `migrate` applies the pending migrations, and only then the new site starts. The build needs no database. When the build fails the old site keeps running; when a migration fails the site stays offline, so read the deployment log in Dokploy.

To set it up on another server:

1. Point the A record of the host name at the server, and its `www` name too. Add no AAAA record: Docker often hides the address of IPv6 visitors, and the request limits then count them all as one visitor.
2. In Dokploy, create a **Compose** service of type **Docker Compose**, connect this repository and set **Compose Path** to `./docker-compose.production.yml`. Leave the **Domains** tab empty, because the compose file holds the routes.
3. Fill in the **Environment** tab: `SITE_HOST` (the host name without `https://`), `POSTGRES_PASSWORD` (`openssl rand -hex 24`), `AUTH_SECRET`, `LETTERMINT_PROJECT_TOKEN` and `RESEND_API_KEY`. The sign-in providers, `EMAIL_FROM`, `LOG_LEVEL` and `SENTRY_DSN` are optional. With `SENTRY_ORG`, `SENTRY_PROJECT` and `SENTRY_AUTH_TOKEN` the build uploads source maps, so error reports show the original code; the token is a build secret and stays out of the image. The login page is built with the sign-in providers, so deploy again after changing them. Set `TRAEFIK_ENABLE` to `false` until the DNS records point at the server: Let's Encrypt blocks a host name for an hour after five failed attempts at a certificate. `AUTH_SECRET` also encrypts the stored accounting credentials, so a new value makes them unreadable.
4. Deploy once. `migrate` fails on the empty database, because the first tables predate the migrations. Restore a full dump, the `drizzle` schema included, and deploy again. `<app>` is the application name Dokploy shows:

    ```sh
    docker exec -i "$(docker ps -q --filter label=com.docker.compose.project=<app> --filter label=com.docker.compose.service=database)" pg_restore --username=sadra --dbname=sadra --clean --if-exists --no-owner --no-acl --single-transaction < database.dump
    ```

5. Turn on **Auto Deploy** and add the webhook address Dokploy shows to the repository on GitHub, for push events with content type `application/json`.
6. Add a daily backup of the `database` service in Dokploy, to an encrypted destination in the EU: it holds the only copy of the data, and the privacy policy promises that no backup is kept longer than 45 days.

## Licence

Proprietary. All rights reserved. No licence is granted; see [LICENSE](LICENSE).
