import type pg from 'pg';
import type pino from 'pino';

import * as Sentry from '@sentry/nextjs';
import { makeSignature } from 'better-auth/crypto';
import { Writable } from 'node:stream';
import { format } from 'node:util';
import { afterAll, beforeAll, beforeEach, expect, it, vi } from 'vitest';

import {
    sentEnvelopes,
    stubSentryEnvironment,
} from '../../lib/observability/sentryCapture';

const state = vi.hoisted(() => ({
    cookie: '',
    failed: [] as unknown[],
    output: [] as string[],
}));

vi.mock('@sentry/nextjs', async () => {
    const { recordingSdk } =
        await import('../../lib/observability/sentryCapture');
    return recordingSdk('server');
});
vi.mock('pino', async (importOriginal) => {
    const original = await importOriginal<{ default: typeof pino }>();
    const sink = new Writable({
        write: (chunk, _encoding, done) => {
            state.output.push(String(chunk));
            done();
        },
    });
    const build = () => original.default({ level: 'debug' }, sink);
    return { default: Object.assign(build, { stdTimeFunctions: {} }) };
});
vi.mock('next/headers', () => ({
    cookies: () => Promise.reject(new Error('outside a request')),
    headers: () => Promise.resolve(new Headers({ cookie: state.cookie })),
}));
vi.mock('next/server', () => ({
    after: vi.fn(),
    connection: () => Promise.resolve(),
}));
vi.mock('@vercel/functions', () => ({ attachDatabasePool: vi.fn() }));
vi.mock('~/lib/email', () => ({ mailer: { send: vi.fn() } }));
vi.mock('~/environment', () => ({
    environment: {
        AUTH_GITHUB_ID: 'github-id',
        AUTH_GITHUB_SECRET: 'github-secret',
        AUTH_SECRET: 'failed-query-test-secret-0123456789',
        DATABASE_URL: 'postgres://nobody@127.0.0.1:1/none',
        NEXT_PUBLIC_SERVER_URL: 'http://localhost:3000',
        NODE_ENV: 'test',
    },
}));
vi.mock('pg', async (importOriginal) => {
    const original = await importOriginal<{ default: typeof pg }>();
    const refuse = (config: { text: string }, values: unknown[] = []) => {
        if (/^(?:begin|commit|rollback)/iu.test(config.text)) {
            return Promise.resolve({ rows: [] });
        }
        state.failed.push(...values);
        const shown = values.map(String).join(', ');
        const error = new original.default.DatabaseError(
            `invalid input syntax for type uuid: "${shown}"`,
            1,
            'error',
        );
        error.code = '22P02';
        error.detail = `Failing row contains (${shown}).`;
        error.where = `unnamed portal parameter $1 = '${shown}'`;
        return Promise.reject(error);
    };
    class FailingPool {
        on = vi.fn();
        query = refuse;
        connect() {
            return Promise.resolve({ query: refuse, release: vi.fn() });
        }
    }
    return { default: { ...original.default, Pool: FailingPool } };
});

const ORIGIN = 'http://localhost:3000';
const EMAIL = 'owner@example.test';
const PASSWORD = 'Quartz-Lantern-Harbor-97';
const SESSION_TOKEN = 'sessiontoken4f9c2e7b8d1a6c3e';
const LINK_TOKEN = 'linktoken5b7e0f2d9a4c1b8e';

const POSTS: readonly (readonly [string, object])[] = [
    ['/sign-in/email', { email: EMAIL, password: PASSWORD }],
    ['/sign-up/email', { email: EMAIL, name: 'Owner', password: PASSWORD }],
    ['/sign-in/magic-link', { email: EMAIL }],
    ['/sign-in/email-otp', { email: EMAIL, otp: '739164' }],
    ['/email-otp/verify-email', { email: EMAIL, otp: '739164' }],
    ['/request-password-reset', { email: EMAIL }],
    ['/reset-password', { newPassword: PASSWORD, token: LINK_TOKEN }],
    ['/change-email', { newEmail: 'next@example.test' }],
    ['/admin/set-role', { role: 'user', userId: 'userid7f3b9d2e' }],
    ['/sign-in/social', { provider: 'github' }],
];

const GETS = [
    '/get-session',
    '/admin/list-users?limit=1',
    `/magic-link/verify?token=${LINK_TOKEN}`,
    `/reset-password/${LINK_TOKEN}?callbackURL=%2Freset-password`,
    `/callback/github?code=oauthcode8c5a1d&state=${LINK_TOKEN}`,
    `/delete-user/callback?token=${LINK_TOKEN}`,
];

function everythingWritten(): string {
    return [...state.output, sentEnvelopes()].join('\n');
}

function expectCleanOutput(): void {
    const values = state.failed
        .filter((value) => typeof value === 'string')
        .filter((value) => value.length > 5);
    expect(state.failed.length).toBeGreaterThan(0);
    const written = everythingWritten();
    expect(values.filter((value) => written.includes(value))).toEqual([]);
}

async function reportLikeNext(run: Promise<unknown>): Promise<unknown> {
    const { onRequestError } = await import('~/instrumentation');
    const [settled] = await Promise.allSettled([run]);
    const error: unknown =
        settled.status === 'rejected' ? settled.reason : null;
    console.error(error);
    onRequestError(
        error,
        { headers: {}, method: 'GET', path: '/profile' },
        {
            routePath: '/profile',
            routerKind: 'App Router',
            routeType: 'render',
        },
    );
    return error;
}

beforeAll(async () => {
    stubSentryEnvironment('nodejs');
    const { register } = await import('~/instrumentation');
    await register();
    const signature = await makeSignature(
        SESSION_TOKEN,
        'failed-query-test-secret-0123456789',
    );
    const { auth } = await import('~/lib/auth/server');
    const { authCookies } = await auth.$context;
    state.cookie = `${authCookies.sessionToken.name}=${encodeURIComponent(`${SESSION_TOKEN}.${signature}`)}`;
    for (const method of ['error', 'warn', 'log', 'info', 'debug'] as const) {
        vi.spyOn(console, method).mockImplementation((...parts: unknown[]) => {
            state.output.push(format(...parts));
        });
    }
    for (const stream of [process.stdout, process.stderr]) {
        vi.spyOn(stream, 'write').mockImplementation((chunk) => {
            state.output.push(String(chunk));
            return true;
        });
    }
});

afterAll(() => {
    vi.restoreAllMocks();
});

beforeEach(() => {
    state.failed.length = 0;
    state.output.length = 0;
});

it.each(POSTS)('POST %s prints no query value', async (path, body) => {
    const { POST } = await import('~/app/api/auth/[...all]/route');
    await POST(
        new Request(`${ORIGIN}/api/auth${path}`, {
            body: JSON.stringify(body),
            headers: {
                'content-type': 'application/json',
                cookie: state.cookie,
                origin: ORIGIN,
            },
            method: 'POST',
        }),
    );
    expectCleanOutput();
});

it.each(GETS)('GET %s prints no query value', async (path) => {
    const { GET } = await import('~/app/api/auth/[...all]/route');
    await GET(
        new Request(`${ORIGIN}/api/auth${path}`, {
            headers: { cookie: state.cookie },
        }),
    );
    expectCleanOutput();
});

it('keeps a session read of a server component clean and useful', async () => {
    const { getServerSession } = await import('~/lib/auth/server');
    await reportLikeNext(getServerSession());
    expect(state.failed).toContain(SESSION_TOKEN);
    await Sentry.flush(3000);
    expectCleanOutput();
    const written = everythingWritten();
    expect(written).toContain('from "sadranl_session"');
    expect(written).toContain('invalid input syntax for type uuid');
    expect(written).toContain('22P02');
    expect(written).toMatch(/\n\s+at /u);
});

it('keeps queries outside better-auth and in transactions clean', async () => {
    const { isWithinRateLimit } =
        await import('~/lib/observability/rate-limit');
    const { captureError } = await import('~/lib/observability/logger');
    const { db, user } = await import('~/server/db');
    const { eq } = await import('drizzle-orm');
    const limit = { bucket: 'bucket-name', key: EMAIL, max: 1, windowMs: 1 };
    captureError(await reportLikeNext(isWithinRateLimit(limit)));
    const nested = db.transaction((outer) =>
        outer.transaction((inner) =>
            inner.query.user.findFirst({ where: eq(user.email, EMAIL) }),
        ),
    );
    captureError(await reportLikeNext(nested));
    await Sentry.flush(3000);
    expect(state.failed).toContain(EMAIL);
    expectCleanOutput();
});
