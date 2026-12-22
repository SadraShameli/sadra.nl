import { betterAuth } from 'better-auth';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { authBaseUrl } from '~/lib/auth/baseUrl';

const LOCAL = 'http://localhost:3000';
const PHONE = 'http://192.168.2.21:3000';

async function callbackFor(
    auth: ReturnType<typeof createAuth>,
    origin: string,
): Promise<null | string> {
    const response = await auth.handler(
        new Request(`${origin}/api/auth/sign-in/social`, {
            body: JSON.stringify({
                callbackURL: '/profile',
                provider: 'github',
            }),
            headers: {
                'content-type': 'application/json',
                host: new URL(origin).host,
                origin,
            },
            method: 'POST',
        }),
    );
    const { url } = z.object({ url: z.url() }).parse(await response.json());
    return new URL(url).searchParams.get('redirect_uri');
}

function createAuth(otherHosts: readonly string[]) {
    return betterAuth({
        baseURL: authBaseUrl(LOCAL, otherHosts),
        database: memoryAdapter({
            account: [],
            session: [],
            user: [],
            verification: [],
        }),
        logger: { disabled: true },
        secret: 'a-secret-that-is-only-used-by-this-test',
        socialProviders: { github: { clientId: 'id', clientSecret: 'secret' } },
    });
}

describe('authBaseUrl', () => {
    it.each([LOCAL, PHONE])(
        'keeps a login that starts on %s there',
        async (origin) => {
            const auth = createAuth(['192.168.2.21']);
            expect(await callbackFor(auth, origin)).toBe(
                `${origin}/api/auth/callback/github`,
            );
        },
    );

    it('falls back to the configured address for any other host', async () => {
        const auth = createAuth(['192.168.2.21']);
        expect(await callbackFor(auth, 'http://192.168.2.99:3000')).toBe(
            `${LOCAL}/api/auth/callback/github`,
        );
    });

    it('stays on the one configured address without other hosts', async () => {
        expect(authBaseUrl('https://sadra.nl', [])).toBe('https://sadra.nl');
        expect(await callbackFor(createAuth([]), PHONE)).toBe(
            `${LOCAL}/api/auth/callback/github`,
        );
    });
});
