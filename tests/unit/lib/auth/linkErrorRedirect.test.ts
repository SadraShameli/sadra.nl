import { afterEach, describe, expect, it, vi } from 'vitest';

import { EmailCodePath } from '~/lib/auth/emailCodeOptions';
import { EMAIL_LINK_LIFETIME_SECONDS, EmailLink } from '~/lib/auth/EmailLink';
import { routes } from '~/lib/site/routes';

import { BASE_URL, buildHarness, sessionCookie } from './emailCodeHarness';

vi.mock('server-only', () => ({}));

const EMAIL = 'member@example.test';
const NEW_EMAIL = 'new@example.test';

afterEach(() => {
    vi.useRealTimers();
});

type Harness = ReturnType<typeof buildHarness>;

function expectAuthError(
    response: Response,
    expected: Record<string, null | string>,
    page: string = routes.auth.error,
): void {
    expect(response.status).toBe(302);
    const location = new URL(response.headers.get('location') ?? '', BASE_URL);
    expect(location.origin + location.pathname).toBe(BASE_URL + page);
    for (const [name, value] of Object.entries(expected)) {
        expect(location.searchParams.get(name), name).toBe(value);
    }
}

function expire(link: EmailLink): void {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.advanceTimersByTime((EMAIL_LINK_LIFETIME_SECONDS[link] + 1) * 1000);
}

async function memberCookie({ post, signUp }: Harness): Promise<string> {
    const { code } = await signUp(EMAIL);
    return sessionCookie(
        await post(EmailCodePath.Verify, { email: EMAIL, otp: code }),
    );
}

describe('verification links', () => {
    it('sends an expired link to the error page with its callback', async () => {
        const harness = buildHarness();
        const { url } = await harness.signUp(EMAIL, '/profile?error=mine');
        expire(EmailLink.Verification);
        const response = await harness.get(url);
        expectAuthError(response, {
            callbackUrl: '/profile?error=mine',
            error: 'TOKEN_EXPIRED',
            link: EmailLink.Verification,
        });
        expect(sessionCookie(response)).toBe('');
    });

    it('sends a damaged link to the error page', async () => {
        const { get } = buildHarness();
        const response = await get(
            `${BASE_URL}/api/auth/verify-email?token=broken&callbackURL=%2F`,
        );
        expectAuthError(response, { error: 'INVALID_TOKEN' });
    });

    it.each([
        { callbackUrl: '/profile?error=mine', url: '/nl/profile?error=mine' },
        { callbackUrl: '/', url: '/nl' },
        { callbackUrl: null, url: '/nl//evil.example' },
    ])(
        'keeps the Dutch reader of $url on the Dutch error page',
        async ({ callbackUrl, url }) => {
            const { get } = buildHarness();
            const query = new URLSearchParams({
                callbackURL: url,
                token: 'broken',
            });
            expectAuthError(
                await get(`${BASE_URL}/api/auth/verify-email?${query}`),
                { callbackUrl, error: 'INVALID_TOKEN' },
                `/nl${routes.auth.error}`,
            );
        },
    );

    it('leaves a good link and a second click on their callback', async () => {
        const { get, signUp } = buildHarness();
        const { url } = await signUp(EMAIL, '/profile?error=mine');
        const first = await get(url);
        expect(first.headers.get('location')).toBe('/profile?error=mine');
        expect(sessionCookie(first)).not.toBe('');
        const second = await get(url);
        expect(second.headers.get('location')).toBe('/profile?error=mine');
        expect(sessionCookie(second)).toBe('');
    });
});

describe('email change links', () => {
    it('sends no code to the new address and reports a used link', async () => {
        const harness = buildHarness();
        const cookie = await memberCookie(harness);
        const { get, lastSent, post } = harness;
        const body = { callbackURL: '/profile/account', newEmail: NEW_EMAIL };
        await post('/change-email', body, cookie);
        const approval = lastSent().url;
        await get(approval, cookie);
        const { code, to, url } = lastSent();
        expect(to).toBe(NEW_EMAIL);
        expect(code).toBeNull();
        const changed = await get(url, cookie);
        expect(changed.headers.get('location')).toBe('/profile/account');
        for (const used of [approval, url]) {
            expectAuthError(await get(used, cookie), {
                error: 'INVALID_TOKEN',
                link: EmailLink.EmailChange,
            });
        }
    });

    it('reports an expired approval link', async () => {
        const harness = buildHarness();
        const cookie = await memberCookie(harness);
        await harness.post('/change-email', { newEmail: NEW_EMAIL }, cookie);
        const { url } = harness.lastSent();
        expire(EmailLink.EmailChange);
        expectAuthError(await harness.get(url), {
            error: 'TOKEN_EXPIRED',
            link: EmailLink.EmailChange,
        });
    });
});

describe('account deletion links', () => {
    it('reports a signed-out browser and an expired link', async () => {
        const harness = buildHarness();
        const cookie = await memberCookie(harness);
        await harness.post('/delete-user', { callbackURL: '/' }, cookie);
        const { url } = harness.lastSent();
        expectAuthError(await harness.get(url), {
            error: 'FAILED_TO_GET_USER_INFO',
            link: EmailLink.AccountDeletion,
        });
        expire(EmailLink.AccountDeletion);
        expectAuthError(await harness.get(url, cookie), {
            error: 'INVALID_TOKEN',
            link: EmailLink.AccountDeletion,
        });
    });

    it('still deletes the account through a good link', async () => {
        const harness = buildHarness();
        const cookie = await memberCookie(harness);
        await harness.post('/delete-user', { callbackURL: '/' }, cookie);
        const response = await harness.get(harness.lastSent().url, cookie);
        expect(response.status).toBe(302);
        expect(response.headers.get('location')).toBe('/');
        const context = await harness.auth.$context;
        await expect(
            context.internalAdapter.findUserByEmail(EMAIL),
        ).resolves.toBeNull();
    });
});

it('sends an OAuth callback without a known state to the error page', async () => {
    const { get } = buildHarness();
    const response = await get(
        `${BASE_URL}/api/auth/callback/github?code=abc&state=unknown`,
    );
    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toMatch(
        /^\/auth-error\?error=\w+/u,
    );
});
