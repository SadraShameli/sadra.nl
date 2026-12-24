'use client';

import { useMemo } from 'react';

import { DataTable, type DataTableColumn } from '~/components/ui/data-table';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';

import { type OverviewAlert } from './overviewModel';
import { type OverviewText } from './OverviewText';

const ALERT_SUBJECTS_SEARCH_MIN = 5;

enum AlertSubjectColumn {
    Detail = 'detail',
    Subject = 'subject',
}

export function AlertSubjectLabel({
    alert,
}: {
    readonly alert: OverviewAlert;
}) {
    return alert.href === null ? (
        <span className="font-medium">{alert.subjectLabel}</span>
    ) : (
        <Link
            className="font-medium underline-offset-4 hover:underline"
            href={alert.href}
        >
            {alert.subjectLabel}
        </Link>
    );
}

export function AlertSubjectsTable({
    alerts,
}: {
    readonly alerts: readonly OverviewAlert[];
}) {
    const { t } = useText('propOverview');
    const columns = useMemo(() => alertSubjectColumns(t), [t]);
    return (
        <DataTable<OverviewAlert>
            columns={columns}
            data={[...alerts]}
            filterPlaceholder={t('alerts.search')}
            initialSorting={[{ desc: false, id: AlertSubjectColumn.Subject }]}
            rowId={(row) => row.key}
            showFilter={alerts.length > ALERT_SUBJECTS_SEARCH_MIN}
        />
    );
}

function alertSubjectColumns(
    t: OverviewText['t'],
): DataTableColumn<OverviewAlert>[] {
    return [
        {
            accessorFn: (row) => row.subjectLabel,
            cell: ({ row }) => <AlertSubjectLabel alert={row.original} />,
            header: t('columns.account'),
            id: AlertSubjectColumn.Subject,
            meta: { isRowHeader: true },
        },
        {
            accessorFn: (row) => row.message,
            cell: ({ row }) => (
                <span className="text-xs text-muted-foreground">
                    {row.original.message}
                </span>
            ),
            header: t('alerts.detail'),
            id: AlertSubjectColumn.Detail,
        },
    ];
}
