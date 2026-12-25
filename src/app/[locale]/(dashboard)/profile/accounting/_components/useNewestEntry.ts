'use client';

import { useQuery } from '@tanstack/react-query';

import { useTRPC } from '~/trpc/react';

export interface NewestEntry {
    readonly isReading: boolean;
    readonly isWithinBooks: boolean;
    readonly read: () => void;
}

export function useNewestEntry(
    credentialId: string,
    startDate: string | undefined,
): NewestEntry {
    const api = useTRPC();
    const newestQ = useQuery(
        api.accounting.mutations.latestDate.queryOptions(
            { credentialId },
            {
                enabled: credentialId !== '',
                refetchOnMount: 'always',
                retry: false,
                staleTime: 0,
            },
        ),
    );
    const newest =
        newestQ.isError || newestQ.isPaused ? undefined : newestQ.data;
    return {
        isReading: newestQ.isFetching && !newestQ.isPaused,
        isWithinBooks:
            newest !== null &&
            (newest === undefined ||
                startDate === undefined ||
                startDate <= newest),
        read: () => void newestQ.refetch(),
    };
}
