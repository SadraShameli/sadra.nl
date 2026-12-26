import { describe, expect, it } from 'vitest';

import {
    sentryBaseOptions,
    withAbsoluteFilename,
} from '~/lib/observability/SentryOptions';

describe('sentryBaseOptions', () => {
    it('samples a tenth of production traces and every local one', () => {
        expect(
            sentryBaseOptions({
                nodeEnvironment: 'production',
            }).tracesSampleRate,
        ).toBe(0.1);
        expect(
            sentryBaseOptions({
                nodeEnvironment: 'development',
            }),
        ).toMatchObject({ environment: 'development', tracesSampleRate: 1 });
    });
});

describe('withAbsoluteFilename', () => {
    it.each([
        ['./.next/server/chunks/a.js', 'app:///.next/server/chunks/a.js'],
        ['/app/server.js', '/app/server.js'],
        ['native', 'native'],
        [undefined, undefined],
    ])('turns %s into a path Sentry finds the source map for', (from, to) => {
        expect(withAbsoluteFilename({ filename: from, lineno: 9 })).toEqual({
            filename: to,
            lineno: 9,
        });
    });
});
