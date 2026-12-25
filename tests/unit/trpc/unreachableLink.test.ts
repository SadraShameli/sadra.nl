import { createTRPCClient, httpLink, routerType } from '@trpc/client';
import SuperJSON from 'superjson';
import { describe, expect, it } from 'vitest';

import type { AppRouter } from '~/server/api/root';

import { unreachableLink } from '~/trpc/unreachableLink';

const MESSAGE = 'Not reached. Check your connection and try again.';

function askWith(fetch: () => Promise<Response>): Promise<unknown> {
    const client = createTRPCClient({
        links: [
            unreachableLink(MESSAGE),
            httpLink({
                fetch,
                transformer: SuperJSON,
                url: 'http://localhost/api/trpc',
            }),
        ],
        router: routerType<AppRouter>(),
    });
    return client.lifting.settings.get.query();
}

describe('unreachableLink', () => {
    it('says in plain words that the server was not reached', async () => {
        await expect(
            askWith(() => Promise.reject(new TypeError('Failed to fetch'))),
        ).rejects.toThrow(MESSAGE);
    });

    it('leaves an answer of the server and a cancelled request alone', async () => {
        const answer = SuperJSON.serialize({
            code: -32_603,
            data: { code: 'INTERNAL_SERVER_ERROR', httpStatus: 500 },
            message: 'The server said no',
        });
        await expect(
            askWith(() =>
                Promise.resolve(
                    Response.json({ error: answer }, { status: 500 }),
                ),
            ),
        ).rejects.toThrow('The server said no');
        await expect(
            askWith(() =>
                Promise.reject(new DOMException('Cancelled', 'AbortError')),
            ),
        ).rejects.toThrow('Cancelled');
    });
});
