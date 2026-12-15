import { betterAuth } from 'better-auth';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { describe, expect, it, vi } from 'vitest';

import {
    authIpAddressOptions,
    authRateLimitOptions,
    sessionBucketKey,
    sessionRateLimit,
} from '~/lib/auth/rateLimitOptions';

const SIGN_IN_ATTEMPTS = 4;

function signInRequest(): Request {
    return new Request('http://localhost:3000/api/auth/sign-in/email', {
        body: JSON.stringify({
            email: 'nobody@x.test',
            password: 'Quartz-Lantern-Harbor-97',
        }),
        headers: {
            'content-type': 'application/json',
            origin: 'http://localhost:3000',
        },
        method: 'POST',
    });
}

describe('authRateLimitOptions', () => {
    it('keeps sign-in counters in the shared database, not in one instance', async () => {
        const tables = {
            account: [],
            rateLimit: [] as unknown[],
            session: [],
            user: [],
            verification: [],
        };
        const auth = betterAuth({
            baseURL: 'http://localhost:3000',
            database: memoryAdapter(tables),
            emailAndPassword: { enabled: true },
            rateLimit: authRateLimitOptions(true),
            secret: 'rate-limit-test-secret-0123456789',
        });

        const statuses: number[] = [];
        for (let attempt = 0; attempt < SIGN_IN_ATTEMPTS; attempt += 1) {
            const response = await auth.handler(signInRequest());
            statuses.push(response.status);
        }

        expect(tables.rateLimit).toHaveLength(1);
        expect(statuses.at(-1)).toBe(429);
    });
});

it('resets the session budget during continuous browsing and rejects bursts', async () => {
    let count = 0;
    let resetAt = 0;
    const auth = betterAuth({
        advanced: { ipAddress: authIpAddressOptions },
        baseURL: 'http://localhost:3000',
        database: memoryAdapter({
            account: [],
            rateLimit: [],
            session: [],
            user: [],
            verification: [],
        }),
        plugins: [
            sessionRateLimit(({ key, max, windowMs }) => {
                expect(key).toBe('198.51.100.4');
                if (Date.now() >= resetAt) {
                    count = 0;
                    resetAt = Date.now() + windowMs;
                }
                return Promise.resolve(++count <= max);
            }),
        ],
        rateLimit: authRateLimitOptions(true),
        secret: 'rate-limit-test-secret-0123456789',
    });
    const check = async () => {
        const response = await auth.handler(
            new Request('http://localhost:3000/api/auth/get-session', {
                headers: {
                    cookie: 'better-auth.session_token=invalid',
                    'x-real-ip': '198.51.100.4',
                },
            }),
        );
        return response.status;
    };
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
        for (let index = 0; index < 121; index++) {
            expect(await check()).toBe(200);
            vi.advanceTimersByTime(1000);
        }
        for (let index = 1; index < 120; index++)
            expect(await check()).toBe(200);
        expect(await check()).toBe(429);
    } finally {
        vi.useRealTimers();
    }
});

it('retries session admission only when the pool could not establish a connection', async () => {
    const consume = vi
        .fn()
        .mockRejectedValueOnce(
            new Error('Failed query', {
                cause: new Error(
                    'Connection terminated due to connection timeout',
                ),
            }),
        )
        .mockResolvedValueOnce(true);
    const auth = betterAuth({
        baseURL: 'http://localhost:3000',
        database: memoryAdapter({
            account: [],
            rateLimit: [],
            session: [],
            user: [],
            verification: [],
        }),
        plugins: [sessionRateLimit(consume)],
        rateLimit: authRateLimitOptions(true),
        secret: 'rate-limit-test-secret-0123456789',
    });
    const response = await auth.handler(
        new Request('http://localhost:3000/api/auth/get-session', {
            headers: { cookie: 'better-auth.session_token=invalid' },
        }),
    );
    expect(response.status).toBe(200);
    expect(consume).toHaveBeenCalledTimes(2);
});

it('isolates signed sessions behind a proxy without exposing the token', async () => {
    const first = await sessionBucketKey(null, async () => 'verified-a');
    expect(first).not.toContain('verified-a');
    expect(first).not.toBe(
        await sessionBucketKey(null, async () => 'verified-b'),
    );
    expect(await sessionBucketKey(null, async () => false)).toBeNull();
    expect(await sessionBucketKey('192.0.2.1', async () => false)).toBe(
        '192.0.2.1',
    );
    expect(await sessionBucketKey('192.0.2.1', async () => 'verified-a')).toBe(
        first,
    );
    expect(
        await sessionBucketKey('192.0.2.1', async () => 'verified-b'),
    ).not.toBe(first);
});

it('does not charge cookie-free page visits to the signed-in session budget', async () => {
    const consume = vi.fn().mockResolvedValue(false);
    const auth = betterAuth({
        advanced: { ipAddress: authIpAddressOptions },
        baseURL: 'http://localhost:3000',
        database: memoryAdapter({
            account: [],
            rateLimit: [],
            session: [],
            user: [],
            verification: [],
        }),
        plugins: [sessionRateLimit(consume)],
        rateLimit: authRateLimitOptions(true),
        secret: 'rate-limit-test-secret-0123456789',
    });
    const check = (cookie: string) =>
        auth.handler(
            new Request('http://localhost:3000/api/auth/get-session', {
                headers: { cookie, 'x-real-ip': '198.51.100.4' },
            }),
        );
    const anonymous = await check('some-other-app.session_token=unrelated');
    expect(anonymous.status).toBe(200);
    expect(await anonymous.json()).toBeNull();
    expect(consume).not.toHaveBeenCalled();
    const invalid = await check('better-auth.session_token=invalid');
    expect(invalid.status).toBe(429);
    expect(consume).toHaveBeenCalledOnce();
});
