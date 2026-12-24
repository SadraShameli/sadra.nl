import { Receipt } from 'lucide-react';
import { memo } from 'react';

import {
    figureColumns,
    FigureText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import { type CostCardModel } from './overviewModel';
import { infoLinesOf, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { SampleBadge } from './SampleBadge';

enum AttemptsByFirmColumn {
    Attempts = 'attempts',
    CostPerAttempt = 'cost-per-attempt',
    Firm = 'firm',
    ImpliedAttempts = 'implied-attempts',
    ResetsAndRebuys = 'resets-and-rebuys',
}

enum CostByAccountSizeColumn {
    AccountSize = 'account-size',
    Attempts = 'attempts',
    CostPerAttempt = 'cost-per-attempt',
    DecidedSpend = 'decided-spend',
}

enum CostByFeeKindColumn {
    Amount = 'amount',
    FeeKind = 'fee-kind',
}

enum CostByFirmColumn {
    Firm = 'firm',
    NetSpend = 'net-spend',
}

enum CostByPlanColumn {
    Attempts = 'attempts',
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
}

enum FeeCheckColumn {
    DiscountVsListPrice = 'discount-vs-list-price',
    FeesChecked = 'fees-checked',
    Firm = 'firm',
}

export const CostCard = memo(function CostCard({
    model,
}: {
    readonly model: CostCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    return (
        <OverviewPanel
            contentClassName="gap-6"
            info={infoLinesOf(model.disclosures)}
            section={OverviewSectionId.Costs}
        >
            <div className="flex flex-col gap-2">
                <PanelSubheading>{t('costs.netSpendByFirm')}</PanelSubheading>
                {!isPending && model.byFirm.length === 0 ? (
                    <EmptyState
                        icon={Receipt}
                        size={EmptyStateSize.Compact}
                        title={t('costs.noFee')}
                    />
                ) : (
                    <OverviewTable
                        columns={figureColumns(
                            [
                                {
                                    header: t('columns.firm'),
                                    id: CostByFirmColumn.Firm,
                                    isRowHeader: true,
                                    sortValueOf: (row) => row.firm,
                                    textOf: (row) => row.firm,
                                },
                                {
                                    align: DataTableAlign.End,
                                    header: t('costs.netSpend'),
                                    id: CostByFirmColumn.NetSpend,
                                    sortValueOf: (row) => row.sortValues.amount,
                                    textOf: (row) => row.amount,
                                },
                            ],
                            model.byFirm,
                            { isLoading: isPending },
                        )}
                        data={[...model.byFirm]}
                        kind={DataTableKind.Comparison}
                        rowId={(row) => row.key}
                    />
                )}
            </div>
            {(isPending || model.byKind.length > 0) && (
                <div className="flex flex-col gap-2">
                    <PanelSubheading>
                        {t('costs.netSpendByKind')}
                    </PanelSubheading>
                    <OverviewTable
                        columns={figureColumns(
                            [
                                {
                                    header: t('costs.feeKind'),
                                    id: CostByFeeKindColumn.FeeKind,
                                    isRowHeader: true,
                                    sortValueOf: (row) => row.kind,
                                    textOf: (row) => row.kind,
                                },
                                {
                                    align: DataTableAlign.End,
                                    header: t('columns.amount'),
                                    id: CostByFeeKindColumn.Amount,
                                    sortValueOf: (row) => row.sortValues.amount,
                                    textOf: (row) => row.amount,
                                },
                            ],
                            model.byKind,
                            { isLoading: isPending },
                        )}
                        data={[...model.byKind]}
                        kind={DataTableKind.Comparison}
                        rowId={(row) => row.key}
                    />
                </div>
            )}
            <div className="flex flex-col gap-2">
                <PanelSubheading>{t('costs.costPerFunded')}</PanelSubheading>
                {!isPending && model.perPlan.length === 0 ? (
                    <EmptyState
                        icon={Receipt}
                        size={EmptyStateSize.Compact}
                        title={t('shared.noModeledAccount')}
                    />
                ) : (
                    <OverviewTable
                        columns={[
                            {
                                accessorFn: (row) => row.plan,
                                cell: ({ row }) => (
                                    <FigureText text={row.original.plan} />
                                ),
                                header: t('columns.plan'),
                                id: CostByPlanColumn.Plan,
                                meta: { isRowHeader: true },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.acquisitionSpend,
                                cell: ({ row }) => (
                                    <FigureText
                                        text={row.original.acquisitionSpend}
                                    />
                                ),
                                header: t('costs.decidedSpend'),
                                id: CostByPlanColumn.DecidedSpend,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) => row.sortValues.attempts,
                                cell: ({ row }) => (
                                    <>
                                        <span className="inline-flex items-center gap-1.5">
                                            {row.original.attempts}
                                            <SampleBadge
                                                level={
                                                    row.original
                                                        .attemptsSampleLevel
                                                }
                                            />
                                        </span>
                                    </>
                                ),
                                header: t('columns.attempts'),
                                id: CostByPlanColumn.Attempts,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.costPerAttempt,
                                cell: ({ row }) => (
                                    <FigureText
                                        reason={toolsT(
                                            'missingReason.attemptCost',
                                        )}
                                        text={row.original.costPerAttempt}
                                    />
                                ),
                                header: t('columns.costPerAttempt'),
                                id: CostByPlanColumn.CostPerAttempt,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.impliedAttempts,
                                cell: ({ row }) => (
                                    <FigureText
                                        reason={toolsT(
                                            'missingReason.impliedAttempts',
                                        )}
                                        text={row.original.impliedAttempts}
                                    />
                                ),
                                header: t('columns.impliedAttempts'),
                                id: CostByPlanColumn.ImpliedAttempts,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.fundedAccounts,
                                cell: ({ row }) => (
                                    <>
                                        <span className="inline-flex items-center gap-1.5">
                                            {row.original.fundedAccounts}
                                            <SampleBadge
                                                level={
                                                    row.original
                                                        .fundedSampleLevel
                                                }
                                            />
                                        </span>
                                    </>
                                ),
                                header: t('columns.funded'),
                                id: CostByPlanColumn.Funded,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.costPerFunded,
                                cell: ({ row }) => (
                                    <FigureText
                                        reason={toolsT(
                                            'missingReason.fundedCost',
                                        )}
                                        text={row.original.costPerFunded}
                                    />
                                ),
                                header: t('costs.realizedCostHeader'),
                                id: CostByPlanColumn.RealizedCostPerFunded,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.pendingSpend,
                                cell: ({ row }) => (
                                    <FigureText
                                        text={row.original.pendingSpend}
                                    />
                                ),
                                header: t('costs.pendingSpend'),
                                id: CostByPlanColumn.PendingSpend,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.pendingEvalAccounts,
                                cell: ({ row }) => (
                                    <FigureText
                                        text={row.original.pendingEvalAccounts}
                                    />
                                ),
                                header: t('costs.openEvalAttempts'),
                                id: CostByPlanColumn.OpenEvalAttempts,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) => row.sortValues.modeled,
                                cell: ({ row }) => (
                                    <FigureText
                                        className="text-muted-foreground"
                                        reason={toolsT('missingReason.engine')}
                                        text={row.original.modeled}
                                    />
                                ),
                                header: t('costs.modeledCostHeader'),
                                id: CostByPlanColumn.ModeledCostPerFunded,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.realizedMinusModeled,
                                cell: ({ row }) => (
                                    <FigureText
                                        reason={toolsT('missingReason.engine')}
                                        text={row.original.realizedMinusModeled}
                                    />
                                ),
                                header: t('costs.realizedMinusModeled'),
                                id: CostByPlanColumn.RealizedMinusModeled,
                                meta: { align: DataTableAlign.End },
                            },
                        ]}
                        data={[...model.perPlan]}
                        kind={DataTableKind.Comparison}
                        rowId={(row) => row.key}
                    />
                )}
            </div>
            {(isPending || model.byAccountSize.length > 0) && (
                <div className="flex flex-col gap-2">
                    <PanelSubheading>
                        {t('costs.byAccountSize')}
                    </PanelSubheading>
                    <OverviewTable
                        columns={[
                            {
                                accessorFn: (row) => row.sortValues.accountSize,
                                cell: ({ row }) => (
                                    <span className="tabular-nums">
                                        {row.original.accountSize}
                                    </span>
                                ),
                                header: t('columns.accountSize'),
                                id: CostByAccountSizeColumn.AccountSize,
                                meta: { isRowHeader: true },
                            },
                            {
                                accessorFn: (row) => row.sortValues.attempts,
                                cell: ({ row }) => (
                                    <>
                                        <span className="inline-flex items-center gap-1.5">
                                            {row.original.attempts}
                                            <SampleBadge
                                                level={
                                                    row.original
                                                        .attemptsSampleLevel
                                                }
                                            />
                                        </span>
                                    </>
                                ),
                                header: t('columns.attempts'),
                                id: CostByAccountSizeColumn.Attempts,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.costPerAttempt,
                                cell: ({ row }) => (
                                    <FigureText
                                        reason={toolsT(
                                            'missingReason.attemptCost',
                                        )}
                                        text={row.original.costPerAttempt}
                                    />
                                ),
                                header: t('columns.costPerAttempt'),
                                id: CostByAccountSizeColumn.CostPerAttempt,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) => row.sortValues.spend,
                                cell: ({ row }) => (
                                    <FigureText text={row.original.spend} />
                                ),
                                header: t('costs.decidedSpend'),
                                id: CostByAccountSizeColumn.DecidedSpend,
                                meta: { align: DataTableAlign.End },
                            },
                        ]}
                        data={[...model.byAccountSize]}
                        initialSorting={[
                            {
                                desc: false,
                                id: CostByAccountSizeColumn.AccountSize,
                            },
                        ]}
                        kind={DataTableKind.Comparison}
                        rowId={(row) => row.key}
                    />
                </div>
            )}
            {(isPending || model.byFirmAttemptCost.length > 0) && (
                <div className="flex flex-col gap-2">
                    <PanelSubheading>{t('costs.byFirm')}</PanelSubheading>
                    <OverviewTable
                        columns={[
                            {
                                accessorFn: (row) => row.firm,
                                cell: ({ row }) => (
                                    <FigureText text={row.original.firm} />
                                ),
                                header: t('columns.firm'),
                                id: AttemptsByFirmColumn.Firm,
                                meta: { isRowHeader: true },
                            },
                            {
                                accessorFn: (row) => row.sortValues.attempts,
                                cell: ({ row }) => (
                                    <>
                                        <span className="inline-flex items-center gap-1.5">
                                            {row.original.attempts}
                                            <SampleBadge
                                                level={
                                                    row.original
                                                        .attemptsSampleLevel
                                                }
                                            />
                                        </span>
                                    </>
                                ),
                                header: t('columns.attempts'),
                                id: AttemptsByFirmColumn.Attempts,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.costPerAttempt,
                                cell: ({ row }) => (
                                    <FigureText
                                        reason={toolsT(
                                            'missingReason.attemptCost',
                                        )}
                                        text={row.original.costPerAttempt}
                                    />
                                ),
                                header: t('columns.costPerAttempt'),
                                id: AttemptsByFirmColumn.CostPerAttempt,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.impliedAttempts,
                                cell: ({ row }) => (
                                    <FigureText
                                        reason={toolsT(
                                            'missingReason.impliedAttempts',
                                        )}
                                        text={row.original.impliedAttempts}
                                    />
                                ),
                                header: t('columns.impliedAttempts'),
                                id: AttemptsByFirmColumn.ImpliedAttempts,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.retryFeeAttempts,
                                cell: ({ row }) => (
                                    <FigureText
                                        text={row.original.retryFeeAttempts}
                                    />
                                ),
                                header: t('costs.retries'),
                                id: AttemptsByFirmColumn.ResetsAndRebuys,
                                meta: { align: DataTableAlign.End },
                            },
                        ]}
                        data={[...model.byFirmAttemptCost]}
                        kind={DataTableKind.Comparison}
                        rowId={(row) => row.key}
                    />
                </div>
            )}
            {(model.discountsByFirm.length > 0 ||
                model.discountsNote !== null) && (
                <div className="flex flex-col gap-2">
                    <PanelSubheading>{t('costs.discounts')}</PanelSubheading>
                    {model.discountsByFirm.length > 0 && (
                        <OverviewTable
                            columns={figureColumns(
                                [
                                    {
                                        header: t('columns.firm'),
                                        id: FeeCheckColumn.Firm,
                                        isRowHeader: true,
                                        sortValueOf: (row) => row.firm,
                                        textOf: (row) => row.firm,
                                    },
                                    {
                                        align: DataTableAlign.End,
                                        header: t('costs.discount'),
                                        id: FeeCheckColumn.DiscountVsListPrice,
                                        sortValueOf: (row) =>
                                            row.sortValues.discount,
                                        textOf: (row) => row.discount,
                                    },
                                    {
                                        align: DataTableAlign.End,
                                        header: t('costs.feesChecked'),
                                        id: FeeCheckColumn.FeesChecked,
                                        sortValueOf: (row) =>
                                            row.sortValues.feesChecked,
                                        textOf: (row) => row.feesChecked,
                                    },
                                ],
                                model.discountsByFirm,
                                { isLoading: isPending },
                            )}
                            data={[...model.discountsByFirm]}
                            kind={DataTableKind.Comparison}
                            rowId={(row) => row.key}
                        />
                    )}
                    {model.discountsNote !== null && (
                        <p className="text-xs text-muted-foreground">
                            {model.discountsNote}
                        </p>
                    )}
                </div>
            )}
        </OverviewPanel>
    );
});
