import { type Metadata } from 'next';

import { accountingMetadata } from '~/app/[locale]/(dashboard)/profile/accounting/_components/accountingMetadata';
import { AccountingPageFrame } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingPageFrame';
import { AccountingSection } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingSection';
import { requireRootUser } from '~/lib/auth/guards';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import {
    AccountingVisualizations,
    PendingVisualizations,
} from './_components/AccountingVisualizations';
import { RefreshAccountingButton } from './_components/RefreshAccountingButton';

const SECTION = AccountingSection.Visualizations;

export default function AccountingVisualizationsPage() {
    return (
        <AccountingPageFrame
            actions={<RefreshAccountingButton />}
            className="app-accounting__visualizations"
            pending={<PendingVisualizations />}
            section={SECTION}
        >
            <VisualizationsContent />
        </AccountingPageFrame>
    );
}

export function generateMetadata(): Promise<Metadata> {
    return accountingMetadata(SECTION);
}

async function VisualizationsContent() {
    await requireRootUser();
    await prefetch(trpc.accounting.credentials.list.queryOptions());
    return (
        <HydrateClient>
            <AccountingVisualizations />
        </HydrateClient>
    );
}
