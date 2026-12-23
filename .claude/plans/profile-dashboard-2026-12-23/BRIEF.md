# Profile dashboard: shared brief for every agent

Worktree: `/Users/sadrashameli/Personal/sadra.nl-profile-dashboard`, branch `feat/profile-dashboard`.
Always use absolute paths into this worktree. Never touch `/Users/sadrashameli/Personal/sadra.nl` or any
other worktree. Several agents work in this one checkout at the same time: edit only the files your task
names, never run `git add`, `git commit`, `git stash`, `git checkout` or `git reset`. The lead commits.

## Goal

The owner approved `mockup.html` in this folder ("build as it, fully"). It copies the ShiftPilot dashboard
with sadra.nl colours and texts. Your pages must look like the mockup, on desktop, tablet and phone, by Day
and by Night, with real data and working controls. Read the mockup's markup, CSS and copy for your page first.
Where the real page has features the mockup only sketches (filters, dialogs, row menus, editors), keep every
feature and restyle it to fit.

## Already built, use it

- Shell: `src/app/(dashboard)/layout.tsx` and `_components/` (sidebar, topbar, phone menu, command palette).
- Pages: `src/app/(dashboard)/profile/<page>/page.tsx`, components in `src/app/(dashboard)/profile/_components/`.
- Blocks: `~/components/dashboard` exports `DashboardPage` (title, description, actions),
  `DashboardActions` (portal: a client component puts its button in the page header with it),
  `DashboardSection` (serif title, count, actions, top rule), `DashboardRow`, `DashboardCountRow`,
  `SettingsSection` (240px label column beside the content), `SegmentedSwitch`.
- `DataTable` has `isFlat` for the mockup's unframed tables. Use it for every table in the dashboard.
- `TabsList variant="line"` is the underlined tab strip.
- Type: `type-dashboard-title`, `type-dashboard-section`, `type-dashboard-detail` (13px).
- Routes: `routes.profile.*` in `~/lib/site/routes`. Breakpoints: sm 375, md 768, lg 1024, xl 1400.

If a shared block is missing something, say so in your report instead of editing it, unless your task owns it.

## Rules from the owner (all of them apply)

- Read `.claude/CLAUDE.md` and `AGENTS.md`. No comments or docstrings. No em dash and no `--` in any text.
- `~/` imports, only same-folder `./` relative. Enums over string literals. Strict types, no suppressions.
- shadcn components, never hand-made ones. No `text-[13px]`-style sizes: use `type-*`, `text-xs`, `text-sm`.
- No red or green: done is camel, danger is ink. Borders over shadows. Pills for controls. Selected is camel.
- No walls of explaining text; no title repeated inside a panel under a page with the same title.
- No empty gaps in form rows: when you narrow a control, re-lay its row.
- Fully clickable rows, never partly clickable ones. Drag and drop stays drag and drop.
- One problem found is a rule: fix every case of it on all of your pages.
- Every credential- or user-keyed query is also scoped by `userId`.
- React Compiler is on, `cacheComponents` is on: request data sits under `Suspense`, no `new Date()` in a
  prerendered part. Read the matching guide in `node_modules/next/dist/docs/` before using a Next API.

## Checks

- Run the site against a throwaway local database, never the remote one. Do not touch `.env` or
  `next.config.js`.
- Compare each page with the mockup in a browser at 1440x1000 and 390x844, in the light and the dark theme.
  Look for console errors and sideways overflow as well.
- Tests: only the ones for files you changed, from the worktree root: `bunx vitest run <files>`. Update
  tests that your change makes outdated; add tests for new logic. Never the full suite.
- `bun lint --no-script <your files>` (add `--fix` for sorting), then `bun run typecheck`. Errors in files
  you do not own belong to another agent: ignore them.
- Give every command a time limit; nothing may run longer than 5 minutes. Run independent checks side by side.
- Start no subagents.

## Report

Under 25 lines: files changed, what you saw in the browser (sizes and themes), tests run with results, and
anything left open or that differs from the mockup, with the reason.
