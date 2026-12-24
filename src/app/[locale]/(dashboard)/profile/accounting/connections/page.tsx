import { type Metadata } from 'next';

import { accountingMetadata } from '~/app/[locale]/(dashboard)/profile/accounting/_components/accountingMetadata';
import { AccountingPageFrame } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingPageFrame';
import { AccountingSection } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingSection';
import { ConnectionsManager } from '~/app/[locale]/(dashboard)/profile/accounting/_components/ConnectionsManager';
import { NewCredentialDialog } from '~/app/[locale]/(dashboard)/profile/accounting/_components/NewCredentialDialog';
import { requireRootUser } from '~/lib/auth/guards';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export default function ConnectionsPage() {
    return (
        <AccountingPageFrame
            actions={<NewCredentialDialog />}
            className="app-accounting__connections"
            pending={<ConnectionsManager />}
            section={AccountingSection.Connections}
        >
            <ConnectionsContent />
        </AccountingPageFrame>
    );
}

export function generateMetadata(): Promise<Metadata> {
    return accountingMetadata(AccountingSection.Connections);
}

async function ConnectionsContent() {
    await requireRootUser();
    await prefetch(trpc.accounting.credentials.list.queryOptions());
    return (
        <HydrateClient>
            <ConnectionsManager />
        </HydrateClient>
    );
}
