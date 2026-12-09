import { type Metadata } from 'next';

import { AccountingPageFrame } from '~/app/(app)/accounting/_components/AccountingPageFrame';
import {
    AccountingSection,
    accountingSectionPage,
} from '~/app/(app)/accounting/_components/AccountingSection';
import { requireRootUser } from '~/lib/auth/guards';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { AccountingVisualizations } from './_components/AccountingVisualizations';

const SECTION = AccountingSection.Visualizations;

export const metadata: Metadata = {
    robots: { follow: false, index: false },
    title: `${accountingSectionPage(SECTION).title} · Accounting Importer`,
};

export default function AccountingVisualizationsPage() {
    return (
        <AccountingPageFrame
            className="app-accounting__visualizations"
            compact
            section={SECTION}
        >
            <VisualizationsContent />
        </AccountingPageFrame>
    );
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
