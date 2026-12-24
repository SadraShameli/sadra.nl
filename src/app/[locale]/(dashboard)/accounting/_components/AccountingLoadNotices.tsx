'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { LoadNotice } from '~/components/LoadedContent';
import { useTRPC } from '~/trpc/react';

interface LoadNoticeProperties {
    readonly credentialId: string;
}

export function LedgerLoadNotice({ credentialId }: LoadNoticeProperties) {
    const loads = useTranslations('accounting.labels.loads');
    const api = useTRPC();
    const ledgers = useQuery(
        api.accounting.ledgers.list.queryOptions(
            { credentialId },
            { enabled: !!credentialId },
        ),
    );
    return <LoadNotice noun={loads('ledgers')} query={ledgers} />;
}

export function TaxCodeLoadNotice({ credentialId }: LoadNoticeProperties) {
    const loads = useTranslations('accounting.labels.loads');
    const api = useTRPC();
    const taxCodes = useQuery(
        api.accounting.taxCodes.list.queryOptions(
            { credentialId },
            { enabled: !!credentialId },
        ),
    );
    return <LoadNotice noun={loads('vatCodes')} query={taxCodes} />;
}
