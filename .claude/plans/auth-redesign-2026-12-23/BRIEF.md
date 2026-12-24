# Account pages: build the Classic design

Worktree: `/Users/sadrashameli/Personal/sadra.nl-auth-redesign`, branch `feat/auth-redesign`. Several agents
work in it at the same time, each on its own files. Read `.claude/CLAUDE.md` first; its rules win.

The approved design is **Classic** in `mockup.html` (open it with `#design=classic&screen=<id>`). Its readable
source is in `source/`: `app.js` (`V.classic` is the markup per screen), `objects.js` (the SVG objects and
their motion), `style.css`. The owner approved the look, the texts, the small titles (30 px desktop, 28 px
phone) and the motion. Match it. The words "sadra.nl" stand in the page header only, never on an object.

## Screens and routes

| Screen          | Route                                          | Object                                        |
| --------------- | ---------------------------------------------- | --------------------------------------------- |
| Sign in         | `/login`                                       | padlock                                       |
| Email link      | `/login/email` (new)                           | open letter                                   |
| Create account  | `/signup`                                      | member card                                   |
| Check email     | `/verify-request?link=sign-in`                 | sealed letter                                 |
| Verify email    | `/verify-request?link=verification`            | sealed letter                                 |
| Enter code      | `/login/code` (new)                            | code lock                                     |
| Forgot password | `/forgot-password`                             | open letter                                   |
| Reset link sent | `/forgot-password?sent=1`                      | sealed letter                                 |
| New password    | `/reset-password?token=…`                      | key                                           |
| Link expired    | `/reset-password` with any `error` or no token | broken letter                                 |
| Sign-in problem | `/auth-error`                                  | padlock, or broken letter for an expired link |

## Decisions

- One email carries the link and a 6-digit code. There is no public "send a code" endpoint.
- The code page uses `authClient.signIn.emailOtp({ email, otp })` for a sign-in link and
  `authClient.emailOtp.verifyEmail({ email, otp })` for a verification link.
- The address, the kind of link and the time it was sent live in `sessionStorage` (validated with Zod, read
  through `~/lib/browserStorage`), never in a URL. Without them the pages still work and ask for the email.
- `callbackUrl` survives every link and every redirect between these screens. It is always read through
  `readCallbackUrl`/`currentCallbackUrl`.
- `(auth)` pages lose `SiteChrome`. They get the mockup's header: the site name linking home and
  `ColorModeToggle`. `MAIN_CONTENT_ID` stays.
- Known bugs that this work must fix: better-auth sends an expired reset link to `?error=INVALID_TOKEN`, which
  the page does not recognise today; an expired verification link lands on the callback page with an `error`
  that nothing shows; `callbackUrl` is lost between Sign in and Sign up.

## Interfaces between the packages

Package A (server), `src/lib/**`:

- `routes.auth.emailLink = '/login/email'`, `routes.auth.code = '/login/code'`.
- `~/lib/auth/EmailLink`: `EMAIL_CODE_LENGTH` (6), `EMAIL_CODE_LIFETIME_SECONDS`, `emailCodeLifetimeText()`.
- `~/lib/schemas/auth`: `PASSWORD_RULES: readonly { readonly label: string; readonly isMet: (password: string) => boolean }[]`
  (the four rules of the mockup; `passwordSchema` is built from the same list), `emailCodeInputSchema` with one
  field `code`.
- `authClient` has the `emailOTPClient()` plugin.

Package B (objects), `src/components/objects/**`, barrel `~/components/objects`:

- `Padlock({ isOpen?, turns?, refusals?, className? })`
- `MemberCard({ name, email, refusals?, className? })`
- `Letter({ state: LetterState.Open | Sealed | Broken, email?, refusals?, className? })`
- `CodeLock({ code, isOpen?, refusals?, className? })`
- `CutKey({ cuts, refusals?, className? })` (`cuts` 0 to 12)
- `refusals` is a counter: each increase shakes the object once. `turns` turns the ring 30 degrees per step.
- Styles in `src/styles/objects.css`, colours as tokens in `src/styles/tokens.css` for both themes.

Package C (pages), `src/app/(auth)/**`, `src/components/FormFields.tsx`, `src/components/ui/input-otp.tsx`,
`src/styles/auth.css`. Imports A and B exactly as written above. While they are unfinished, code against the
interface and typecheck again at the end.

## Rules for every agent

- No comments or docstrings, no em dash or `--` in prose, no suppressions, no `../` imports, `~/` alias.
- shadcn components first (`bunx --bun shadcn@latest`), then rewrite the `cn` and `Slot` imports.
- Keep it DRY, typed, enums for fixed sets, no dead code. Remove what the redesign leaves unused.
- Only touch files of your package. Need a change elsewhere: say so in your report.
- A bug fix comes with a test you saw fail first. Never weaken a test.
- The Mac is busy: run only the tests for your files (`bunx vitest run <files> --maxWorkers=2`), lint only your
  files (`bun lint --no-script --fix <files>`), `bun fmt <files>`, then `bun check --no-script --no-pretty`.
  Never the full suite, a full lint, a build or a dev server. No command over 5 minutes. Kill only what you started.
- Never read or print `.env` or credentials. Never touch the production database, never send real email.
- Do not commit, push, stash or switch branches. Start no subagents.
- Report in under 25 lines: files changed, tests with results, anything not done or not verified, and every bug
  you noticed outside your package with file and line.
