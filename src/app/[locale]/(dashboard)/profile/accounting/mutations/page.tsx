import { type Metadata } from 'next';

import { accountingMetadata } from '~/app/[locale]/(dashboard)/profile/accounting/_components/accountingMetadata';
import { AccountingPageFrame } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingPageFrame';
import { AccountingSection } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingSection';
import { MutationsBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/MutationsBrowser';
import { requireRootUser } from '~/lib/auth/guards';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export function generateMetadata(): Promise<Metadata> {
    return accountingMetadata(AccountingSection.Mutations);
}

export default function MutationsPage() {
    return (
        <AccountingPageFrame
            className="app-accounting__mutations"
            pending={<MutationsBrowser />}
            section={AccountingSection.Mutations}
        >
            <MutationsContent />
        </AccountingPageFrame>
    );
}

async function MutationsContent() {
    await requireRootUser();
    await prefetch(trpc.accounting.credentials.list.queryOptions());
    return (
        <HydrateClient>
            <MutationsBrowser />
        </HydrateClient>
    );
}
