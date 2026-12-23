'use client';

import { useQuery } from '@tanstack/react-query';

import {
    CredentialRegistry,
    CredentialRole,
} from '~/lib/accounting/credentials/index';
import { useTRPC } from '~/trpc/react';

export interface ActiveCredentials {
    accounting: ActiveCredential | undefined;
    isError: boolean;
    isLoading: boolean;
    retry: () => void;
    source: ActiveCredential | undefined;
    sources: ActiveCredential[];
}

interface ActiveCredential {
    id: string;
    isActive: boolean;
    kind: string;
    label: string;
}

export function useActiveCredentials(): ActiveCredentials {
    const api = useTRPC();
    const credentialsQ = useQuery(
        api.accounting.credentials.list.queryOptions(),
    );
    const all = credentialsQ.data ?? [];

    const listByRole = (role: CredentialRole): ActiveCredential[] =>
        all.filter(
            (c) => CredentialRegistry.instance.get(c.kind)?.role === role,
        );
    const sources = listByRole(CredentialRole.Transactions);
    return {
        accounting: resolveActive(listByRole(CredentialRole.Accounting)),
        isError: credentialsQ.isError && credentialsQ.data === undefined,
        isLoading: credentialsQ.isPending,
        retry: () => {
            void credentialsQ.refetch();
        },
        source: resolveActive(sources),
        sources,
    };
}

function resolveActive(
    connections: ActiveCredential[],
): ActiveCredential | undefined {
    return (
        connections.find((connection) => connection.isActive) ?? connections[0]
    );
}
