import type { ErrorEvent } from '@sentry/nextjs';

import { DrizzleQueryError } from 'drizzle-orm/errors';
import { describe, expect, it } from 'vitest';

import {
    redacted,
    redactedFields,
    serializeError,
    withoutSecrets,
} from '~/lib/observability/Redaction';

const SESSION_TOKEN = 'zq81session0token0value0that0must0not0leak';

function failedSessionInsert(): DrizzleQueryError {
    return new DrizzleQueryError(
        'insert into "sadranl_session" ("id", "token", "user_id") values ($1, $2, $3)',
        ['session-1', SESSION_TOKEN, 'user-1'],
        new Error('canceling statement due to statement timeout'),
    );
}

describe('serializeError', () => {
    it('keeps the failed query but drops its bound parameters', () => {
        const serialized = JSON.stringify(
            serializeError(failedSessionInsert()),
        );

        expect(serialized).not.toContain(SESSION_TOKEN);
        expect(serialized).toContain('insert into');
        expect(serialized).toContain('statement timeout');
    });
});

describe('redacted', () => {
    it('removes bound parameters from a Sentry event before it is sent', () => {
        const error = failedSessionInsert();
        const event: ErrorEvent = {
            breadcrumbs: [{ message: error.message }],
            exception: {
                values: [{ type: 'DrizzleQueryError', value: error.message }],
            },
            message: error.message,
            type: undefined,
        };

        const scrubbed = JSON.stringify(redacted(event));

        expect(scrubbed).not.toContain(SESSION_TOKEN);
        expect(scrubbed).toContain('insert into');
    });

    it('removes bound parameters from console arguments and extra data', () => {
        const { message, stack } = failedSessionInsert();
        const logged = {
            message,
            params: ['session-1', SESSION_TOKEN],
            query: 'insert into "sadranl_session"',
            stack,
        };
        const event: ErrorEvent = {
            breadcrumbs: [
                {
                    data: { arguments: ['[db]', logged], logger: 'console' },
                    message: `${stack}\n${stack}`,
                },
            ],
            extra: { details: [message], err: { cause: logged }, retries: 2 },
            type: undefined,
        };

        const scrubbed = redacted(event);

        expect(JSON.stringify(scrubbed)).not.toContain(SESSION_TOKEN);
        expect(JSON.stringify(scrubbed)).toContain('insert into');
        expect(scrubbed.extra?.retries).toBe(2);
        expect(scrubbed.breadcrumbs?.[0]?.data?.logger).toBe('console');
    });

    it('looks inside class instances but leaves SDK internals alone', () => {
        class FailedQuery {
            readonly params = [SESSION_TOKEN];
            readonly query = 'select 1';
        }
        const scope = new Map([['scope', SESSION_TOKEN]]);
        const event: ErrorEvent = {
            extra: { failed: new FailedQuery() },
            sdkProcessingMetadata: { scope },
            type: undefined,
        };

        const scrubbed = redacted(event);

        expect(scrubbed.extra).toEqual({ failed: { query: 'select 1' } });
        expect(scrubbed.sdkProcessingMetadata?.scope).toBe(scope);
    });
});

describe('withoutSecrets', () => {
    it.each([
        [
            '/reset-password?token=abc123&x=1',
            '/reset-password?token=[Filtered]&x=1',
        ],
        [
            '/api/auth/reset-password/abc123?callbackURL=%2F',
            '/api/auth/reset-password/[Filtered]?callbackURL=%2F',
        ],
        ['/a?token=a%2Fb#top', '/a?token=[Filtered]#top'],
        [
            '/login?next=%2Freset-password%3Ftoken%3Dabc123%26x%3D1',
            '/login?next=%2Freset-password%3Ftoken%3D[Filtered]%26x%3D1',
        ],
        [
            '/api/auth/callback/google?state=abc&code=def',
            '/api/auth/callback/google?state=[Filtered]&code=[Filtered]',
        ],
        ['bad link eyJhbGciOiJI.eyJlbWFpbCI6.c2ln-_x', 'bad link [Filtered]'],
        [
            '{"otp":"481920","newPassword": "a b","id":"1"}',
            '{"otp":"[Filtered]","newPassword": "[Filtered]","id":"1"}',
        ],
        [
            String.raw`"{\"password\":\"x&y\",\"id\":1}"`,
            String.raw`"{\"password\":\"[Filtered]\",\"id\":1}"`,
        ],
        ['/reset-password', '/reset-password'],
        [
            '/profile/prop-calculator?plan=a&wr=0.4',
            '/profile/prop-calculator?plan=a&wr=0.4',
        ],
    ])('turns %s into %s', (text, expected) => {
        expect(withoutSecrets(text)).toBe(expected);
        expect(withoutSecrets(expected)).toBe(expected);
    });
});

describe('redactedFields', () => {
    it('hides secret fields at every depth and keeps the rest', () => {
        const at = new Date(0);
        const loop: Record<string, unknown> = { id: 1 };
        loop.self = loop;
        expect(
            redactedFields({
                at,
                filter: { params: ['kept'] },
                list: [{ otp: '481920' }, '/a?token=abc'],
                loop,
                nested: { Token: 'abc', userId: 'user-1' },
                newPassword: 'x',
                otp: 481_920,
                page: new URL('https://sadra.nl/a?token=abc'),
                'set-cookie': ['session_token=abc'],
            }),
        ).toEqual({
            at,
            filter: { params: ['kept'] },
            list: [{ otp: '[Filtered]' }, '/a?token=[Filtered]'],
            loop: { id: 1, self: '[Circular]' },
            nested: { Token: '[Filtered]', userId: 'user-1' },
            newPassword: '[Filtered]',
            otp: '[Filtered]',
            page: 'https://sadra.nl/a?token=[Filtered]',
            'set-cookie': '[Filtered]',
        });
    });
});
