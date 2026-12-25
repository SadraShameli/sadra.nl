import { Receipt } from 'lucide-react';
import { memo, useState } from 'react';

import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import {
    type FigureColumn,
    figureColumns,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { DataTableColumnsMenuPlace } from '~/components/ui/data-table-columns-menu';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import { FeeKind } from '~/lib/prop-accounts/core';

import { CalculationNotes } from './CalculationNotes';
import { expectedFigureReason } from './expectedFigureReason';
import {
    type CostCardModel,
    feeKindLabel,
    type ReplacementCardModel,
} from './overviewModel';
import { OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';

const FEWEST_SIZES = 2;

const PENDING_FEE_KINDS: readonly FeeKind[] = [
    FeeKind.EvalPurchase,
    FeeKind.Activation,
    FeeKind.Subscription,
];

enum CostByAccountSizeColumn {
    AccountSize = 'account-size',
    Attempts = 'attempts',
    CostPerAttempt = 'cost-per-attempt',
    DecidedSpend = 'decided-spend',
}

enum CostByPlanColumn {
    Attempts = 'attempts',
    AttemptsPerFunded = 'attempts-per-funded',
    CostPerAttempt = 'cost-per-attempt',
    DecidedSpend = 'decided-spend',
    Funded = 'funded',
    ImpliedAttempts = 'implied-attempts',
    ModeledCostPerFunded = 'modeled-cost-per-funded',
    OpenEvalAttempts = 'open-eval-attempts',
    PendingSpend = 'pending-spend',
    Plan = 'plan',
    RealizedCostPerFunded = 'realized-cost-per-funded',
    RealizedMinusModeled = 'realized-minus-modeled',
    RebuyLag = 'rebuy-lag',
    ReplacementsNotMeasured = 'replacements-not-measured',
}

interface PlanCostLine extends PlanCostRow {
    readonly replacement: ReplacementCardModel['rows'][number] | undefined;
}

type PlanCostRow = CostCardModel['perPlan'][number];

const HIDDEN_AT_FIRST: Readonly<Partial<Record<CostByPlanColumn, false>>> = {
    [CostByPlanColumn.AttemptsPerFunded]: false,
    [CostByPlanColumn.DecidedSpend]: false,
    [CostByPlanColumn.Funded]: false,
    [CostByPlanColumn.ImpliedAttempts]: false,
    [CostByPlanColumn.OpenEvalAttempts]: false,
    [CostByPlanColumn.PendingSpend]: false,
    [CostByPlanColumn.ReplacementsNotMeasured]: false,
};

export const CostCard = memo(function CostCard({
    model,
    replacement,
}: {
    readonly model: CostCardModel;
    readonly replacement: ReplacementCardModel;
}) {
    const isPending = useIsPagePending();
    const [columnsPlace, setColumnsPlace] = useState<HTMLElement | null>(null);
    const text = useText('propOverview');
    const { t } = text;
    const { t: toolsT } = useText('propTools');
    const accountsText = useText('propAccounts');
    const lines: PlanCostLine[] = model.perPlan.map((row) => ({
        ...row,
        replacement: replacement.rows.find(({ key }) => key === row.key),
    }));
    return (
        <OverviewPanel
            hasCalculatedFigures
            info={t('costs.info')}
            section={OverviewSectionId.Costs}
        >
            <PanelSubheading>{t('costs.netSpendByKind')}</PanelSubheading>
            {!isPending && model.byKind.length === 0 ? (
                <EmptyState
                    icon={Receipt}
                    size={EmptyStateSize.Compact}
                    title={t('costs.noFee')}
                />
            ) : (
                <StatStrip
                    items={
                        isPending
                            ? PENDING_FEE_KINDS.map((kind) => ({
                                  id: kind,
                                  label: feeKindLabel(accountsText, kind),
                                  value: '',
                              }))
                            : model.byKind
                                  .toSorted(
                                      (left, right) =>
                                          (right.sortValues.amount ?? 0) -
                                          (left.sortValues.amount ?? 0),
                                  )
                                  .map((row) => ({
                                      id: row.key,
                                      label: row.kind,
                                      value: row.amount,
                                  }))
                    }
                />
            )}
            {model.byAccountSize.length >= FEWEST_SIZES && (
                <>
                    <PanelSubheading>
                        {t('costs.byAccountSize')}
                    </PanelSubheading>
                    <AccountSizeTable rows={model.byAccountSize} />
                </>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <PanelSubheading>{t('costs.costPerFunded')}</PanelSubheading>
                <DataTableColumnsMenuPlace ref={setColumnsPlace} />
            </div>
            {!isPending && lines.length === 0 ? (
                <EmptyState
                    icon={Receipt}
                    size={EmptyStateSize.Compact}
                    title={t('shared.noModeledAccount')}
                />
            ) : (
                <OverviewTable
                    columns={figureColumns(
                        planCostColumns(text, toolsT),
                        lines,
                        { isLoading: isPending },
                    )}
                    columnsMenuPlace={columnsPlace}
                    data={lines}
                    hasColumnsMenu
                    initialColumnVisibility={HIDDEN_AT_FIRST}
                    initialSorting={[
                        { desc: false, id: CostByPlanColumn.Plan },
                    ]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            <CalculationNotes
                lines={[
                    ...model.disclosures,
                    ...(model.discountsNote === null
                        ? []
                        : [model.discountsNote]),
                    t('replacement.basis'),
                ]}
            />
        </OverviewPanel>
    );
});

function AccountSizeTable({
    rows,
}: {
    readonly rows: CostCardModel['byAccountSize'];
}) {
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    return (
        <OverviewTable
            columns={figureColumns(
                [
                    {
                        header: t('columns.accountSize'),
                        id: CostByAccountSizeColumn.AccountSize,
                        isRowHeader: true,
                        sortValueOf: (row) => row.sortValues.accountSize,
                        textOf: (row) => row.accountSize,
                    },
                    {
                        align: DataTableAlign.End,
                        header: t('costs.attempts'),
                        id: CostByAccountSizeColumn.Attempts,
                        sortValueOf: (row) => row.sortValues.attempts,
                        textOf: (row) => row.attempts,
                    },
                    {
                        align: DataTableAlign.End,
                        header: t('columns.costPerAttempt'),
                        id: CostByAccountSizeColumn.CostPerAttempt,
                        missingReason: toolsT('missingReason.attemptResult'),
                        sortValueOf: (row) => row.sortValues.costPerAttempt,
                        textOf: (row) => row.costPerAttempt,
                    },
                    {
                        align: DataTableAlign.End,
                        header: t('costs.decidedSpend'),
                        id: CostByAccountSizeColumn.DecidedSpend,
                        sortValueOf: (row) => row.sortValues.spend,
                        textOf: (row) => row.spend,
                    },
                ],
                rows,
            )}
            data={[...rows]}
            initialSorting={[
                { desc: false, id: CostByAccountSizeColumn.AccountSize },
            ]}
            kind={DataTableKind.Comparison}
            rowId={(row) => row.key}
        />
    );
}

function planCostColumns(
    { format, t }: OverviewText,
    toolsT: ToolsText['t'],
): readonly FigureColumn<PlanCostLine>[] {
    const align = DataTableAlign.End;
    const noExpectedFigure = (row: PlanCostLine) =>
        expectedFigureReason(toolsT, row);
    return [
        {
            header: t('columns.plan'),
            id: CostByPlanColumn.Plan,
            isRowHeader: true,
            sortValueOf: (row) => row.plan,
            textOf: (row) => row.plan,
        },
        {
            align,
            header: t('costs.realizedCostHeader'),
            id: CostByPlanColumn.RealizedCostPerFunded,
            missingReason: toolsT('missingReason.fundedCost'),
            sortValueOf: (row) => row.sortValues.costPerFunded,
            textOf: (row) => row.costPerFunded,
        },
        {
            align,
            header: t('costs.modeledCostHeader'),
            id: CostByPlanColumn.ModeledCostPerFunded,
            missingReason: noExpectedFigure,
            sortValueOf: (row) => row.sortValues.modeled,
            textOf: (row) => row.modeled,
        },
        {
            align,
            header: t('costs.realizedMinusModeled'),
            id: CostByPlanColumn.RealizedMinusModeled,
            missingReason: (row) =>
                row.sortValues.modeled === null
                    ? noExpectedFigure(row)
                    : toolsT('missingReason.fundedCost'),
            sortValueOf: (row) => row.sortValues.realizedMinusModeled,
            textOf: (row) => row.realizedMinusModeled,
        },
        {
            align,
            header: t('costs.attempts'),
            id: CostByPlanColumn.Attempts,
            sortValueOf: (row) => row.sortValues.attempts,
            textOf: (row) => row.attempts,
        },
        {
            align,
            header: t('columns.costPerAttempt'),
            id: CostByPlanColumn.CostPerAttempt,
            missingReason: toolsT('missingReason.attemptResult'),
            sortValueOf: (row) => row.sortValues.costPerAttempt,
            textOf: (row) => row.costPerAttempt,
        },
        {
            align,
            header: t('replacement.lagHeader'),
            id: CostByPlanColumn.RebuyLag,
            missingReason: toolsT('missingReason.rebuyLag'),
            sortValueOf: (row) => row.replacement?.sortValues.lag,
            textOf: (row) => row.replacement?.lag ?? format.notApplicable,
        },
        {
            align,
            header: t('costs.decidedSpend'),
            id: CostByPlanColumn.DecidedSpend,
            sortValueOf: (row) => row.sortValues.acquisitionSpend,
            textOf: (row) => row.acquisitionSpend,
        },
        {
            align,
            header: t('columns.impliedAttempts'),
            id: CostByPlanColumn.ImpliedAttempts,
            missingReason: toolsT('missingReason.impliedAttempts'),
            sortValueOf: (row) => row.sortValues.impliedAttempts,
            textOf: (row) => row.impliedAttempts,
        },
        {
            align,
            header: t('columns.funded'),
            id: CostByPlanColumn.Funded,
            sortValueOf: (row) => row.sortValues.fundedAccounts,
            textOf: (row) => row.fundedAccounts,
        },
        {
            align,
            header: t('replacement.attemptsPerFunded'),
            id: CostByPlanColumn.AttemptsPerFunded,
            missingReason: toolsT('missingReason.fundedCost'),
            sortValueOf: (row) => row.replacement?.sortValues.attemptsPerFunded,
            textOf: (row) =>
                row.replacement?.attemptsPerFunded ?? format.notApplicable,
        },
        {
            align,
            header: t('costs.pendingSpend'),
            id: CostByPlanColumn.PendingSpend,
            sortValueOf: (row) => row.sortValues.pendingSpend,
            textOf: (row) => row.pendingSpend,
        },
        {
            align,
            header: t('costs.openEvalAttempts'),
            id: CostByPlanColumn.OpenEvalAttempts,
            sortValueOf: (row) => row.sortValues.pendingEvalAccounts,
            textOf: (row) => row.pendingEvalAccounts,
        },
        {
            align,
            header: t('replacement.unmeasured'),
            id: CostByPlanColumn.ReplacementsNotMeasured,
            sortValueOf: (row) => row.replacement?.sortValues.unmeasured,
            textOf: (row) =>
                row.replacement?.unmeasured ?? format.notApplicable,
        },
    ];
}
