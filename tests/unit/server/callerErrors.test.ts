import { TRPCError } from '@trpc/server';
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { describe, expect, it, vi } from 'vitest';

import {
    type ContextType,
    createTRPCRouter,
    publicProcedure,
} from '~/server/api/trpc';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', () => ({ db: {} }));
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));

const SQL = 'Failed query: select "token_hash" from "sadranl_device"';

const router = createTRPCRouter({
    explained: publicProcedure.query(() => {
        throw new TRPCError({
            cause: new Error(SQL),
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Could not save credential',
        });
    }),
    notFound: publicProcedure.query(() => {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Unit not found' });
    }),
    raw: publicProcedure.query(() => {
        throw new Error(SQL);
    }),
});

async function bodyOf(
    path: keyof typeof router,
    session: ContextType['session'] = null,
): Promise<string> {
    const response = await fetchRequestHandler({
        createContext: () => ({
            db: {} as never,
            headers: new Headers(),
            session,
        }),
        endpoint: '/api/trpc',
        req: new Request(`http://localhost/api/trpc/${path}`),
        router,
    });
    return response.text();
}

function sessionOf(role: string): ContextType['session'] {
    return {
        user: { email: `${role}@example.com`, id: 'u1', role },
    } as never;
}

describe('tRPC error messages', () => {
    it.each([null, sessionOf('user'), sessionOf('admin')])(
        'hide an unexpected failure from a caller who is not root',
        async (session) => {
            const body = await bodyOf('raw', session);
            expect(body).not.toContain('token_hash');
            expect(body).toContain('Internal server error');
        },
    );

    it('show an unexpected failure to root', async () => {
        expect(await bodyOf('raw', sessionOf('root'))).toContain(
            'Failed query',
        );
    });

    it('keep the messages a procedure chose itself', async () => {
        expect(await bodyOf('explained')).toContain(
            'Could not save credential',
        );
        expect(await bodyOf('notFound')).toContain('Unit not found');
    });
});
