import { TRPCError } from '@trpc/server';
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { DrizzleQueryError } from 'drizzle-orm/errors';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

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
const PROVIDER_FAILURE = 'Moneybird answered 503';
const PLAIN_PROBLEM = 'Match repeats a group that can stall an import.';

const errorMessageSchema = z.object({ message: z.string() });
const errorBodySchema = z.object({
    error: z.object({ json: errorMessageSchema }),
});

const ruleInput = z
    .object({ display: z.string().min(1), match: z.string() })
    .default({ display: '', match: '(a+)+' })
    .superRefine((_input, context) => {
        context.addIssue({
            code: 'custom',
            message: PLAIN_PROBLEM,
            path: ['match'],
        });
    });

const router = createTRPCRouter({
    damagedRow: publicProcedure.query(() =>
        z.object({ body: z.string() }).parse({ body: 1 }),
    ),
    database: publicProcedure.query(() => {
        throw new DrizzleQueryError(SQL, [], new Error('timeout'));
    }),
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
    provider: publicProcedure.query(() => {
        throw new Error(PROVIDER_FAILURE);
    }),
    raw: publicProcedure.query(() => {
        throw new Error(SQL);
    }),
    validated: publicProcedure.input(ruleInput).query(() => null),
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

async function messageOf(
    path: keyof typeof router,
    session: ContextType['session'] = null,
): Promise<string> {
    const body: unknown = JSON.parse(await bodyOf(path, session));
    const { error } = errorBodySchema.parse(body);
    return error.json.message;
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
            expect(body).toContain(
                'Something went wrong on our side. Try again.',
            );
        },
    );

    it('show an unexpected failure to root', async () => {
        expect(await bodyOf('provider', sessionOf('root'))).toContain(
            PROVIDER_FAILURE,
        );
    });

    it.each(['database', 'damagedRow'] as const)(
        'hide a storage failure (%s) even from root',
        async (path) => {
            const message = await messageOf(path, sessionOf('root'));
            expect(message).toBe(
                'Something went wrong on our side. Try again.',
            );
            expect(await bodyOf(path, sessionOf('root'))).not.toContain(
                'token_hash',
            );
        },
    );

    it('turn a refused input into plain sentences', async () => {
        expect(await messageOf('validated')).toBe(PLAIN_PROBLEM);
        expect(await bodyOf('validated')).toContain('zodError');
    });

    it('keep the messages a procedure chose itself', async () => {
        expect(await bodyOf('explained')).toContain(
            'Could not save credential',
        );
        expect(await bodyOf('notFound')).toContain('Unit not found');
    });
});
