import { type Metadata } from 'next';

import { accountingMetadata } from '~/app/[locale]/(dashboard)/profile/accounting/_components/accountingMetadata';
import { AccountingPageFrame } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingPageFrame';
import { AccountingSection } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingSection';
import { RulesManager } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RulesManager';
import { requireRootUser } from '~/lib/auth/guards';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export function generateMetadata(): Promise<Metadata> {
    return accountingMetadata(AccountingSection.Rules);
}

export default function RulesPage() {
    return (
        <AccountingPageFrame
            className="app-accounting__rules"
            pending={<RulesManager />}
            section={AccountingSection.Rules}
        >
            <RulesContent />
        </AccountingPageFrame>
    );
}

async function RulesContent() {
    await requireRootUser();
    await prefetch(trpc.accounting.credentials.list.queryOptions());
    return (
        <HydrateClient>
            <RulesManager />
        </HydrateClient>
    );
}
