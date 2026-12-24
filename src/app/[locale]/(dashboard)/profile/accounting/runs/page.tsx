import { type Metadata } from 'next';

import { accountingMetadata } from '~/app/[locale]/(dashboard)/profile/accounting/_components/accountingMetadata';
import { AccountingPageFrame } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingPageFrame';
import { AccountingSection } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingSection';
import { INITIAL_RUN_LIST } from '~/app/[locale]/(dashboard)/profile/accounting/_components/runListInput';
import { RunsBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RunsBrowser';
import { requireRootUser } from '~/lib/auth/guards';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export function generateMetadata(): Promise<Metadata> {
    return accountingMetadata(AccountingSection.Runs);
}

export default function RunsPage() {
    return (
        <AccountingPageFrame
            className="app-accounting__runs"
            pending={<RunsBrowser />}
            section={AccountingSection.Runs}
        >
            <RunsContent />
        </AccountingPageFrame>
    );
}

async function RunsContent() {
    await requireRootUser();
    await Promise.all([
        prefetch(trpc.accounting.credentials.list.queryOptions()),
        prefetch(trpc.accounting.runs.list.queryOptions(INITIAL_RUN_LIST)),
    ]);
    return (
        <HydrateClient>
            <RunsBrowser />
        </HydrateClient>
    );
}
