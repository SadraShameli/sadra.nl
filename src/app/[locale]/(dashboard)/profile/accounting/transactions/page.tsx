import { type Metadata } from 'next';

import { accountingMetadata } from '~/app/[locale]/(dashboard)/profile/accounting/_components/accountingMetadata';
import { AccountingPageFrame } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingPageFrame';
import { AccountingSection } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingSection';
import { TransactionsBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/TransactionsBrowser';
import { requireRootUser } from '~/lib/auth/guards';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export function generateMetadata(): Promise<Metadata> {
    return accountingMetadata(AccountingSection.Transactions);
}

export default function TransactionsPage() {
    return (
        <AccountingPageFrame
            className="app-accounting__transactions"
            pending={<TransactionsBrowser />}
            section={AccountingSection.Transactions}
        >
            <TransactionsContent />
        </AccountingPageFrame>
    );
}

async function TransactionsContent() {
    await requireRootUser();
    await prefetch(trpc.accounting.credentials.list.queryOptions());
    return (
        <HydrateClient>
            <TransactionsBrowser />
        </HydrateClient>
    );
}
