import { Calculator } from 'lucide-react';
import { memo } from 'react';

import {
    type FigureColumn,
    figureColumns,
} from '~/app/[locale]/(app)/prop-calculator/accounts/_components/FigureText';
import { hasFigure } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/figureValues';
import { DataTable, DataTableAlign } from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import { type AttemptEconomicsCardModel } from './overviewModel';
import {
    InfoLines,
    InfoStack,
    OverviewEmptyPanel,
    OverviewPanel,
} from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { type OverviewText } from './OverviewText';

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
): readonly FigureColumn<AttemptEconomicsRow>[] {
    return [
        {
            header: t('columns.plan'),
            id: AttemptEconomicsCardColumn.Plan,
            isRowHeader: true,
            textOf: (row) => row.plan,
        },
        {
            align: DataTableAlign.End,
            header: t('columns.attempts'),
            id: AttemptEconomicsCardColumn.Attempts,
            textOf: (row) => row.attempts,
        },
        {
            align: DataTableAlign.End,
            header: t('columns.attemptCost'),
            id: AttemptEconomicsCardColumn.AttemptCost,
            textOf: (row) => row.attemptCost,
        },
        {
            align: DataTableAlign.End,
            header: t('columns.passRate'),
            id: AttemptEconomicsCardColumn.PassRate,
            textOf: (row) => row.passRate,
        },
        {
            align: DataTableAlign.End,
            header: t('columns.payoutRate'),
            id: AttemptEconomicsCardColumn.PayoutRate,
            textOf: (row) => row.payoutRate,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.payoutsPerPaidFunded'),
            id: AttemptEconomicsCardColumn.PayoutsPerPaidFunded,
            textOf: (row) => row.payoutsPerPaidFunded,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.averagePayout'),
            id: AttemptEconomicsCardColumn.AveragePayout,
            textOf: (row) => row.averagePayout,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.fundedValue'),
            id: AttemptEconomicsCardColumn.FundedValue,
            textOf: (row) => row.fundedValue,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.fundedValueToCost'),
            id: AttemptEconomicsCardColumn.FundedValueAttemptCost,
            textOf: (row) => row.fundedValueToAttemptCost,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.breakevenPassRate'),
            id: AttemptEconomicsCardColumn.BreakevenPassRate,
            textOf: (row) => row.breakevenPassRate,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.realizedEv'),
            id: AttemptEconomicsCardColumn.RealizedEVPerAttempt,
            textOf: (row) => row.realizedEvPerAttempt,
        },
        {
            align: DataTableAlign.End,
            className: MODELED_CLASS,
            header: t('attempts.modeledEv'),
            id: AttemptEconomicsCardColumn.ModeledEVPerAttempt,
            textOf: (row) => row.modeledEvPerAttempt,
        },
        {
            align: DataTableAlign.End,
            className: MODELED_CLASS,
            header: t('columns.modeledPassRate'),
            id: AttemptEconomicsCardColumn.ModeledPassRate,
            textOf: (row) => row.modeledPassRate,
        },
        {
            align: DataTableAlign.End,
            className: MODELED_CLASS,
            header: t('attempts.modeledPayoutRate'),
            id: AttemptEconomicsCardColumn.ModeledPayoutRate,
            textOf: (row) => row.modeledPayoutRate,
        },
        {
            align: DataTableAlign.End,
            className: MODELED_CLASS,
            header: t('attempts.modeledPayoutsPerPaidFunded'),
            id: AttemptEconomicsCardColumn.ModeledPayoutsPerPaidFunded,
            textOf: (row) => row.modeledPayoutsPerPaidFunded,
        },
        {
            align: DataTableAlign.End,
            className: MODELED_CLASS,
            header: t('attempts.modeledFundedValue'),
            id: AttemptEconomicsCardColumn.ModeledFundedValue,
            textOf: (row) => row.modeledFundedValue,
        },
        {
            align: DataTableAlign.End,
            header: t('attempts.marginHeader'),
            id: AttemptEconomicsCardColumn.MarginAboveBreakeven,
            textOf: (row) => row.marginAboveBreakeven,
        },
    ];
}

export const AttemptEconomicsCard = memo(function AttemptEconomicsCard({
    model,
}: {
    readonly model: AttemptEconomicsCardModel;
}) {
    const { t } = useText('propOverview');
    if (model.rows.length === 0) {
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
            <DataTable
                columns={figureColumns(attemptEconomicsColumns(t), model.rows)}
                data={[...model.rows]}
                isSortable={false}
                pageSize={null}
                rowId={(row) => row.key}
            />
        </OverviewPanel>
    );
});
