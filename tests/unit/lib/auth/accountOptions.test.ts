import { betterAuth, type BetterAuthOptions } from 'better-auth';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { setTokenUtil } from 'better-auth/oauth2';
import { describe, expect, it } from 'vitest';

import {
    authAccountHooks,
    authAccountOptions,
} from '~/lib/auth/accountOptions';

const ACCESS_TOKEN = 'gho_plaintext0provider0access0token';

describe('authAccountOptions', () => {
    it('encrypts OAuth tokens before they are stored', async () => {
        const options: BetterAuthOptions = {
            account: authAccountOptions,
            baseURL: 'http://localhost:3000',
            database: memoryAdapter({
                account: [],
                session: [],
                user: [],
                verification: [],
            }),
            secret: 'account-options-test-secret-0123456789',
        };
        const auth = betterAuth(options);

        const stored = await setTokenUtil(ACCESS_TOKEN, await auth.$context);

        expect(stored).not.toContain(ACCESS_TOKEN);
    });

    it('never stores the id token, and clears one on the next sign-in', async () => {
        const account: Record<string, unknown>[] = [];
        const auth = betterAuth({
            account: authAccountOptions,
            baseURL: 'http://localhost:3000',
            database: memoryAdapter({
                account,
                session: [],
                user: [],
                verification: [],
            }),
            databaseHooks: { account: authAccountHooks },
            secret: 'account-options-test-secret-0123456789',
        });
        const { internalAdapter } = await auth.$context;
        const linked = await internalAdapter.linkAccount({
            accountId: 'google-1',
            idToken: ACCESS_TOKEN,
            providerId: 'google',
            userId: 'user-1',
        });
        expect(account[0]?.idToken).toBeNull();

        Object.assign(account[0] ?? {}, { idToken: ACCESS_TOKEN });
        await internalAdapter.updateAccount(linked.id, {
            idToken: ACCESS_TOKEN,
            scope: 'openid',
        });
        expect(account[0]).toMatchObject({ idToken: null, scope: 'openid' });
    });
});
