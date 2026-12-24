# Deploy: account pages, deletion fix, clean logs

**Order: code first, then the migrations.** With the old code, 0027 would let "delete exercise" remove workout entries, and Google id tokens would be stored again after 0028.

1. Before: `SELECT max(created_at) FROM drizzle.__drizzle_migrations;` must be `1797936850721` (0026). If it is lower, older migrations would run too: stop and look first.
2. Deploy the code: push the release tag (`.github/workflows/deploy-production.yml`), wait until it is live.
3. At a quiet moment, with `DATABASE_URL` set to production for this command only: `bun run db:migrate`
   It must end with `Applied: 0027_colossal_ben_grimm, 0028_clear_id_tokens`. On any error it prints the reason, changes nothing and exits with 1.

| Migration | Changes                                                                      | Locks                                                                                                    |
| --------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 0027      | Key workout entry to exercise: `restrict` becomes `cascade`. No rows change. | `sadranl_lifting_exercise` and `sadranl_lifting_workout_exercise` fully, while existing rows are checked |
| 0028      | Sets `sadranl_account.id_token` to NULL. Cannot be undone, not needed.       | Only the rows that hold a token                                                                          |

**Accounts left half deleted by the old fault** (read only). The exercise condition matters: people who only use email links also have no account row, and no session row after signing out.

```sql
SELECT u.id, u.email, u.created_at FROM sadranl_user u
WHERE NOT EXISTS (SELECT 1 FROM sadranl_account a WHERE a.user_id = u.id)
  AND NOT EXISTS (SELECT 1 FROM sadranl_session s WHERE s.user_id = u.id)
  AND EXISTS (SELECT 1 FROM sadranl_lifting_exercise e
    JOIN sadranl_lifting_workout_exercise w ON w.exercise_id = e.id WHERE e.owner_id = u.id);
```

**An empty database** cannot be built with `db:migrate`: 0000 only marks a schema that already existed. Production is not affected.

**Settings in production:** required `DATABASE_URL`, `AUTH_SECRET` (unchanged, 32+ characters), `NEXT_PUBLIC_SERVER_URL` (https), `LETTERMINT_PROJECT_TOKEN`, `RESEND_API_KEY`. For their features: `EMAIL_FROM`, `AUTH_GOOGLE_ID`/`_SECRET`, `AUTH_GITHUB_ID`/`_SECRET`, `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`. Nothing new is needed.

**Check right after:** sign in by password, Google, email link, and code (also after opening the link); reset a password; an old reset link shows "Link expired"; answer a contact mail (goes to the sender); delete a test account that used an own exercise (after step 3); no tokens in the Vercel logs or a new Sentry event.
