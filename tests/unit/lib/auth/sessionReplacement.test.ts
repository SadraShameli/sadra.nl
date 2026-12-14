import { betterAuth } from 'better-auth';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { magicLink } from 'better-auth/plugins';
import { expect, it } from 'vitest';

import { retireReplacedSession } from '~/lib/auth/sessionReplacement';

const baseURL = 'https://sadra.nl';

it('retires only the cookie replaced by a successful repeat login', async () => {
    const auth = betterAuth({
        baseURL,
        database: memoryAdapter({
            account: [],
            session: [],
            user: [],
            verification: [],
        }),
        emailAndPassword: { autoSignIn: false, enabled: true },
        hooks: { after: retireReplacedSession },
        secret: crypto.randomUUID(),
    });
    const body = { email: 'login@example.test', password: crypto.randomUUID() };
    await auth.api.signUpEmail({ body: { ...body, name: 'Member' } });
    const login = async (headers?: Headers) => {
        const response = await auth.api.signInEmail({
            asResponse: true,
            body,
            headers,
        });
        expect(response.status).toBe(200);
        const cookie = response.headers
            .getSetCookie()
            .find((value) =>
                value.startsWith('__Secure-better-auth.session_token='),
            );
        expect(cookie).toMatch(/SameSite=Lax/i);
        return new Headers({ cookie: cookie?.split(';', 1)[0] ?? '' });
    };
    const first = await login();
    const otherDevice = await login();
    const replacement = await login(first);
    expect(await auth.api.getSession({ headers: first })).toBeNull();
    for (const headers of [otherDevice, replacement]) {
        const active = await auth.api.getSession({ headers });
        expect(active?.user.email).toBe(body.email);
    }
});

it('accepts a magic link once, then sends a replay to the sign-in error page', async () => {
    let link = '';
    const auth = betterAuth({
        baseURL,
        database: memoryAdapter({
            account: [],
            session: [],
            user: [],
            verification: [],
        }),
        hooks: { after: retireReplacedSession },
        plugins: [
            magicLink({
                sendMagicLink: async ({ url }) => {
                    link = url;
                },
            }),
        ],
        secret: crypto.randomUUID(),
    });
    const requested = await auth.handler(
        new Request(baseURL + '/api/auth/sign-in/magic-link', {
            body: JSON.stringify({
                callbackURL: '/profile?tab=account',
                email: 'member@example.test',
                errorCallbackURL: '/auth-error',
            }),
            headers: { 'content-type': 'application/json', origin: baseURL },
            method: 'POST',
        }),
    );
    expect(requested.status).toBe(200);
    const first = await auth.handler(new Request(link));
    expect(first.headers.get('location')).toBe(
        baseURL + '/profile?tab=account',
    );
    const cookie = first.headers
        .getSetCookie()
        .find((value) =>
            value.startsWith('__Secure-better-auth.session_token='),
        );
    expect(cookie?.includes('HttpOnly')).toBe(true);
    expect(cookie?.includes('SameSite=Lax')).toBe(true);
    const headers = new Headers({ cookie: cookie?.split(';', 1)[0] ?? '' });
    const active = await auth.api.getSession({ headers });
    expect(active?.user.email).toBe('member@example.test');
    const replay = await auth.handler(new Request(link));
    expect(replay.headers.get('location')).toBe(
        baseURL + '/auth-error?error=INVALID_TOKEN',
    );
});
