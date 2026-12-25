import { type Metadata } from 'next';
import { cache, Suspense } from 'react';

import { accountingRunMetadata } from '~/app/[locale]/(dashboard)/profile/accounting/_components/accountingMetadata';
import { RunDetail } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RunDetail';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireRootUser } from '~/lib/auth/guards';
import { loadOrNotFound, routeIdOrNotFound } from '~/trpc/loadOrNotFound';
import { caller, HydrateClient, prefetch, trpc } from '~/trpc/server';

const loadRun = cache((id: string) =>
    loadOrNotFound(() =>
        caller.accounting.runs.get({ id: routeIdOrNotFound(id) }),
    ),
);

export default function AccountingRunDetailPage({
    params,
}: PageProps<'/[locale]/profile/accounting/runs/[id]'>) {
    return (
        <PageTransition>
            <div className="app-accounting__run-detail">
                <Suspense
                    fallback={
                        <PendingPage>
                            <RunDetail initial={undefined} />
                        </PendingPage>
                    }
                >
                    <AccountingRunDetailContent params={params} />
                </Suspense>
            </div>
        </PageTransition>
    );
}

export async function generateMetadata({
    params,
}: PageProps<'/[locale]/profile/accounting/runs/[id]'>): Promise<Metadata> {
    await requireRootUser();
    const { id } = await params;
    const { createdAt } = await loadRun(id);
    return accountingRunMetadata(createdAt);
}

async function AccountingRunDetailContent({
    params,
}: Pick<PageProps<'/[locale]/profile/accounting/runs/[id]'>, 'params'>) {
    await requireRootUser();
    const { id } = await params;
    const [run] = await Promise.all([
        loadRun(id),
        prefetch(trpc.accounting.runs.get.queryOptions({ id })),
        prefetch(trpc.accounting.credentials.list.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <RunDetail initial={run} />
        </HydrateClient>
    );
}
