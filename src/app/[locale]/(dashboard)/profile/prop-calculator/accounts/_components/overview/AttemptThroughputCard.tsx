import { ShoppingCart } from 'lucide-react';
import { memo } from 'react';

import {
    figureColumns,
    FigureText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import {
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
    DataTableNarrowLayout,
} from '~/components/ui/data-table';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';

import { type AttemptThroughputCardModel } from './overviewModel';
import { OverviewEmptyPanel, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum AttemptsByFirmColumn {
    Firm = 'firm',
    MeanPerMonth = 'mean-per-month',
}

enum AttemptsByMonthColumn {
    Attempts = 'attempts',
    Month = 'month',
}

enum FirmMonthColumn {
    Month = 'month',
}

type AttemptMonth = AttemptThroughputCardModel['months'][number];

const PENDING_MONTHS = 2;

const PENDING_FIRM_COLUMN: DataTableColumn<AttemptMonth> = {
    header: () => <SkeletonText className="w-16" />,
    id: 'pending-firm',
    meta: { align: DataTableAlign.End },
};

export const AttemptThroughputCard = memo(function AttemptThroughputCard({
    model,
}: {
    readonly model: AttemptThroughputCardModel;
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    if (!isPending && model.months.length === 0) {
        return (
            <OverviewEmptyPanel
                icon={ShoppingCart}
                section={OverviewSectionId.AttemptThroughput}
                title={t('attempts.throughput.emptyTitle')}
            />
        );
    }
    return (
        <OverviewPanel
            contentClassName="gap-6"
            info={model.countingNote}
            section={OverviewSectionId.AttemptThroughput}
        >
            <div className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('attempts.throughput.perMonth')}
                </PanelSubheading>
                <p className="text-sm text-muted-foreground">
                    {isPending ? (
                        <PendingSentence
                            write={(mean) =>
                                t('attempts.throughput.mean', {
                                    mean,
                                    perFirm: mean,
                                })
                            }
                        />
                    ) : (
                        t('attempts.throughput.mean', {
                            mean: model.meanPerMonth,
                            perFirm: model.meanPerActiveFirmPerMonth ?? 'none',
                        })
                    )}
                </p>
                <OverviewTable
                    columns={[
                        {
                            cell: ({ row }) => (
                                <span className="tabular-nums">
                                    {format.month(row.original.month)}
                                </span>
                            ),
                            header: t('columns.month'),
                            id: AttemptsByMonthColumn.Month,
                            meta: { isRowHeader: true },
                        },
                        {
                            cell: ({ row }) => (
                                <FigureText text={row.original.attempts} />
                            ),
                            header: t('columns.attempts'),
                            id: AttemptsByMonthColumn.Attempts,
                            meta: { align: DataTableAlign.End },
                        },
                    ]}
                    data={[...model.months]}
                    kind={DataTableKind.Sequence}
                    rowId={(row) => row.key}
                    skeletonRows={PENDING_MONTHS}
                />
            </div>
            {(isPending || model.perFirm.length > 0) && (
                <div className="flex flex-col gap-2">
                    <PanelSubheading>
                        {t('attempts.throughput.byFirm')}
                    </PanelSubheading>
                    <OverviewTable
                        columns={[
                            {
                                cell: ({ row: { original: month } }) => (
                                    <span className="tabular-nums">
                                        {format.month(month.month)}
                                    </span>
                                ),
                                header: t('columns.month'),
                                id: FirmMonthColumn.Month,
                                meta: { isRowHeader: true },
                            },
                            ...(isPending ? [PENDING_FIRM_COLUMN] : []),
                            ...model.perFirm.map(
                                (firm): DataTableColumn<AttemptMonth> => ({
                                    cell: ({ row: { original: month } }) =>
                                        firm.months.find(
                                            (entry) =>
                                                entry.month === month.month,
                                        )?.attempts ?? '0',
                                    header: firm.firm,
                                    id: firm.key,
                                    meta: { align: DataTableAlign.End },
                                }),
                            ),
                        ]}
                        data={[...model.months]}
                        kind={DataTableKind.Sequence}
                        narrowLayout={DataTableNarrowLayout.Scroll}
                        rowId={(month) => month.key}
                        skeletonRows={PENDING_MONTHS}
                    />
                </div>
            )}
            {(isPending || model.perFirm.length > 0) && (
                <div className="flex flex-col gap-2">
                    <PanelSubheading>
                        {t('attempts.throughput.meanByFirm')}
                    </PanelSubheading>
                    <OverviewTable
                        columns={figureColumns(
                            [
                                {
                                    header: t('columns.firm'),
                                    id: AttemptsByFirmColumn.Firm,
                                    isRowHeader: true,
                                    sortValueOf: (row) => row.firm,
                                    textOf: (row) => row.firm,
                                },
                                {
                                    align: DataTableAlign.End,
                                    header: t(
                                        'attempts.throughput.meanPerMonth',
                                    ),
                                    id: AttemptsByFirmColumn.MeanPerMonth,
                                    sortValueOf: (row) =>
                                        row.sortValues.meanPerMonth,
                                    textOf: (row) => row.meanPerMonth,
                                },
                            ],
                            model.perFirm,
                            { isLoading: isPending },
                        )}
                        data={[...model.perFirm]}
                        kind={DataTableKind.Comparison}
                        rowId={(row) => row.key}
                    />
                </div>
            )}
        </OverviewPanel>
    );
});
