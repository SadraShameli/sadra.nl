'use client';

import { HandCoins } from 'lucide-react';
import { memo, useState } from 'react';

import { DeferredDistributionChart } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DeferredDistributionChart';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import {
    hasFigure,
    isPendingFigure,
    UNAVAILABLE_FIGURE,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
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
} from '~/components/ui/data-table';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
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
    NoPayout = 'no-payout',
    Plan = 'plan',
    RealizedCounts = 'realized-counts',
    RealizedFundedValue = 'realized-funded-value',
    TooYoung = 'too-young',
}

type FundedPayoutsPlanRow = FundedPayoutsCardModel['rows'][number];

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
    const hasOwnFigure = model.rows.some((row) =>
        hasFigure(row.realizedFundedValue),
    );
    return (
        <OverviewPanel
            hasCalculatedFigures
            info={infoLinesOf([
                ...model.disclosures,
                ...(hasOwnFigure ? [] : [t('fundedPayouts.noRealized')]),
            ])}
            section={OverviewSectionId.FundedPayouts}
        >
            <DistributionChart rows={model.rows} />
            <OverviewTable
                columns={fundedPayoutsColumns(t, toolsT).filter(
                    ({ id }) =>
                        hasOwnFigure ||
                        (id !== FundedPayoutsColumn.RealizedFundedValue &&
                            id !== FundedPayoutsColumn.RealizedCounts),
                )}
                data={[...model.rows]}
                initialSorting={[{ desc: false, id: FundedPayoutsColumn.Plan }]}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.key}
            />
        </OverviewPanel>
    );
});

function DistributionChart({
    rows,
}: {
    readonly rows: readonly FundedPayoutsPlanRow[];
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const [chosen, setChosen] = useState<null | string>(null);
    const charted = rows.filter(
        (row) =>
            row.modeledProbabilities !== null ||
            row.realizedProbabilities.length > 0 ||
            isPendingFigure(row.modeledFundedValue),
    );
    const row = charted.find(({ key }) => key === chosen) ?? charted[0];
    if (row === undefined && !isPending) return null;
    const scale: ValueScale = valueScaleOf(
        charted.flatMap((entry) => [
            ...entry.realizedProbabilities,
            ...(entry.modeledProbabilities ?? []),
        ]),
        { hasZero: true },
    );
    const hasRealized =
        row !== undefined && row.realizedProbabilities.length > 0;
    return (
        <div className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <PanelSubheading>
                    {t('fundedPayouts.distributionTitle')}
                </PanelSubheading>
                <ToolbarSelect
                    className="max-w-full"
                    disabled={row === undefined}
                    label={t('columns.plan')}
                    onValueChange={setChosen}
                    options={charted.map(({ key, plan }) => ({
                        label: plan,
                        value: key,
                    }))}
                    value={row?.key ?? ''}
                />
            </div>
            <div className={cn('grid gap-4', hasRealized && 'md:grid-cols-2')}>
                {row?.modeledProbabilities == null ? (
                    (row === undefined ||
                        isPendingFigure(row.modeledFundedValue)) && (
                        <ChartSkeleton size={ChartSize.Compact} />
                    )
                ) : (
                    <DeferredDistributionChart
                        caption={t('fundedPayouts.chartModeled')}
                        distribution={row.modeledProbabilities}
                        hasOpenEnd
                        scale={scale}
                    />
                )}
                {hasRealized && (
                    <DeferredDistributionChart
                        caption={t('fundedPayouts.chartRealized')}
                        distribution={row.realizedProbabilities}
                        hasOpenEnd
                        scale={scale}
                    />
                )}
            </div>
        </div>
    );
}

function fundedPayoutsColumns(
    t: OverviewText['t'],
    toolsT: ToolsText['t'],
): DataTableColumn<FundedPayoutsPlanRow>[] {
    return [
        {
            accessorFn: (row) => row.plan,
            header: t('columns.plan'),
            id: FundedPayoutsColumn.Plan,
            meta: { isRowHeader: true },
        },
        {
            accessorFn: (row) => row.modeledFundedValue,
            cell: ({ row: { original: row } }) => (
                <>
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
                </>
            ),
            enableSorting: false,
            header: t('fundedPayouts.modeledValue'),
            id: FundedPayoutsColumn.ModeledFundedValue,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) => row.modeledProbabilities?.[0],
            cell: ({ row: { original: row } }) => (
                <FigureText
                    reason={toolsT('missingReason.engine')}
                    text={
                        row.modeledCounts?.[0] ??
                        (isPendingFigure(row.modeledFundedValue)
                            ? row.modeledFundedValue
                            : UNAVAILABLE_FIGURE)
                    }
                />
            ),
            header: t('fundedPayouts.withoutPayout'),
            id: FundedPayoutsColumn.NoPayout,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) => row.realizedFundedValue,
            cell: ({ row: { original: row } }) => (
                <FigureText
                    reason={toolsT('missingReason.fundedDecided')}
                    text={row.realizedFundedValue}
                />
            ),
            enableSorting: false,
            header: t('fundedPayouts.realizedValue'),
            id: FundedPayoutsColumn.RealizedFundedValue,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: ({ row: { original: row } }) => ownCountsText(t, row.counts),
            enableSorting: false,
            header: t('fundedPayouts.realizedCounts'),
            id: FundedPayoutsColumn.RealizedCounts,
        },
        {
            accessorFn: (row) => Number(row.openAccounts),
            cell: ({ row: { original: row } }) => row.openAccounts,
            header: t('fundedPayouts.tooYoung'),
            id: FundedPayoutsColumn.TooYoung,
            meta: { align: DataTableAlign.End },
        },
    ];
}

function ownCountsText(
    t: OverviewText['t'],
    counts: readonly string[],
): string {
    return counts
        .flatMap((accounts, payouts) =>
            accounts === '0'
                ? []
                : t('fundedPayouts.ownCount', {
                      accounts: Number(accounts),
                      isLast: payouts === counts.length - 1 ? 'yes' : 'no',
                      payouts,
                  }),
        )
        .join(', ');
}
