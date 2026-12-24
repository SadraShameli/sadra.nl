import type { BetterAuthOptions } from 'better-auth';

import { type DB, drizzleAdapter } from 'better-auth/adapters/drizzle';

import { withSessionReadRetry } from '~/lib/auth/sessionRead';

export function authDatabaseAdapter(database: DB) {
    const createAdapter = drizzleAdapter(database, {
        provider: 'pg',
        transaction: true,
    });
    return (options: BetterAuthOptions) =>
        withSessionReadRetry(createAdapter(options));
}
