import { betterAuth } from 'better-auth';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { describe, expect, it, vi } from 'vitest';

import {
    authIpAddressOptions,
    authRateLimitOptions,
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
                headers: { 'x-real-ip': '198.51.100.4' },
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
