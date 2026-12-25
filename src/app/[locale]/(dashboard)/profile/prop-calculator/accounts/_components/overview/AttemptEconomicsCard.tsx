import { Calculator } from 'lucide-react';
import { memo } from 'react';

import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import {
    type FigureColumn,
    figureColumns,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { hasFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import { type AttemptEconomicsCardModel } from './overviewModel';
import {
    InfoLines,
    InfoStack,
    OverviewEmptyPanel,
    OverviewPanel,
} from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';
import { TooFewResultsNote } from './TooFewResultsNote';

enum AttemptEconomicsCardColumn {
    AttemptCost = 'attempt-cost',
    Attempts = 'attempts',
    AveragePayout = 'average-payout',
    BreakevenPassRate = 'breakeven-pass-rate',
    FundedValue = 'funded-value',
    FundedValueAttemptCost = 'funded-value-attempt-cost',
    MarginAboveBreakeven = 'margin-above-breakeven',
    ModeledEVPerAttempt = 'modeled-ev-per-attempt',
    ModeledFundedValue = 'modeled-funded-value',
    ModeledPassRate = 'modeled-pass-rate',
    ModeledPayoutRate = 'modeled-payout-rate',
    ModeledPayoutsPerPaidFunded = 'modeled-payouts-per-paid-funded',
    PassRate = 'pass-rate',
    PayoutRate = 'payout-rate',
    PayoutsPerPaidFunded = 'payouts-per-paid-funded',
    Plan = 'plan',
    RealizedEVPerAttempt = 'realized-ev-per-attempt',
}

type AttemptEconomicsRow = AttemptEconomicsCardModel['rows'][number];

const MODELED_CLASS = 'text-muted-foreground';

function attemptEconomicsColumns(
    t: OverviewText['t'],
    toolsT: ToolsText['t'],
): readonly FigureColumn<AttemptEconomicsRow>[] {
    return [
        {
            header: t('columns.plan'),
            id: AttemptEconomicsCardColumn.Plan,
            isRowHeader: true,
            sortValueOf: (row) => row.plan,
            textOf: (row) => row.plan,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.finished'),
            id: AttemptEconomicsCardColumn.Attempts,
            sortValueOf: (row) => row.sortValues.attempts,
            textOf: (row) => row.attempts,
        },
        {
            align: DataTableAlign.End,
            header: t('columns.passRate'),
            id: AttemptEconomicsCardColumn.PassRate,
            missingReason: toolsT('missingReason.attemptCost'),
            sortValueOf: (row) => row.sortValues.passRate,
            textOf: (row) => row.passRate,
        },
        {
            align: DataTableAlign.End,
            className: MODELED_CLASS,
            header: t('columns.modeledPassRate'),
            id: AttemptEconomicsCardColumn.ModeledPassRate,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.sortValues.modeledPassRate,
            textOf: (row) => row.modeledPassRate,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.realizedEv'),
            id: AttemptEconomicsCardColumn.RealizedEVPerAttempt,
            missingReason: toolsT('missingReason.attemptCost'),
            sortValueOf: (row) => row.sortValues.realizedEvPerAttempt,
            textOf: (row) => row.realizedEvPerAttempt,
        },
        {
            align: DataTableAlign.End,
            className: MODELED_CLASS,
            header: t('attempts.modeledEv'),
            id: AttemptEconomicsCardColumn.ModeledEVPerAttempt,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.sortValues.modeledEvPerAttempt,
            textOf: (row) => row.modeledEvPerAttempt,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.marginHeader'),
            id: AttemptEconomicsCardColumn.MarginAboveBreakeven,
            missingReason: toolsT('missingReason.attemptValue'),
            sortValueOf: (row) => row.sortValues.marginAboveBreakeven,
            textOf: (row) => row.marginAboveBreakeven,
        },
        {
            align: DataTableAlign.End,
            header: t('columns.attemptCost'),
            id: AttemptEconomicsCardColumn.AttemptCost,
            missingReason: toolsT('missingReason.attemptCost'),
            sortValueOf: (row) => row.sortValues.attemptCost,
            textOf: (row) => row.attemptCost,
        },
        {
            align: DataTableAlign.End,
            header: t('columns.payoutRate'),
            id: AttemptEconomicsCardColumn.PayoutRate,
            missingReason: toolsT('missingReason.fundedDecided'),
            sortValueOf: (row) => row.sortValues.payoutRate,
            textOf: (row) => row.payoutRate,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.payoutsPerPaidFunded'),
            id: AttemptEconomicsCardColumn.PayoutsPerPaidFunded,
            missingReason: toolsT('missingReason.averagePayout'),
            sortValueOf: (row) => row.sortValues.payoutsPerPaidFunded,
            textOf: (row) => row.payoutsPerPaidFunded,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.averagePayout'),
            id: AttemptEconomicsCardColumn.AveragePayout,
            missingReason: toolsT('missingReason.averagePayout'),
            sortValueOf: (row) => row.sortValues.averagePayout,
            textOf: (row) => row.averagePayout,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.fundedValue'),
            id: AttemptEconomicsCardColumn.FundedValue,
            missingReason: toolsT('missingReason.fundedDecided'),
            sortValueOf: (row) => row.sortValues.fundedValue,
            textOf: (row) => row.fundedValue,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.fundedValueToCost'),
            id: AttemptEconomicsCardColumn.FundedValueAttemptCost,
            missingReason: toolsT('missingReason.attemptValue'),
            sortValueOf: (row) => row.sortValues.fundedValueToAttemptCost,
            textOf: (row) => row.fundedValueToAttemptCost,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.breakevenPassRate'),
            id: AttemptEconomicsCardColumn.BreakevenPassRate,
            missingReason: toolsT('missingReason.attemptValue'),
            sortValueOf: (row) => row.sortValues.breakevenPassRate,
            textOf: (row) => row.breakevenPassRate,
        },
        {
            align: DataTableAlign.End,
            className: MODELED_CLASS,
            header: t('attempts.modeledPayoutRate'),
            id: AttemptEconomicsCardColumn.ModeledPayoutRate,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.sortValues.modeledPayoutRate,
            textOf: (row) => row.modeledPayoutRate,
        },
        {
            align: DataTableAlign.End,
            className: MODELED_CLASS,
            header: t('attempts.modeledPayoutsPerPaidFunded'),
            id: AttemptEconomicsCardColumn.ModeledPayoutsPerPaidFunded,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.sortValues.modeledPayoutsPerPaidFunded,
            textOf: (row) => row.modeledPayoutsPerPaidFunded,
        },
        {
            align: DataTableAlign.End,
            className: MODELED_CLASS,
            header: t('attempts.modeledFundedValue'),
            id: AttemptEconomicsCardColumn.ModeledFundedValue,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.sortValues.modeledFundedValue,
            textOf: (row) => row.modeledFundedValue,
        },
    ];
}

const HIDDEN_AT_FIRST: Readonly<
    Partial<Record<AttemptEconomicsCardColumn, false>>
> = {
    [AttemptEconomicsCardColumn.AttemptCost]: false,
    [AttemptEconomicsCardColumn.AveragePayout]: false,
    [AttemptEconomicsCardColumn.BreakevenPassRate]: false,
    [AttemptEconomicsCardColumn.FundedValue]: false,
    [AttemptEconomicsCardColumn.FundedValueAttemptCost]: false,
    [AttemptEconomicsCardColumn.ModeledFundedValue]: false,
    [AttemptEconomicsCardColumn.ModeledPayoutRate]: false,
    [AttemptEconomicsCardColumn.ModeledPayoutsPerPaidFunded]: false,
    [AttemptEconomicsCardColumn.PayoutRate]: false,
    [AttemptEconomicsCardColumn.PayoutsPerPaidFunded]: false,
};

export const AttemptEconomicsCard = memo(function AttemptEconomicsCard({
    model,
}: {
    readonly model: AttemptEconomicsCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    if (!isPending && model.rows.length === 0) {
        return (
            <OverviewEmptyPanel
                icon={Calculator}
                section={OverviewSectionId.AttemptEconomics}
                title={t('shared.noModeledAccount')}
            />
        );
    }
    return (
        <OverviewPanel
            hasCalculatedFigures
            info={
                <InfoStack>
                    <ul
                        aria-label={t('attempts.formulasLabel')}
                        className="flex flex-col gap-1"
                    >
                        {model.rows
                            .filter((row) => hasFigure(row.formula))
                            .map((row) => (
                                <li key={row.key}>
                                    {row.plan}: {row.formula}
                                </li>
                            ))}
                    </ul>
                    <p>{t('attempts.realizedEvNote')}</p>
                    <p>{t('attempts.modeledEvNote')}</p>
                    <InfoLines lines={model.disclosures} />
                </InfoStack>
            }
            section={OverviewSectionId.AttemptEconomics}
        >
            <OverviewTable
                columns={figureColumns(
                    attemptEconomicsColumns(t, toolsT),
                    model.rows,
                    {
                        isLoading: isPending,
                    },
                )}
                data={[...model.rows]}
                hasColumnsMenu
                initialColumnVisibility={HIDDEN_AT_FIRST}
                initialSorting={[
                    { desc: false, id: AttemptEconomicsCardColumn.Plan },
                ]}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.key}
            />
            <TooFewResultsNote note={model.rateNote} />
        </OverviewPanel>
    );
});
