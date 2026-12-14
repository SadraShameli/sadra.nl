import { type Metadata } from 'next';

import { AccountingPageFrame } from '~/app/(app)/accounting/_components/AccountingPageFrame';
import { AccountingSection } from '~/app/(app)/accounting/_components/AccountingSection';
import { INITIAL_RUN_LIST } from '~/app/(app)/accounting/_components/runListInput';
import { RunsBrowser } from '~/app/(app)/accounting/_components/RunsBrowser';
import { requireRootUser } from '~/lib/auth/guards';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export const metadata: Metadata = {
    robots: { follow: false, index: false },
    title: 'Runs · Accounting Importer',
};

export default function RunsPage() {
    return (
        <AccountingPageFrame
            className="app-accounting__runs"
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
