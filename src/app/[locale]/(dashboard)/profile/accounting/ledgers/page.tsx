import { type Metadata } from 'next';

import { accountingMetadata } from '~/app/[locale]/(dashboard)/profile/accounting/_components/accountingMetadata';
import { AccountingPageFrame } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingPageFrame';
import { AccountingSection } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingSection';
import { LedgersBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/LedgersBrowser';
import { requireRootUser } from '~/lib/auth/guards';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export function generateMetadata(): Promise<Metadata> {
    return accountingMetadata(AccountingSection.Ledgers);
}

export default function LedgersPage() {
    return (
        <AccountingPageFrame
            className="app-accounting__ledgers"
            pending={<LedgersBrowser />}
            section={AccountingSection.Ledgers}
        >
            <LedgersContent />
        </AccountingPageFrame>
    );
}

async function LedgersContent() {
    await requireRootUser();
    await prefetch(trpc.accounting.credentials.list.queryOptions());
    return (
        <HydrateClient>
            <LedgersBrowser />
        </HydrateClient>
    );
}
