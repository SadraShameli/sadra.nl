# How to convert an area

Work in `/Users/sadrashameli/Personal/sadra.nl-i18n` only. Read
`.claude/CLAUDE.md` first: no comments, no em dashes, no `--`, `~/` imports,
strict types, no `any`, no casts, no suppressions.

Reference conversion: `src/app/[locale]/(app)/contact/` (page, metadata, form),
`src/lib/schemas/contact.ts`, `src/server/api/routers/contact.ts`,
`messages/{en,nl}/site.ts`, `messages/{en,nl}/errors/contact.ts`.

## Rules

1. **English text stays character for character the same.** Existing tests assert
   it. Move it, do not improve it.
2. Client component: `const t = useTranslations('namespace.group')` from
   `next-intl`. Needs numbers or dates too: `const { format, t } = useText('ns')`
   from `~/lib/i18n/useText`.
   Server component and `generateMetadata`: `await serverText('ns')`. A static
   `export const metadata` with text becomes `generateMetadata`.
   Public pages use `buildPublicPageMetadata({ ..., locale: format.locale })`.
3. Library or model function that writes text: first parameter
   `text: TextContext<'ns'>` (`~/lib/i18n/Translator`), body uses `text.t(...)`
   and `text.format.currency(...)`. Callers pass `useText('ns')`; the CLI and
   server-only code pass `textIn(locale, 'ns')` from `~/lib/i18n/textIn`. Never
   import `textIn` or `errorTextIn` in code a client component reaches: they pull
   both full catalogs into the browser. Workers return data, not text.
4. A module-level table of labels becomes keys: either `Record<Enum, MessageKey<'ns'>>`
   or, better, a group in the catalog keyed by the enum value, read with
   `t(`group.${value}`)`. Keep `Record<Enum, ...>` exhaustiveness where it exists.
5. Sentences are one message with values (`{amount}`), never glued fragments.
   Plurals: `{count, plural, one {# account} other {# accounts}}`. Choices:
   `select`. Inline elements: `t.rich`. Preformatted money and dates go in as
   strings. A literal `{`, `}` or `<letter` in a message must be quoted (`'{'`).
   An apostrophe before `{` starts a quote: write `''`.
6. `~/lib/format` is on its way out. Replace each `formatX(...)` you meet with the
   `LocaleFormat` method (`formatCurrency` → `format.currency`,
   `formatDisplayDate` → `format.date`, `NOT_APPLICABLE` → `format.notApplicable`).
   You may add a method to `LocaleFormat` if it is missing. No new
   `toLocaleString`, `toFixed` in visible text, or hard-coded `en-US`.
7. Errors a user can see: `errorText('group.key', values)` in Zod schemas and
   `TRPCError`s; add keys to `errors/<group>.ts` in both languages. Text you
   show from an error outside `FieldError`: `useErrorText()(message)`. tRPC
   errors arrive in the browser already translated.
8. Client components only get the namespaces their layout or page gives them:
   wrap the area once (layout, else page) in
   `<ScopedMessages namespaces={[...]}>`. `common`, `errors` and `navigation`
   are always there.
9. Both catalogs get every key in the same edit. Keep keys alphabetical, named
   for meaning (`emptyTitle`), grouped per component. Split a catalog file that
   passes about 400 lines into a folder with an `index.ts`.
10. Aria labels, placeholders, titles, tooltips, toasts, empty states, chart
    labels, table headers, document titles and `alt` text are all text.
11. Keep the change surgical: text and formatting only, no redesign or refactor.
12. Search, filter and sort work on what the reader sees. A table column or a
    combobox whose cell shows a translated label uses that label in its
    `accessorFn`, search text and sorting (`format.collator`), so searching
    "borst" finds the row that reads "Borst". Exact-match facet filters may keep
    the enum value; stored and URL values stay as they are.
13. Public REST responses keep their exact shape and English text.
14. An error group or namespace that ends up empty is removed in both languages
    and from both `index.ts` files.

## Checks (only what you touched)

- `bun run typecheck` (whole repo, 5 seconds; other areas may be mid-edit, so
  look at your own files only)
- `bun lint --no-script --fix <your files>` and `bun fmt <your files>`, never
  the whole tree
- `bunx vitest run --maxWorkers=2 <test files of your area> tests/unit/lib/i18n`
- `bun /private/tmp/i18n-scan/files.mjs "$PWD" <folder> v` lists text that is
  still hard-coded; every leftover needs a reason
- Tests: `tests/stubs/intlSetup.ts` already wraps every render in the English
  catalog. Update a test only where a signature or a source-text guard changed,
  never by weakening what it proves. Add one Dutch render test per area with
  `withMessages(Locale.Dutch, ...)` from `tests/stubs/withMessages`.

Do not commit, stash, switch branches, delete files you did not create, start a
dev server or run the full suite. Other agents work in this tree at the same
time: edit only your area, and re-read a shared file right before you edit it.

## Dutch

Informal and direct: `je`, never `u`. Sentence case. Natural Dutch over literal
translation, same meaning, same figures, nothing added or softened: people trade
real money on these texts. No em dashes. Buttons are infinitives (`Opslaan`,
`Verwijderen`), statuses are participles (`Opgeslagen`).

Stay English (normal among Dutch futures traders): prop firm, trade, trading,
trader, drawdown, trailing drawdown, daily loss limit, payout, funded, eval,
live, stop, take profit, contract(en), mini, micro, tick, edge, R, ladder, rung,
scaling, bankroll, copy group, journal, setup, bias, sweep, P&L, reset, buffer,
cushion, consistency (`consistency-regel`), high-water mark, sets, reps, 1RM.

| English             | Dutch                                                   |
| ------------------- | ------------------------------------------------------- |
| account             | account                                                 |
| evaluation          | evaluatie                                               |
| win rate            | winstpercentage                                         |
| profit target       | winstdoel                                               |
| profit split        | winstverdeling                                          |
| risk per trade      | risico per trade                                        |
| fee                 | kosten (concrete charge: a refund is a `terugbetaling`) |
| spend               | uitgaven                                                |
| expected value      | verwachte waarde                                        |
| odds, chance        | kans                                                    |
| bust, busted        | verloren (account), `geknapt` never                     |
| breach              | overtreding                                             |
| trading day         | handelsdag                                              |
| cycle               | cyclus                                                  |
| rule                | regel                                                   |
| assumption          | aanname                                                 |
| simulation, trial   | simulatie, poging                                       |
| not modeled         | niet gemodelleerd                                       |
| settings            | instellingen                                            |
| dashboard           | dashboard                                               |
| workout, exercise   | training, oefening                                      |
| routine, program    | routine, programma                                      |
| ledger (accounting) | grootboekrekening                                       |
| booking rule        | boekingsregel                                           |
| transaction         | transactie                                              |
| VAT                 | btw                                                     |
| sign in, log in     | inloggen                                                |
| sign up             | account aanmaken                                        |
| device, sensor      | apparaat, sensor                                        |
| reading, recording  | meting, opname                                          |
| resume, CV          | cv                                                      |
| cover letter        | motivatiebrief                                          |
| ledger-only account | kasboekaccount                                          |
| bust reversal       | herstel door de firm                                    |

## Prop calculator screens

| Namespace           | Folder it belongs to (under `prop-calculator/`)                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `propTools`         | `_components/*` (top-level files), `_workers`                                                                     |
| `propToolPages`     | `(tools)/**`, `page.tsx`, `_components/<subfolder>/**`, `kpiDescriptions.ts`, `toolCatalog.ts`, `pageMetadata.ts` |
| `propOverview`      | `accounts/page.tsx`, `accounts/_components/overview/**`                                                           |
| `propAccountDetail` | `accounts/[id]/**`, `accounts/new/**`, `accounts/_components/**` except `overview`                                |
| `propAccountPages`  | every other folder of `accounts/`                                                                                 |

- A component keeps the text of its own namespace. One that is used in another
  area still reads its own namespace, so that namespace is added to the
  `ScopedMessages` of every page that shows it. Give the text to the smallest
  layout or page that needs it: every namespace is sent with the page.
- Model functions take their contexts first, in this order: own namespace,
  `accountsText`, `engineText`. Workers return data; text is written at display.
- A `useMemo`, `useCallback` or `useEffect` that uses a text context lists it as
  a dependency. The lint warnings about this in your files must be gone.
- Everything here informs trades with real money: no number, condition, order or
  default changes. Values that are cached, compared, stored, put in a URL or used
  as a React key never become translated text.
- Use the helpers the engine and accounts libraries offer (`differenceReasonText`,
  `alertMessage`, `accountsPartText`, `usdCentsText`, `fundedCandidateLabelText`,
  ...) instead of writing their sentences again.
- The Mac is shared with other heavy sessions: one command at a time, tests with
  `--maxWorkers=2` and only the files of your area, lint only your files, and
  never a run over 5 minutes.
