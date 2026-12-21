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

| Purpose                               | Variables                                                                                             |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Required application settings         | `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `LETTERMINT_PROJECT_TOKEN`, `RESEND_API_KEY` |
| Optional sign-in providers            | `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`                        |
| Email sender and logging              | `EMAIL_FROM`, `LOG_LEVEL`, `NODE_ENV`                                                                 |
| Sentry                                | `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN`           |
| Vercel settings listed in the example | `VERCEL_OIDC_TOKEN`, `VERCEL_BLOB_CALLBACK_URL`, `BLOB_READ_WRITE_TOKEN`                              |

### Production runtime

`bun run build` generates the Next.js standalone server and compiles it with Bun 1.5's experimental AOT compiler. Build on the target operating system and architecture. Run `bun run start` or copy `.next/site` to the host and supply the runtime environment there. The executable reads `.env` from its launch directory. Browser code still runs as JavaScript. Development keeps Next.js hot reload.

The executable embeds the site assets and server routes. The build uses Sentry's Bun plugin to instrument bundled modules before compiling them. Next.js installs its clock hook on a writable Date subclass because AOT protects built-in prototypes. The embedded filesystem is read-only, so the standalone server uses memory for revalidation and disables image disk caching.

Vercel uses `bun run build:next` and its managed Next.js functions. It does not launch the standalone executable.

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

GitHub Actions deploys the tagged commit to Vercel production when a pushed tag matches `[0-9]*`. The [production workflow](.github/workflows/deploy-production.yml) uses `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` and the Actions secret `VERCEL_TOKEN`. Automatic Git deployments are disabled in [vercel.json](vercel.json).

## Licence

Proprietary. All rights reserved. No licence is granted; see [LICENSE](LICENSE).
