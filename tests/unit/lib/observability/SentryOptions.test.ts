import { describe, expect, it } from 'vitest';

import { sentryBaseOptions } from '~/lib/observability/SentryOptions';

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
