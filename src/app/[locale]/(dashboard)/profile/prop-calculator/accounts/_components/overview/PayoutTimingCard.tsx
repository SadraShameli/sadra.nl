import { Clock } from 'lucide-react';
import { memo } from 'react';

import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { isMissingFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { MissingValue } from '~/components/MissingValue';
import { useIsPagePending } from '~/components/PendingPage';
import {
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import { OverviewEmptyPanel, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';
import {
    type PayoutTimingCardModel,
    type PayoutTimingFigure,
} from './payoutTimingModel';
import { SampleBadge } from './SampleBadge';

enum PayoutTimingColumn {
    BetweenPayouts = 'between-payouts',
    Plan = 'plan',
    ToFirstPayout = 'to-first-payout',
}

type PayoutTimingRow = PayoutTimingCardModel['rows'][number];

function payoutTimingColumns(
    t: OverviewText['t'],
): DataTableColumn<PayoutTimingRow>[] {
    return [
        {
            accessorFn: (row) => row.plan,
            cell: ({ row: { original: row } }) => (
                <div className="flex flex-col gap-1">
                    <span className="text-sm text-foreground">{row.plan}</span>
                    {row.unpaidNote !== null && (
                        <span className="text-xs text-muted-foreground">
                            {row.unpaidNote}
                        </span>
                    )}
                </div>
            ),
            header: t('columns.plan'),
            id: PayoutTimingColumn.Plan,
            meta: { isRowHeader: true },
        },
        {
            accessorFn: (row) => row.toFirstPayout.value,
            cell: ({ row: { original: row } }) => (
                <span className="tabular-nums">
                    <Figure figure={row.toFirstPayout} />
                </span>
            ),
            header: t('payoutTiming.toFirst'),
            id: PayoutTimingColumn.ToFirstPayout,
        },
        {
            accessorFn: (row) => row.betweenPayouts.value,
            cell: ({ row: { original: row } }) => (
                <span className="tabular-nums">
                    <Figure figure={row.betweenPayouts} />
                </span>
            ),
            header: t('payoutTiming.between'),
            id: PayoutTimingColumn.BetweenPayouts,
        },
    ];
}

export const PayoutTimingCard = memo(function PayoutTimingCard({
    model,
}: {
    readonly model: PayoutTimingCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    if (!isPending && !model.rows.some(hasObservedTiming)) {
        return (
            <OverviewEmptyPanel
                description={t('payoutTiming.emptyDescription')}
                icon={Clock}
                section={OverviewSectionId.PayoutTiming}
                title={t('payoutTiming.emptyTitle')}
            />
        );
    }
    return (
        <OverviewPanel
            info={model.explanation}
            section={OverviewSectionId.PayoutTiming}
        >
            <OverviewTable
                columns={payoutTimingColumns(t)}
                data={[...model.rows]}
                initialSorting={[{ desc: false, id: PayoutTimingColumn.Plan }]}
                kind={DataTableKind.Comparison}
                regionLabel={t('payoutTiming.tableLabel')}
                rowId={(row) => row.key}
            />
        </OverviewPanel>
    );
});

function Figure({ figure }: { readonly figure: PayoutTimingFigure }) {
    const { t } = useText('propOverview');
    if (figure.n === 0)
        return <MissingValue reason={t('payoutTiming.noSample')} />;
    return (
        <span className="inline-flex flex-wrap items-center gap-1.5">
            <FigureText text={figure.mean} />
            <span className="text-xs text-muted-foreground">
                {t('payoutTiming.sample', {
                    error: isMissingFigure(figure.standardError)
                        ? 'none'
                        : figure.standardError,
                    n: String(figure.n),
                })}
            </span>
            <SampleBadge level={figure.sampleLevel} />
        </span>
    );
}

function hasObservedTiming(row: PayoutTimingRow): boolean {
    return (
        row.toFirstPayout.n > 0 ||
        row.betweenPayouts.n > 0 ||
        row.unpaidNote !== null
    );
}
