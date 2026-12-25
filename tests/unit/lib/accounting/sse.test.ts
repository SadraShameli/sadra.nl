import { DrizzleQueryError } from 'drizzle-orm/errors';
import { expect, it, vi } from 'vitest';

import { asSseResponse } from '~/lib/accounting/sse';

vi.mock('server-only', () => ({}));
vi.mock('~/lib/observability/logger', () => ({ captureError: vi.fn() }));

const SEALED_SECRET = 'sealed0secret0that0must0not0leak';

const failingRun: AsyncIterable<never> = {
    [Symbol.asyncIterator]: () => ({
        next: () =>
            Promise.reject(
                new DrizzleQueryError(
                    'update "sadranl_accounting_importer_credential" set "ciphertext" = $1',
                    [SEALED_SECRET],
                    new Error('canceling statement due to statement timeout'),
                ),
            ),
    }),
};

it('streams a failed query to the browser without its bound parameters', async () => {
    const body = await asSseResponse(failingRun).text();

    expect(body).toContain('event: error');
    expect(body).toContain('accounting.unexpected');
    expect(body).not.toContain('Failed query');
    expect(body).not.toContain(SEALED_SECRET);
});

it('finishes the run when the browser stops listening', async () => {
    const { promise: isListening, resolve: stopListening } =
        Promise.withResolvers<null>();
    const { promise: finished, resolve: finish } =
        Promise.withResolvers<string>();
    async function* run(): AsyncGenerator<string> {
        yield 'posting';
        await isListening;
        yield 'posted';
        yield 'progress';
        finish('status saved');
    }
    const reader = asSseResponse(run()).body?.getReader();
    await reader?.read();
    await reader?.cancel();
    stopListening(null);

    expect(
        await Promise.race([
            finished,
            new Promise((resolve) => setTimeout(resolve, 200)),
        ]),
    ).toBe('status saved');
});
