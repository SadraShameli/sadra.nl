import { History } from 'lucide-react';
import { memo } from 'react';

import { FigureText } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/FigureText';
import {
    DataTable,
    DataTableAlign,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import { type TimelineCardModel } from './overviewModel';
import { OverviewEmptyPanel, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';

enum TimelineCardColumn {
    Account = 'account',
    Cash = 'cash',
    Date = 'date',
    Entry = 'entry',
}

export const TimelineCard = memo(function TimelineCard({
    model,
}: {
    readonly model: TimelineCardModel;
}) {
    const { format, t } = useText('propOverview');
    if (model.entries.length === 0) {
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
            info={t('timeline.info')}
            section={OverviewSectionId.Timeline}
        >
            <DataTable
                columns={[
                    {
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
                        cell: ({ row }) => (
                            <FigureText text={row.original.account} />
                        ),
                        header: t('columns.account'),
                        id: TimelineCardColumn.Account,
                    },
                    {
                        cell: ({ row }) => (
                            <FigureText text={row.original.description} />
                        ),
                        header: t('timeline.entry'),
                        id: TimelineCardColumn.Entry,
                    },
                    {
                        cell: ({ row }) => (
                            <FigureText text={row.original.amount ?? ''} />
                        ),
                        header: t('timeline.cash'),
                        id: TimelineCardColumn.Cash,
                        meta: { align: DataTableAlign.End },
                    },
                ]}
                data={[...model.entries]}
                kind={DataTableKind.Sequence}
                rowId={(row) => row.key}
            />
            {model.hiddenEntries > 0 && (
                <p className="text-xs text-muted-foreground">
                    {t('timeline.hidden', {
                        count: model.hiddenEntries,
                        shown: String(model.entries.length),
                    })}
                </p>
            )}
        </OverviewPanel>
    );
});
