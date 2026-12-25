import {
    defaultShouldDehydrateQuery,
    QueryClient,
} from '@tanstack/react-query';
import { isTRPCClientError } from '@trpc/client';
import SuperJSON from 'superjson';

import type { AppRouter } from '~/server/api/root';

const LIFTING_KEY = [['lifting']];
const MAX_RETRIES = 3;
const TEMPORARY_CLIENT_STATUSES: ReadonlySet<number> = new Set([408, 429]);

export function createQueryClient(): QueryClient {
    const client = new QueryClient({
        defaultOptions: {
            dehydrate: {
                serializeData: SuperJSON.serialize,
                shouldDehydrateQuery: (query) =>
                    defaultShouldDehydrateQuery(query) ||
                    query.state.status === 'pending',
            },
            hydrate: {
                deserializeData: SuperJSON.deserialize,
            },
            queries: {
                refetchOnMount: false,
                refetchOnWindowFocus: false,
                retry: (failureCount, error) =>
                    failureCount < MAX_RETRIES && !isRefusedForGood(error),
                staleTime: 30 * 1000,
            },
        },
    });
    client.setQueryDefaults(LIFTING_KEY, {
        refetchOnMount: ({ state }) => state.isInvalidated,
    });
    return client;
}

function isRefusedForGood(error: Error): boolean {
    if (!isTRPCClientError<AppRouter>(error)) return false;
    const status = error.data?.httpStatus;
    return (
        status !== undefined &&
        status >= 400 &&
        status < 500 &&
        !TEMPORARY_CLIENT_STATUSES.has(status)
    );
}
