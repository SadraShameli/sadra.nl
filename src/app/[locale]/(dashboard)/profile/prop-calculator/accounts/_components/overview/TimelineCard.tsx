import { History } from 'lucide-react';
import { memo } from 'react';

import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { MissingValue } from '~/components/MissingValue';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign } from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import { type TimelineCardModel } from './overviewModel';
import {
    infoLinesOf,
    OverviewEmptyPanel,
    OverviewPanel,
} from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum TimelineCardColumn {
    Account = 'account',
    Cash = 'cash',
    Date = 'date',
    Entry = 'entry',
}

export const TimelineCard = memo(function TimelineCard({
    model,
    notices,
}: {
    readonly model: TimelineCardModel;
    readonly notices: readonly string[];
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    if (!isPending && model.entries.length === 0) {
        return (
            <OverviewEmptyPanel
                icon={History}
                section={OverviewSectionId.Timeline}
                title={t('timeline.emptyTitle')}
            />
        );
    }
    return (
        <OverviewPanel
            info={infoLinesOf([
                t('timeline.info'),
                t('timeline.edits'),
                ...notices,
            ])}
            section={OverviewSectionId.Timeline}
        >
            <OverviewTable
                columns={[
                    {
                        accessorFn: (row) => row.on,
                        cell: ({ row }) => (
                            <span className="tabular-nums">
                                {format.date(row.original.on)}
                            </span>
                        ),
                        header: t('timeline.date'),
                        id: TimelineCardColumn.Date,
                        meta: { isRowHeader: true },
                    },
                    {
                        accessorFn: (row) => row.account,
                        cell: ({ row }) => (
                            <FigureText text={row.original.account} />
                        ),
                        header: t('columns.account'),
                        id: TimelineCardColumn.Account,
                        meta: { isLongText: false },
                    },
                    {
                        accessorFn: (row) => row.description,
                        cell: ({ row }) => (
                            <FigureText text={row.original.description} />
                        ),
                        header: t('timeline.entry'),
                        id: TimelineCardColumn.Entry,
                        meta: { isLongText: false },
                    },
                    {
                        accessorFn: (row) => row.amountCents,
                        cell: ({ row }) =>
                            row.original.amount === null ? (
                                <MissingValue />
                            ) : (
                                <FigureText text={row.original.amount} />
                            ),
                        header: t('timeline.cash'),
                        id: TimelineCardColumn.Cash,
                        meta: { align: DataTableAlign.End },
                    },
                ]}
                data={[...model.entries]}
                emptyMessage={t('timeline.noMatch')}
                filterPlaceholder={t('timeline.search')}
                initialSorting={[{ desc: true, id: TimelineCardColumn.Date }]}
                rowId={(row) => row.key}
            />
        </OverviewPanel>
    );
});
