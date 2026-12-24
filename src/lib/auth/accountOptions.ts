import type { BetterAuthOptions } from 'better-auth';

export const authAccountOptions = {
    accountLinking: {
        enabled: true,
        trustedProviders: ['google', 'github'],
    },
    encryptOAuthTokens: true,
} satisfies BetterAuthOptions['account'];

const withoutIdToken = () => Promise.resolve({ data: { idToken: null } });

export const authAccountHooks = {
    create: { before: withoutIdToken },
    update: { before: withoutIdToken },
} satisfies NonNullable<BetterAuthOptions['databaseHooks']>['account'];
