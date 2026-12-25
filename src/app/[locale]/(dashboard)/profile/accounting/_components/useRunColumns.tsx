'use client';

import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { MissingValue } from '~/components/MissingValue';
import {
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
} from '~/components/ui/data-table';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import {
    INTERRUPTED_STATUS,
    type RunListStatus,
    type RunSortKey,
} from '~/lib/accounting/runs/types';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs } from '~/trpc/react';

import { RunStatusBadge } from './RunStatusBadge';

export type RunRow =
    RouterOutputs['accounting']['runs']['list']['items'][number];

export function useRunColumns(): Readonly<
    Record<
        Exclude<RunSortKey, 'accountingCredentialId'>,
        DataTableColumn<RunRow>
    >
> {
    const { format, t } = useText('accounting.runs.browser');
    const statusText = useTranslations('accounting.labels.runStatus');
    const formatDateTime = useDisplayDateTime();
    return useMemo(
        () => ({
            bookingsCount: {
                accessorKey: 'bookingsCount',
                header: t('bookings'),
                meta: { kind: DataTableColumnKind.Number },
            },
            createdAt: {
                accessorKey: 'createdAt',
                cell: ({ row }) => (
                    <Link
                        className="text-foreground hover:underline"
                        href={routes.accounting.run(row.original.id)}
                        prefetch
                    >
                        {formatDateTime(row.original.createdAt)}
                    </Link>
                ),
                header: t('created'),
                meta: { isRowHeader: true, kind: DataTableColumnKind.Date },
            },
            inEur: {
                accessorFn: ({ totals }) => totals.inEur,
                cell: ({ row }) => format.euros(row.original.totals.inEur),
                header: t('in'),
                id: 'inEur',
                meta: { kind: DataTableColumnKind.Number },
            },
            outEur: {
                accessorFn: ({ totals }) => totals.outEur,
                cell: ({ row }) => format.euros(row.original.totals.outEur),
                header: t('out'),
                id: 'outEur',
                meta: { kind: DataTableColumnKind.Number },
            },
            resultEur: {
                accessorFn: ({ totals }) => totals.resultEur,
                cell: ({ row }) =>
                    format.signedAmount(row.original.totals.resultEur, 'EUR'),
                header: t('result'),
                id: 'resultEur',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Number,
                },
            },
            startDate: {
                accessorKey: 'startDate',
                cell: ({ row }) => format.date(row.original.startDate),
                header: t('startDate'),
                meta: { kind: DataTableColumnKind.Date },
            },
            status: {
                accessorFn: (run) => statusText(listStatusOf(run)),
                cell: ({ row }) => (
                    <RunStatusBadge
                        isInterrupted={row.original.isInterrupted}
                        status={row.original.status}
                    />
                ),
                header: t('status'),
                id: 'status',
                meta: { cardPriority: DataTableCardPriority.Main },
            },
            unknownsCount: {
                accessorKey: 'unknownsCount',
                cell: ({ row }) =>
                    row.original.unknownsCount ?? (
                        <MissingValue reason={t('unreadable')} />
                    ),
                header: t('unknowns'),
                meta: { kind: DataTableColumnKind.Number },
            },
        }),
        [format, formatDateTime, statusText, t],
    );
}

function listStatusOf({ isInterrupted, status }: RunRow): RunListStatus {
    return isInterrupted ? INTERRUPTED_STATUS : status;
}
