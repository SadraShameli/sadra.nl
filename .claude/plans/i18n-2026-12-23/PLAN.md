# Multilanguage (EN and NL)

Goal: every page, form, error, email and advice text on sadra.nl reads fully in
English and in Dutch, with one language picker in the header. The language
selects of the CV and cover letter lists are gone: they follow the picker.

## Decisions

| Topic          | Decision                                                                                                                                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Library        | next-intl 4 (it brings the `use-intl` the resume PDFs already use)                                                                                                                                       |
| URLs           | English keeps its URLs, Dutch lives under `/nl` (`localePrefix: 'as-needed'`). `src/app/[locale]` is the root segment, read through `next/root-params`, so pages stay prerendered under Cache Components |
| First visit    | The `NEXT_LOCALE` cookie wins, then `Accept-Language`, then English. The picker sets the cookie                                                                                                          |
| Auth gate      | `src/proxy.ts` strips the locale before `isPrivatePath`, then hands over to next-intl                                                                                                                    |
| Links          | `Link`, `useRouter`, `usePathname`, `redirect` from `~/lib/i18n/navigation`; `AppRoute` keeps typed routes without the locale                                                                            |
| Catalogs       | `src/lib/i18n/messages/en/*` is the source, `nl/*` is typed against it. Tests check keys, placeholders, tags and figures                                                                                 |
| Numbers, dates | `LocaleFormat` (`useLocaleFormat()`, `useText()`, `serverText()`) replaces `~/lib/format`                                                                                                                |
| Errors         | Zod messages and `TRPCError` messages are `errorText('group.key', values)`: a typed key that is translated where it is read (`FieldError`, the tRPC error formatter)                                     |
| Library text   | A function that writes text takes a `TextContext` as its first parameter. No module-level current locale, ever                                                                                           |
| CLI            | Stays English: `textIn(Locale.English, namespace)`                                                                                                                                                       |
| Not translated | Database content (exercise names, user notes, ledger names), CSV headers, enum values, URL parameters, logs, internal `Error` messages no user sees                                                      |

## Status

Every area is converted. Checked in a browser: all public pages, in both
languages, desktop and phone, Day and Night. Not checked in a browser: the pages
behind the login (profile dashboard, accounts, accounting, lifting, trade
checklist, CV); those have Dutch render tests.

## Notes

- The database keeps plain English that every version of the site can show.
  Trade checklist results carry a `messages` map from each English sentence to
  its key (`src/lib/trading/storedAssessment.ts`); solver rows are recognised by
  their sentence (`src/lib/prop-calculator/advisor/DpAdviceStoredText.ts`).
- `tests/unit/lib/i18n/clientBoundary.test.ts` keeps the full catalogs out of
  the browser and client text hooks out of server components.
- The HTML carries only `common`, `navigation` and two error groups
  (`src/lib/i18n/messageScope.ts`). `ScopedMessages` loads the namespaces of a
  section, with their error groups, as separate files the browser caches
  (`src/lib/i18n/sectionCatalog.ts`).
- Number inputs keep the dot notation in Dutch, so saved values cannot shift.
