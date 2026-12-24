import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { nameNewAccount } from '~/lib/auth/accountName';
import { authAuditHooks } from '~/lib/auth/AuditTrail';
import {
    ADDRESS_ATTEMPTS,
    EMAIL_CODE_ATTEMPTS,
    EmailCodePath,
} from '~/lib/auth/emailCodeOptions';
import {
    EMAIL_CODE_LENGTH,
    EMAIL_CODE_LIFETIME_SECONDS,
} from '~/lib/auth/EmailLink';
import { Locale } from '~/lib/i18n/Locale';

import {
    BASE_URL,
    buildHarness,
    errorCodeOf,
    PASSWORD,
    sessionCookie,
    statusOf,
    wrongCode,
} from './emailCodeHarness';

const audited = vi.hoisted(() => {
    const lines: { fields?: object; message: string }[] = [];
    return {
        lines,
        record: (message: string, fields?: object) => {
            lines.push({ fields, message });
        },
    };
});

vi.mock('server-only', () => ({}));
vi.mock('~/lib/observability/logger', () => ({
    logger: { info: audited.record },
}));

const EMAIL = 'member@example.test';

const signUpResponseSchema = z.object({
    token: z.null(),
    user: z
        .looseObject({ name: z.string() })
        .transform(({ name, ...user }) => ({
            banned: user.banned,
            name,
            role: user.role,
            verified: user.emailVerified,
        })),
});

type Harness = ReturnType<typeof buildHarness>;

const CLOSED_PATHS = [
    '/email-otp/send-verification-otp',
    '/email-otp/check-verification-otp',
    '/email-otp/request-password-reset',
    '/forget-password/email-otp',
    '/email-otp/reset-password',
    '/email-otp/request-email-change',
    '/email-otp/change-email',
];

afterEach(() => {
    vi.useRealTimers();
});

describe('reachable endpoints', () => {
    it.each(CLOSED_PATHS)('answers 404 on %s', async (path) => {
        const { post, sent } = buildHarness();
        const body = {
            email: EMAIL,
            newEmail: EMAIL,
            otp: '123456',
            password: PASSWORD,
            type: 'sign-in',
        };
        const variants = [
            path,
            `${path}/`,
            path.replace('/email-otp', '//email-otp'),
            path.replace('-', '%2D'),
            path.toUpperCase(),
        ];
        for (const variant of variants) {
            expect(await statusOf(post(variant, body)), variant).toBe(404);
        }
        expect(sent).toEqual([]);
    });

    it('closes every endpoint of the plugin except the two in use', async () => {
        const { auth } = buildHarness();
        const open = Object.values<{ path?: string }>(auth.api)
            .map(({ path }) => path ?? '')
            .filter((path) => path.includes('email-otp'))
            .filter((path) => !auth.options.disabledPaths.includes(path));
        expect(new Set(open)).toEqual(new Set(Object.values(EmailCodePath)));
        expect(new Set(auth.options.disabledPaths)).toEqual(
            new Set(CLOSED_PATHS),
        );
    });

    it('never creates or reads a code over HTTP', async () => {
        const { post } = buildHarness();
        const body = { email: EMAIL, type: 'sign-in' };
        for (const path of [
            '/email-otp/create-verification-otp',
            '/email-otp/get-verification-otp',
        ]) {
            expect(await statusOf(post(path, body))).toBe(404);
        }
    });
});

describe('signing in with a code', () => {
    it('creates a verified account from the emailed code', async () => {
        const { auth, post, requestSignIn } = buildHarness();
        const otp = await requestSignIn(EMAIL);
        expect(otp).toMatch(new RegExp(`^\\d{${EMAIL_CODE_LENGTH}}$`, 'u'));
        const response = await post(EmailCodePath.SignIn, {
            email: EMAIL.toUpperCase(),
            otp,
        });
        expect(response.status).toBe(200);
        const active = await auth.api.getSession({
            headers: new Headers({ cookie: sessionCookie(response) }),
        });
        expect(active?.user).toMatchObject({
            email: EMAIL,
            emailVerified: true,
        });
    });

    it('names a new account after its address', async () => {
        const { auth, post, requestSignIn } = buildHarness({
            databaseHooks: { user: { create: { before: nameNewAccount } } },
        });
        const otp = await requestSignIn(EMAIL);
        await post(EmailCodePath.SignIn, { email: EMAIL, otp });
        const context = await auth.$context;
        const stored = await context.internalAdapter.findUserByEmail(EMAIL);
        expect(stored?.user).toMatchObject({
            email: EMAIL,
            emailVerified: true,
            name: 'member',
        });
    });

    it('works once', async () => {
        const { post, requestSignIn } = buildHarness();
        const otp = await requestSignIn(EMAIL);
        await post(EmailCodePath.SignIn, { email: EMAIL, otp });
        const replay = await post(EmailCodePath.SignIn, { email: EMAIL, otp });
        expect(replay.status).toBe(400);
        expect(sessionCookie(replay)).toBe('');
    });

    it('lets one of two simultaneous uses through', async () => {
        const { post, requestSignIn } = buildHarness();
        const otp = await requestSignIn(EMAIL);
        const responses = await Promise.all([
            post(EmailCodePath.SignIn, { email: EMAIL, otp }),
            post(EmailCodePath.SignIn, { email: EMAIL, otp }),
        ]);
        const statuses = responses.map(({ status }) => status);
        expect(statuses).toHaveLength(2);
        expect(new Set(statuses)).toEqual(new Set([200, 400]));
    });

    it('survives a wrong code but locks after three', async () => {
        const { post, requestSignIn } = buildHarness();
        const otp = await requestSignIn(EMAIL);
        const attempt = (code: string) =>
            post(EmailCodePath.SignIn, { email: EMAIL, otp: code });
        const mistyped = wrongCode(otp);
        expect(await statusOf(attempt(mistyped))).toBe(400);
        expect(await statusOf(attempt(otp))).toBe(200);

        const locked = await requestSignIn(EMAIL);
        const guess = wrongCode(locked);
        for (let index = 0; index < EMAIL_CODE_ATTEMPTS; index += 1) {
            expect(await statusOf(attempt(guess))).toBe(400);
        }
        expect(await errorCodeOf(attempt(locked))).toBe('TOO_MANY_ATTEMPTS');
        expect(await statusOf(attempt(locked))).toBe(400);
    });

    it('refuses an expired code', async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        const { post, requestSignIn } = buildHarness();
        const otp = await requestSignIn(EMAIL);
        vi.advanceTimersByTime((EMAIL_CODE_LIFETIME_SECONDS + 1) * 1000);
        const attempt = post(EmailCodePath.SignIn, { email: EMAIL, otp });
        expect(await errorCodeOf(attempt)).toBe('OTP_EXPIRED');
    });

    it('refuses the previous code, another address and the other kind', async () => {
        const { post, requestSignIn, signUp } = buildHarness();
        const older = await requestSignIn(EMAIL);
        const otp = await requestSignIn(EMAIL);
        if (older !== otp) {
            const stale = await post(EmailCodePath.SignIn, {
                email: EMAIL,
                otp: older,
            });
            expect(stale.status).toBe(400);
        }
        const elsewhere = await post(EmailCodePath.SignIn, {
            email: 'other@example.test',
            otp,
        });
        expect(elsewhere.status).toBe(400);
        const { code } = await signUp('fresh@example.test');
        const wrongKind = await post(EmailCodePath.SignIn, {
            email: 'fresh@example.test',
            otp: code,
        });
        expect(wrongKind.status).toBe(400);
    });

    it('never grants a role asked for in the request', async () => {
        const { auth, post, requestSignIn } = buildHarness();
        const otp = await requestSignIn(EMAIL);
        const body = { email: EMAIL, otp, role: 'root' };
        const refused = await statusOf(post(EmailCodePath.SignIn, body));
        expect(refused).toBe(400);
        const context = await auth.$context;
        await expect(
            context.internalAdapter.findUserByEmail(EMAIL),
        ).resolves.toBeNull();
    });

    it('answers a password sign-up alike for new and known addresses', async () => {
        const { post } = buildHarness({
            databaseHooks: { user: { create: { before: nameNewAccount } } },
        });
        for (const name of ['', ' Member ']) {
            const email = `known${name.length}@example.test`;
            const signUp = async () => {
                const response = await post('/sign-up/email', {
                    email,
                    name,
                    password: PASSWORD,
                });
                return signUpResponseSchema.parse(await response.json());
            };
            const created = await signUp();
            expect(await signUp()).toEqual(created);
            expect(created.user.name).toBe(name);
        }
    });

    it('drops the password somebody else set on an unverified address', async () => {
        const { auth, post, requestSignIn, signUp } = buildHarness();
        await signUp(EMAIL);
        const otp = await requestSignIn(EMAIL);
        const response = await post(EmailCodePath.SignIn, {
            email: EMAIL,
            otp,
        });
        expect(response.status).toBe(200);
        const context = await auth.$context;
        const stored = await context.internalAdapter.findUserByEmail(EMAIL, {
            includeAccounts: true,
        });
        expect(stored?.accounts).toEqual([]);
        const squatter = await post('/sign-in/email', {
            email: EMAIL,
            password: PASSWORD,
        });
        expect(squatter.status).toBe(401);
    });

    it('refuses a banned account', async () => {
        const { auth, post, requestSignIn } = buildHarness();
        await post(EmailCodePath.SignIn, {
            email: EMAIL,
            otp: await requestSignIn(EMAIL),
        });
        const context = await auth.$context;
        const stored = await context.internalAdapter.findUserByEmail(EMAIL);
        await context.internalAdapter.updateUser(stored?.user.id ?? '', {
            banned: true,
        });
        const response = await post(EmailCodePath.SignIn, {
            email: EMAIL,
            otp: await requestSignIn(EMAIL),
        });
        expect(response.status).toBe(403);
        expect(sessionCookie(response)).toBe('');
    });

    it('retires the session it replaces and leaves an audit line', async () => {
        const { auth, post, requestSignIn } = buildHarness({
            databaseHooks: authAuditHooks,
        });
        const signIn = async (cookie = '') =>
            sessionCookie(
                await post(
                    EmailCodePath.SignIn,
                    { email: EMAIL, otp: await requestSignIn(EMAIL) },
                    cookie,
                ),
            );
        const sessionOf = (cookie: string) =>
            auth.api.getSession({ headers: new Headers({ cookie }) });
        const first = await signIn();
        const second = await signIn(first);
        expect(await sessionOf(first)).toBeNull();
        const active = await sessionOf(second);
        expect(active?.user.email).toBe(EMAIL);
        expect(
            audited.lines.filter(
                ({ fields, message }) =>
                    message === '[auth.audit] session created' &&
                    Reflect.get(fields ?? {}, 'path') === EmailCodePath.SignIn,
            ),
        ).toHaveLength(2);
        expect(JSON.stringify(audited.lines)).not.toContain(EMAIL);
    });
});

async function cookieFrom(
    get: Harness['get'],
    lastSent: Harness['lastSent'],
): Promise<string> {
    const { url } = lastSent();
    return sessionCookie(await get(url));
}

describe('one mail, one use', () => {
    it('keeps the sign-in code when a mail scanner opened the link', async () => {
        const { get, lastSent, post, requestSignIn } = buildHarness();
        const otp = await requestSignIn(EMAIL);
        expect(await cookieFrom(get, lastSent)).not.toBe('');
        const attempt = (code: string) =>
            statusOf(post(EmailCodePath.SignIn, { email: EMAIL, otp: code }));
        expect(await attempt(wrongCode(otp))).toBe(400);
        expect(await attempt(otp)).toBe(200);
        expect(await attempt(otp)).toBe(400);
    });

    it('still ends the code after its lifetime when the link was opened', async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        const { get, lastSent, post, requestSignIn } = buildHarness();
        const otp = await requestSignIn(EMAIL);
        await cookieFrom(get, lastSent);
        vi.advanceTimersByTime((EMAIL_CODE_LIFETIME_SECONDS + 1) * 1000);
        const attempt = post(EmailCodePath.SignIn, { email: EMAIL, otp });
        expect(await errorCodeOf(attempt)).toBe('OTP_EXPIRED');
    });

    it('cancels the sign-in link once its code is used', async () => {
        const { get, lastSent, post, requestSignIn } = buildHarness();
        const otp = await requestSignIn(EMAIL.toUpperCase());
        const body = { email: EMAIL, otp };
        expect(await statusOf(post(EmailCodePath.SignIn, body))).toBe(200);
        expect(await cookieFrom(get, lastSent)).toBe('');
    });

    it('keeps the link when the code was wrong', async () => {
        const { get, lastSent, post, requestSignIn } = buildHarness();
        const otp = await requestSignIn(EMAIL);
        const body = { email: EMAIL, otp: wrongCode(otp) };
        expect(await statusOf(post(EmailCodePath.SignIn, body))).toBe(400);
        expect(await cookieFrom(get, lastSent)).not.toBe('');
    });

    it('leaves the link and code of another address alone', async () => {
        const { get, lastSent, post, requestSignIn } = buildHarness();
        const otp = await requestSignIn('other@example.test');
        await requestSignIn(EMAIL);
        await get(lastSent().url);
        const body = { email: 'other@example.test', otp };
        expect(await statusOf(post(EmailCodePath.SignIn, body))).toBe(200);
    });

    it('keeps the verification code when a mail scanner opened the link', async () => {
        const { get, post, signUp } = buildHarness();
        const { code, url } = await signUp(EMAIL);
        expect(sessionCookie(await get(url))).not.toBe('');
        const response = await post(EmailCodePath.Verify, {
            email: EMAIL,
            otp: code,
        });
        expect(response.status).toBe(200);
        expect(sessionCookie(response)).not.toBe('');
    });

    it('leaves the verification link without effect once its code is used', async () => {
        const { get, post, signUp } = buildHarness();
        const { code, url } = await signUp(EMAIL);
        const body = { email: EMAIL, otp: code };
        expect(await statusOf(post(EmailCodePath.Verify, body))).toBe(200);
        expect(sessionCookie(await get(url))).toBe('');
    });

    it('cancels a waiting verification code after a sign-in code', async () => {
        const { post, requestSignIn, signUp } = buildHarness();
        const { code } = await signUp(EMAIL);
        const otp = await requestSignIn(EMAIL);
        await post(EmailCodePath.SignIn, { email: EMAIL, otp });
        const body = { email: EMAIL, otp: code };
        expect(await statusOf(post(EmailCodePath.Verify, body))).toBe(400);
    });
});

describe('sending the mail again', () => {
    it('ends the older sign-in links and keeps the newest', async () => {
        const { get, requestSignIn, sent } = buildHarness();
        for (let index = 0; index < 3; index += 1) await requestSignIn(EMAIL);
        const [first, second, newest] = sent.map(({ url }) => url);
        for (const old of [first, second]) {
            const refused = await get(old ?? '');
            expect(sessionCookie(refused)).toBe('');
            expect(refused.headers.get('location')).toContain(
                'error=INVALID_TOKEN',
            );
        }
        expect(sessionCookie(await get(newest ?? ''))).not.toBe('');
        expect(sessionCookie(await get(first ?? ''))).toBe('');
    });

    it('leaves one working link after simultaneous requests, none after use', async () => {
        const { get, requestSignIn, sent } = buildHarness();
        await Promise.all(
            Array.from({ length: 5 }, () => requestSignIn(EMAIL)),
        );
        const responses = await Promise.all(sent.map(({ url }) => get(url)));
        const cookies = responses.map((response) => sessionCookie(response));
        expect(cookies.filter((cookie) => cookie !== '')).toHaveLength(1);
        for (const { url } of sent) {
            expect(sessionCookie(await get(url))).toBe('');
        }
    });

    it('ends every older link when the newest code is used', async () => {
        const { get, post, requestSignIn, sent } = buildHarness();
        await requestSignIn(EMAIL);
        const otp = await requestSignIn(EMAIL);
        const body = { email: EMAIL, otp };
        expect(await statusOf(post(EmailCodePath.SignIn, body))).toBe(200);
        for (const { url } of sent) {
            expect(sessionCookie(await get(url))).toBe('');
        }
    });

    it('ends the sign-in link when a verification link is opened', async () => {
        const { get, lastSent, requestSignIn, signUp } = buildHarness();
        const verification = await signUp(EMAIL);
        await requestSignIn(EMAIL);
        expect(sessionCookie(await get(verification.url))).not.toBe('');
        expect(await cookieFrom(get, lastSent)).toBe('');
    });

    it('ends the older verification links and keeps the newest', async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        const { get, lastSent, post, signUp } = buildHarness();
        const older = await signUp(EMAIL);
        vi.advanceTimersByTime(2000);
        await post('/send-verification-email', {
            callbackURL: '/profile',
            email: EMAIL,
        });
        const newest = lastSent();
        expect(newest.url).not.toBe(older.url);
        const refused = await get(older.url);
        expect(sessionCookie(refused)).toBe('');
        expect(refused.headers.get('location')).toContain(
            'callbackUrl=%2Fprofile&error=INVALID_TOKEN&link=verification',
        );
        expect(sessionCookie(await get(newest.url))).not.toBe('');
        const again = await get(newest.url);
        expect(again.headers.get('location')).toBe('/profile');
    });

    it('lets a stranger replace a link only as often as the rate limit', async () => {
        const { get, lastSent, post, sent } = buildHarness({
            isRateLimited: true,
        });
        const statuses: number[] = [];
        for (let index = 0; index < 7; index += 1) {
            statuses.push(
                await statusOf(post('/sign-in/magic-link', { email: EMAIL })),
            );
        }
        expect(statuses).toEqual([200, 200, 200, 200, 200, 429, 429]);
        expect(sent.every(({ to }) => to === EMAIL)).toBe(true);
        expect(await cookieFrom(get, lastSent)).not.toBe('');
    });
});

describe('verifying an address with a code', () => {
    it('verifies and signs in once', async () => {
        const { auth, post, signUp } = buildHarness();
        const { code } = await signUp(EMAIL);
        const body = { email: EMAIL, otp: code };
        const response = await post(EmailCodePath.Verify, body);
        expect(response.status).toBe(200);
        const active = await auth.api.getSession({
            headers: new Headers({ cookie: sessionCookie(response) }),
        });
        expect(active?.user.emailVerified).toBe(true);
        expect(await statusOf(post(EmailCodePath.Verify, body))).toBe(400);
    });

    it('answers the same for unknown, wrong, locked and expired codes', async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        const { post, signUp } = buildHarness();
        const { code } = await signUp(EMAIL);
        const attempt = async (email: string) => {
            const response = await post(EmailCodePath.Verify, {
                email,
                otp: wrongCode(code ?? ''),
            });
            return { body: await response.text(), status: response.status };
        };
        const unknown = await attempt('nobody@example.test');
        expect(unknown.status).toBe(400);
        for (let index = 0; index <= EMAIL_CODE_ATTEMPTS; index += 1) {
            expect(await attempt(EMAIL)).toEqual(unknown);
        }
        await signUp('late@example.test');
        vi.advanceTimersByTime((EMAIL_CODE_LIFETIME_SECONDS + 1) * 1000);
        expect(await attempt('late@example.test')).toEqual(unknown);
    });
});

describe('guessing', () => {
    it.each(Object.values(EmailCodePath))(
        'limits %s per client in the shared database',
        async (path) => {
            const { post, tables } = buildHarness({ isRateLimited: true });
            const statuses: number[] = [];
            for (let index = 0; index < 6; index += 1) {
                const response = await post(path, {
                    email: EMAIL,
                    otp: '000000',
                });
                statuses.push(response.status);
            }
            expect(statuses).toEqual([400, 400, 400, 400, 400, 429]);
            expect(tables.rateLimit).toHaveLength(1);
        },
    );

    it('limits an address across clients and both endpoints', async () => {
        const seen: string[] = [];
        const consume = vi.fn(
            ({ key, max }: { key: string; max: number }): Promise<boolean> => {
                seen.push(key);
                return Promise.resolve(
                    seen.filter((other) => other === key).length <= max,
                );
            },
        );
        const { post } = buildHarness({ consume, isRateLimited: true });
        const first = await post(EmailCodePath.SignIn, {
            email: EMAIL,
            otp: '000000',
        });
        expect(first.status).toBe(400);
        for (let index = 1; index < ADDRESS_ATTEMPTS; index += 1) {
            seen.push(seen[0] ?? '');
        }
        const refused = await post(EmailCodePath.Verify, {
            email: EMAIL.toUpperCase(),
            otp: '000000',
        });
        expect(refused.status).toBe(429);
        const other = await post(EmailCodePath.Verify, {
            email: 'other@example.test',
            otp: '000000',
        });
        expect(other.status).toBe(400);
        expect(seen.join(' ')).not.toContain(EMAIL);
    });
});

describe('secrecy', () => {
    it('keeps codes out of the logs and stores them keyed', async () => {
        const log = vi.fn();
        const { post, requestSignIn, tables } = buildHarness({ log });
        const otp = await requestSignIn(EMAIL);
        const row = tables.verification.find(({ identifier }) =>
            identifier.startsWith('sign-in-otp-'),
        );
        const digest = await crypto.subtle.digest(
            'SHA-256',
            new TextEncoder().encode(otp),
        );
        const plainHash = Buffer.from(digest);
        expect(row?.value).toMatch(/^[\da-f]{64}:0$/u);
        expect(row?.value).not.toContain(plainHash.toString('hex'));
        await post(EmailCodePath.SignIn, {
            email: EMAIL,
            otp: wrongCode(otp),
        });
        await post(EmailCodePath.SignIn, { email: EMAIL, otp });
        await post(EmailCodePath.SignIn, { email: EMAIL, otp });
        expect(JSON.stringify(log.mock.calls)).not.toContain(otp);
    });

    it('keeps the magic link working beside the code', async () => {
        const { get, lastSent, requestSignIn } = buildHarness();
        await requestSignIn(EMAIL);
        const { url } = lastSent();
        expect(url.startsWith(BASE_URL)).toBe(true);
        expect(sessionCookie(await get(url))).not.toBe('');
    });
});

describe('the language of the emails', () => {
    it.each([
        { body: { email: EMAIL }, path: '/sign-in/magic-link' },
        {
            body: { email: EMAIL, name: 'Member', password: PASSWORD },
            path: '/sign-up/email',
        },
    ])('is the language of the page that asked at $path', async (request) => {
        const { lastSent, post } = buildHarness();
        await post(request.path, request.body, '', Locale.Dutch);
        expect(lastSent().locale).toBe(Locale.Dutch);
    });
});
