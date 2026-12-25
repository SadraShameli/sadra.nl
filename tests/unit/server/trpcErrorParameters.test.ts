import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { DrizzleQueryError } from 'drizzle-orm/errors';
import { expect, it, vi } from 'vitest';

import { createTRPCRouter, publicProcedure } from '~/server/api/trpc';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', () => ({ db: {} }));
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));

const BOUND_VALUE = 'device0token0hash0that0must0not0leak';

const router = createTRPCRouter({
    failedQuery: publicProcedure.query(() => {
        throw new DrizzleQueryError(
            'select "id" from "sadranl_device" where "token_hash" = $1',
            [BOUND_VALUE],
            new Error('canceling statement due to statement timeout'),
        );
    }),
});

it('sends no bound query parameter to the browser, nor the query, not even to root', async () => {
    const response = await fetchRequestHandler({
        createContext: () => ({
            db: {} as never,
            headers: new Headers(),
            session: {
                user: { email: 'root@example.com', id: 'u1', role: 'root' },
            } as never,
        }),
        endpoint: '/api/trpc',
        req: new Request('http://localhost/api/trpc/failedQuery'),
        router,
    });
    const body = await response.text();

    expect(body).toContain('Something went wrong on our side. Try again.');
    expect(body).not.toContain('token_hash');
    expect(body).not.toContain(BOUND_VALUE);
});
