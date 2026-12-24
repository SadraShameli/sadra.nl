import { type Metadata } from 'next';

import { accountingMetadata } from '~/app/[locale]/(dashboard)/profile/accounting/_components/accountingMetadata';
import { AccountingPageFrame } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingPageFrame';
import { AccountingSection } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingSection';
import { requireRootUser } from '~/lib/auth/guards';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { AccountingDashboard } from './_components/AccountingDashboard';

export default function AccountingPage() {
    return (
        <AccountingPageFrame
            className="app-accounting__dashboard"
            pending={<AccountingDashboard />}
            section={AccountingSection.Dashboard}
        >
            <AccountingDashboardContent />
        </AccountingPageFrame>
    );
}

export function generateMetadata(): Promise<Metadata> {
    return accountingMetadata(AccountingSection.Dashboard);
}

async function AccountingDashboardContent() {
    await requireRootUser();
    await prefetch(trpc.accounting.credentials.list.queryOptions());
    return (
        <HydrateClient>
            <AccountingDashboard />
        </HydrateClient>
    );
}
