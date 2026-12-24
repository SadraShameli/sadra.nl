'use client';

import { useQuery } from '@tanstack/react-query';

import { LoadNotice } from '~/components/LoadedContent';
import { useTRPC } from '~/trpc/react';

interface LoadNoticeProperties {
    readonly credentialId: string;
}

export function LedgerLoadNotice({ credentialId }: LoadNoticeProperties) {
    const api = useTRPC();
    const ledgers = useQuery(
        api.accounting.ledgers.list.queryOptions(
            { credentialId },
            { enabled: !!credentialId },
        ),
    );
    return <LoadNotice noun="the ledger accounts" query={ledgers} />;
}

export function TaxCodeLoadNotice({ credentialId }: LoadNoticeProperties) {
    const api = useTRPC();
    const taxCodes = useQuery(
        api.accounting.taxCodes.list.queryOptions(
            { credentialId },
            { enabled: !!credentialId },
        ),
    );
    return <LoadNotice noun="the VAT codes" query={taxCodes} />;
}
