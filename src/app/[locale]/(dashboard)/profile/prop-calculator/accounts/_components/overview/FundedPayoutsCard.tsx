import { HandCoins } from 'lucide-react';
import { memo } from 'react';

import { DeferredDistributionChart } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DeferredDistributionChart';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import {
    hasFigure,
    isPendingFigure,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { MissingValue } from '~/components/MissingValue';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import {
    type ValueScale,
    valueScaleOf,
} from '~/components/ui/chart/value-scale';
import {
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
    DataTableNarrowLayout,
} from '~/components/ui/data-table';
import { SkeletonText } from '~/components/ui/skeleton';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

import { type FundedPayoutsCardModel } from './overviewModel';
import {
    infoLinesOf,
    OverviewEmptyPanel,
    OverviewPanel,
} from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';

enum FundedPayoutsColumn {
    ModeledFundedValue = 'modeled-funded-value',
    Plan = 'plan',
    RealizedFundedValue = 'realized-funded-value',
    TooYoung = 'too-young',
}

enum FundedPayoutsLine {
    Modeled = 'modeled',
    Realized = 'realized',
}

interface FundedPayoutsLineRow {
    readonly kind: FundedPayoutsLine;
    readonly row: FundedPayoutsPlanRow;
}

type FundedPayoutsPlanRow = FundedPayoutsCardModel['rows'][number];

function fundedPayoutsColumns(
    t: OverviewText['t'],
    toolsT: ToolsText['t'],
    payoutCountCap: number,
): DataTableColumn<FundedPayoutsLineRow>[] {
    return [
        {
            cell: ({ row: { original: line } }) =>
                line.kind === FundedPayoutsLine.Modeled
                    ? t('fundedPayouts.modeledShare', { plan: line.row.plan })
                    : line.row.plan,
            header: t('columns.plan'),
            id: FundedPayoutsColumn.Plan,
            meta: { isRowHeader: true },
        },
        ...Array.from(
            { length: payoutCountCap + 1 },
            (_, count): DataTableColumn<FundedPayoutsLineRow> => ({
                cell: ({ row: { original: line } }) =>
                    line.kind === FundedPayoutsLine.Modeled ? (
                        line.row.modeledCounts === null ? (
                            <SkeletonText className="w-10" />
                        ) : (
                            line.row.modeledCounts[count]
                        )
                    ) : (
                        line.row.counts[count]
                    ),
                header:
                    count === payoutCountCap
                        ? `${String(count)}+`
                        : String(count),
                id: payoutCountColumnId(count),
                meta: { align: DataTableAlign.End },
            }),
        ),
        {
            cell: ({ row: { original: line } }) =>
                realizedOnly(line, (row) => row.openAccounts),
            header: t('fundedPayouts.tooYoung'),
            id: FundedPayoutsColumn.TooYoung,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: ({ row: { original: line } }) =>
                realizedOnly(line, (row) => (
                    <FigureText
                        reason={toolsT('missingReason.fundedDecided')}
                        text={row.realizedFundedValue}
                    />
                )),
            header: t('fundedPayouts.realizedValue'),
            id: FundedPayoutsColumn.RealizedFundedValue,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: ({ row: { original: line } }) =>
                realizedOnly(line, (row) => (
                    <div>
                        <FigureText
                            reason={
                                row.modeledUnavailableReason === null
                                    ? toolsT('missingReason.engine')
                                    : sentenceOf(row.modeledUnavailableReason)
                            }
                            text={row.modeledFundedValue}
                        />
                        {row.fundedValueFlag !== null && (
                            <WarningNote className="flex justify-end text-xs">
                                {row.fundedValueFlag}
                            </WarningNote>
                        )}
                    </div>
                )),
            header: t('fundedPayouts.modeledValue'),
            id: FundedPayoutsColumn.ModeledFundedValue,
            meta: { align: DataTableAlign.End },
        },
    ];
}

function linesOf(
    rows: readonly FundedPayoutsPlanRow[],
): FundedPayoutsLineRow[] {
    return rows.flatMap((row) => [
        { kind: FundedPayoutsLine.Realized, row },
        ...(row.modeledCounts === null &&
        !isPendingFigure(row.modeledFundedValue)
            ? []
            : [{ kind: FundedPayoutsLine.Modeled, row }]),
    ]);
}

function payoutCountColumnId(count: number): string {
    return `count-${String(count)}`;
}

function realizedOnly(
    line: FundedPayoutsLineRow,
    render: (row: FundedPayoutsPlanRow) => React.ReactNode,
): React.ReactNode {
    return line.kind === FundedPayoutsLine.Realized ? render(line.row) : null;
}

export const FundedPayoutsCard = memo(function FundedPayoutsCard({
    model,
}: {
    readonly model: FundedPayoutsCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    if (!isPending && model.rows.length === 0) {
        return (
            <OverviewEmptyPanel
                icon={HandCoins}
                section={OverviewSectionId.FundedPayouts}
                title={t('fundedPayouts.emptyTitle')}
            />
        );
    }
    const scale = valueScaleOf(
        model.rows.flatMap((row) => [
            ...row.realizedProbabilities,
            ...(row.modeledProbabilities ?? []),
        ]),
        { hasZero: true },
    );
    return (
        <OverviewPanel
            info={infoLinesOf(model.disclosures)}
            section={OverviewSectionId.FundedPayouts}
        >
            <OverviewTable
                columns={fundedPayoutsColumns(
                    t,
                    toolsT,
                    model.payoutCountCap,
                ).filter(
                    (column) =>
                        isPending ||
                        column.id !== FundedPayoutsColumn.RealizedFundedValue ||
                        model.rows.some((row) =>
                            hasFigure(row.realizedFundedValue),
                        ),
                )}
                data={linesOf(model.rows)}
                kind={DataTableKind.Sequence}
                narrowLayout={DataTableNarrowLayout.Scroll}
                rowId={(line) => `${line.row.key}-${line.kind}`}
            />
            <div className="flex flex-col gap-4">
                {isPending && <PendingDistributionPair />}
                {model.rows.map((row) => (
                    <DistributionPair key={row.key} row={row} scale={scale} />
                ))}
            </div>
        </OverviewPanel>
    );
});

function DistributionPair({
    row,
    scale,
}: {
    readonly row: FundedPayoutsCardModel['rows'][number];
    readonly scale: ValueScale;
}) {
    const { t } = useText('propOverview');
    const hasRealized = row.realizedProbabilities.length > 0;
    const isModeledPending = isPendingFigure(row.modeledFundedValue);
    const hasModeled = row.modeledProbabilities !== null || isModeledPending;
    return (
        <div className="flex flex-col gap-2">
            <PanelSubheading>
                {t('fundedPayouts.distributionTitle', { plan: row.plan })}
            </PanelSubheading>
            <div
                className={cn(
                    'grid gap-4',
                    hasRealized && hasModeled && 'md:grid-cols-2',
                )}
            >
                {hasRealized && (
                    <DeferredDistributionChart
                        caption={t('fundedPayouts.chartRealized')}
                        distribution={row.realizedProbabilities}
                        halfThreshold={false}
                        hasOpenEnd
                        scale={scale}
                    />
                )}
                {row.modeledProbabilities === null ? (
                    isModeledPending && (
                        <ChartSkeleton size={ChartSize.Compact} />
                    )
                ) : (
                    <DeferredDistributionChart
                        caption={t('fundedPayouts.chartModeled')}
                        distribution={row.modeledProbabilities}
                        halfThreshold={false}
                        hasOpenEnd
                        scale={scale}
                    />
                )}
            </div>
            {!hasRealized && (
                <p className="text-xs text-muted-foreground">
                    {t('fundedPayouts.noRealized')}
                </p>
            )}
            {!hasModeled && <NoModeledDistribution row={row} />}
        </div>
    );
}

function NoModeledDistribution({
    row,
}: {
    readonly row: FundedPayoutsPlanRow;
}) {
    const { t } = useText('propOverview');
    return row.modeledUnavailableReason === null ? (
        <p className="text-xs text-muted-foreground">
            {t('fundedPayouts.noModeled')}
        </p>
    ) : (
        <p className="text-xs text-muted-foreground">
            {t('fundedPayouts.modeledUnavailable')}{' '}
            <MissingValue reason={sentenceOf(row.modeledUnavailableReason)} />
        </p>
    );
}

function PendingDistributionPair() {
    const { t } = useText('propOverview');
    return (
        <div className="flex flex-col gap-2">
            <PanelSubheading>
                <PendingSentence
                    className="w-40"
                    write={(plan) =>
                        t('fundedPayouts.distributionTitle', { plan })
                    }
                />
            </PanelSubheading>
            <ChartSkeleton size={ChartSize.Compact} />
        </div>
    );
}
