import { type Metadata } from 'next';

import { accountingRunMetadata } from '~/app/[locale]/(dashboard)/profile/accounting/_components/accountingMetadata';
import { AccountingPageFrame } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingPageFrame';
import { AccountingSection } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingSection';
import { RunDetail } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RunDetail';
import { requireRootUser } from '~/lib/auth/guards';
import { loadOrNotFound, routeIdOrNotFound } from '~/trpc/loadOrNotFound';
import { caller, HydrateClient, prefetch, trpc } from '~/trpc/server';

export default function AccountingRunDetailPage({
    params,
}: PageProps<'/[locale]/profile/accounting/runs/[id]'>) {
    return (
        <AccountingPageFrame
            className="app-accounting__run-detail"
            pending={<RunDetail initial={undefined} />}
            section={AccountingSection.RunDetail}
        >
            <AccountingRunDetailContent params={params} />
        </AccountingPageFrame>
    );
}

export async function generateMetadata({
    params,
}: PageProps<'/[locale]/profile/accounting/runs/[id]'>): Promise<Metadata> {
    const { id } = await params;
    return accountingRunMetadata(id);
}

async function AccountingRunDetailContent({
    params,
}: Pick<PageProps<'/[locale]/profile/accounting/runs/[id]'>, 'params'>) {
    await requireRootUser();
    const { id } = await params;
    const [run] = await Promise.all([
        loadOrNotFound(() =>
            caller.accounting.runs.get({ id: routeIdOrNotFound(id) }),
        ),
        prefetch(trpc.accounting.credentials.list.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <RunDetail initial={run} />
        </HydrateClient>
    );
}
