import { ShoppingCart } from 'lucide-react';
import { memo, useState } from 'react';

import { useIsPagePending } from '~/components/PendingPage';
import {
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { DataTableColumnsMenuPlace } from '~/components/ui/data-table-columns-menu';
import { useText } from '~/lib/i18n/useText';

import { type AttemptThroughputCardModel } from './overviewModel';
import { OverviewEmptyPanel, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

const SHOWN_MONTHS = 6;

const TOTAL_KEY = 'total';

enum AttemptsColumn {
    Firm = 'firm',
    MeanPerMonth = 'mean-per-month',
}

interface AttemptsLine {
    readonly attemptsByMonth: ReadonlyMap<string, string>;
    readonly firm: string;
    readonly key: string;
    readonly meanPerMonth: string;
}

export const AttemptThroughputCard = memo(function AttemptThroughputCard({
    model,
}: {
    readonly model: AttemptThroughputCardModel;
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    const [columnsPlace, setColumnsPlace] = useState<HTMLElement | null>(null);
    if (!isPending && model.months.length === 0) {
        return (
            <OverviewEmptyPanel
                icon={ShoppingCart}
                section={OverviewSectionId.AttemptThroughput}
                title={t('attempts.throughput.emptyTitle')}
            />
        );
    }
    const months = model.months.toReversed();
    const lines: AttemptsLine[] = [
        ...model.perFirm
            .toSorted(
                (left, right) =>
                    (right.sortValues.meanPerMonth ?? 0) -
                    (left.sortValues.meanPerMonth ?? 0),
            )
            .map((firm) => ({
                attemptsByMonth: byMonth(firm.months),
                firm: firm.firm,
                key: firm.key,
                meanPerMonth: firm.meanPerMonth,
            })),
        {
            attemptsByMonth: byMonth(model.months),
            firm: t('attempts.throughput.total'),
            key: TOTAL_KEY,
            meanPerMonth: model.meanPerMonth,
        },
    ];
    return (
        <OverviewPanel
            actions={
                months.length > SHOWN_MONTHS && (
                    <DataTableColumnsMenuPlace ref={setColumnsPlace} />
                )
            }
            info={model.countingNote}
            section={OverviewSectionId.AttemptThroughput}
        >
            <OverviewTable
                columns={[
                    {
                        cell: ({ row }) => row.original.firm,
                        header: t('columns.firm'),
                        id: AttemptsColumn.Firm,
                        meta: { isRowHeader: true },
                    },
                    {
                        cell: ({ row }) => row.original.meanPerMonth,
                        header: t('attempts.throughput.meanPerMonth'),
                        id: AttemptsColumn.MeanPerMonth,
                        meta: { align: DataTableAlign.End },
                    },
                    ...months.map(
                        ({ month }): DataTableColumn<AttemptsLine> => ({
                            cell: ({ row }) =>
                                row.original.attemptsByMonth.get(month) ?? '0',
                            header: format.month(month),
                            id: month,
                            meta: { align: DataTableAlign.End },
                        }),
                    ),
                ]}
                columnsMenuPlace={columnsPlace}
                data={lines}
                hasColumnsMenu={months.length > SHOWN_MONTHS}
                initialColumnVisibility={Object.fromEntries(
                    months
                        .slice(SHOWN_MONTHS)
                        .map(({ month }) => [month, false]),
                )}
                kind={DataTableKind.Sequence}
                rowClassName={({ key }) =>
                    key === TOTAL_KEY ? 'font-medium' : undefined
                }
                rowId={(row) => row.key}
            />
        </OverviewPanel>
    );
});

function byMonth(
    months: AttemptThroughputCardModel['months'],
): ReadonlyMap<string, string> {
    return new Map(months.map(({ attempts, month }) => [month, attempts]));
}
