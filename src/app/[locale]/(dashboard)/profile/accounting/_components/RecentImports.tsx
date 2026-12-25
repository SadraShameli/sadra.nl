'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { DataTable, DataTableKind } from '~/components/ui/data-table';
import { Link } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { RECENT_RUN_LIST } from './runListInput';
import { useRunColumns } from './useRunColumns';

export function RecentImports() {
    const t = useTranslations('accounting.runs.recent');
    const api = useTRPC();
    const runsQ = useQuery(
        api.accounting.runs.list.queryOptions(RECENT_RUN_LIST),
    );
    const columns = useRunColumns();
    if (runsQ.isError || runsQ.data?.items.length === 0) return null;
    return (
        <ToolPanel
            actions={
                <Button asChild size="sm" variant="outline">
                    <Link href={routes.accounting.runs}>{t('all')}</Link>
                </Button>
            }
            title={t('title')}
        >
            <DataTable
                columns={[
                    columns.createdAt,
                    columns.status,
                    columns.resultEur,
                    columns.bookingsCount,
                    columns.unknownsCount,
                ]}
                data={runsQ.data?.items ?? []}
                isLoading={runsQ.isPending}
                kind={DataTableKind.Sequence}
                rowId={(run) => run.id}
                skeletonRows={RECENT_RUN_LIST.limit}
            />
        </ToolPanel>
    );
}
