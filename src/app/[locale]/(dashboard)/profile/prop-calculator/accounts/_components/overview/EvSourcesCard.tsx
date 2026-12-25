import { Sigma } from 'lucide-react';
import { memo } from 'react';

import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import {
    type FigureColumn,
    figureColumns,
    FigureText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import {
    DataTableAlign,
    DataTableCardPriority,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import { type EvSourcesCardModel } from './overviewModel';
import { InfoLines, InfoStack, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';

enum ConversionEvColumn {
    AttemptCost = 'attempt-cost',
    ConversionEVPerAttemptModeled = 'conversion-ev-per-attempt-modeled',
    ConversionEVPerAttemptRealized = 'conversion-ev-per-attempt-realized',
    PassRate = 'pass-rate',
    Plan = 'plan',
    ValueOfAFreshFundedAccount = 'value-of-a-fresh-funded-account',
}

enum FundedProgressColumn {
    FundedAccount = 'funded-account',
    HeldInFundedProgress = 'held-in-funded-progress',
    Plan = 'plan',
    ValueFromItsOwnState = 'value-from-its-own-state',
}

type EvSourcePlanRow = EvSourcesCardModel['plans'][number];

function evPlanColumns(
    t: OverviewText['t'],
    toolsT: ToolsText['t'],
): readonly FigureColumn<EvSourcePlanRow>[] {
    return [
        {
            header: t('columns.plan'),
            id: ConversionEvColumn.Plan,
            isRowHeader: true,
            sortValueOf: (row) => row.plan,
            textOf: (row) => row.plan,
        },
        {
            align: DataTableAlign.End,
            cardPriority: DataTableCardPriority.Detail,
            header: t('columns.attemptCost'),
            id: ConversionEvColumn.AttemptCost,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.sortValues.attemptCost,
            textOf: (row) => row.attemptCost,
        },
        {
            align: DataTableAlign.End,
            header: t('columns.passRate'),
            id: ConversionEvColumn.PassRate,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.sortValues.passRate,
            textOf: (row) => row.passRate,
        },
        {
            align: DataTableAlign.End,
            cardPriority: DataTableCardPriority.Detail,
            header: t('evSources.freshFundedValue'),
            id: ConversionEvColumn.ValueOfAFreshFundedAccount,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.sortValues.freshFundedValue,
            textOf: (row) => row.freshFundedValue,
        },
        {
            align: DataTableAlign.End,
            header: t('evSources.conversionModeled'),
            id: ConversionEvColumn.ConversionEVPerAttemptModeled,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.sortValues.modeledConversionEv,
            textOf: (row) => row.modeledConversionEv,
        },
        {
            align: DataTableAlign.End,
            header: t('evSources.conversionRealized'),
            id: ConversionEvColumn.ConversionEVPerAttemptRealized,
            missingReason: toolsT('missingReason.attemptCost'),
            sortValueOf: (row) => row.sortValues.realizedConversionEv,
            textOf: (row) => row.realizedConversionEv,
        },
    ];
}

export const EvSourcesCard = memo(function EvSourcesCard({
    model,
}: {
    readonly model: EvSourcesCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    const planColumns = figureColumns(evPlanColumns(t, toolsT), model.plans, {
        isLoading: isPending,
    });
    const hasPlanFigures = planColumns.some(
        (column) => column.id !== ConversionEvColumn.Plan,
    );
    return (
        <OverviewPanel
            hasCalculatedFigures
            info={
                <InfoStack>
                    {model.liveTransferNotes.length > 0 && (
                        <ul
                            aria-label={t('evSources.assumptionsLabel')}
                            className="flex flex-col gap-1"
                        >
                            {model.liveTransferNotes.map((note, index) => (
                                <li key={String(index)}>{note}</li>
                            ))}
                        </ul>
                    )}
                    <InfoLines lines={model.disclosures} />
                </InfoStack>
            }
            section={OverviewSectionId.EvSources}
        >
            <PanelSubheading>{t('evSources.plansLabel')}</PanelSubheading>
            {!isPending && (!hasPlanFigures || model.plans.length === 0) ? (
                <EmptyState
                    icon={Sigma}
                    size={EmptyStateSize.Compact}
                    title={t(
                        model.plans.length === 0
                            ? 'evSources.noPlan'
                            : 'evSources.noFigure',
                    )}
                />
            ) : (
                <OverviewTable
                    aria-label={t('evSources.plansLabel')}
                    columns={planColumns}
                    data={[...model.plans]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            {model.accounts.length > 0 && (
                <>
                    <PanelSubheading>
                        {t('evSources.accountsLabel')}
                    </PanelSubheading>
                    <OverviewTable
                        aria-label={t('evSources.accountsLabel')}
                        columns={[
                            {
                                accessorFn: (row) => row.account,
                                cell: ({ row: { original: row } }) => (
                                    <FigureText text={row.account} />
                                ),
                                header: t('evSources.fundedAccount'),
                                id: FundedProgressColumn.FundedAccount,
                                meta: { isRowHeader: true },
                            },
                            {
                                accessorFn: (row) => row.plan,
                                cell: ({ row: { original: row } }) => (
                                    <FigureText text={row.plan} />
                                ),
                                header: t('columns.plan'),
                                id: FundedProgressColumn.Plan,
                                meta: {
                                    cardPriority: DataTableCardPriority.Detail,
                                },
                            },
                            {
                                accessorFn: (row) => row.sortValues.valueNow,
                                cell: ({ row: { original: row } }) => (
                                    <FigureText
                                        reason={toolsT('missingReason.engine')}
                                        text={row.valueNow}
                                    />
                                ),
                                header: t('evSources.valueFromState'),
                                id: FundedProgressColumn.ValueFromItsOwnState,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.heldInFundedProgress,
                                cell: ({ row: { original: row } }) => (
                                    <FigureText
                                        reason={toolsT('missingReason.engine')}
                                        text={row.heldInFundedProgress}
                                    />
                                ),
                                header: t('evSources.held'),
                                id: FundedProgressColumn.HeldInFundedProgress,
                                meta: { align: DataTableAlign.End },
                            },
                        ]}
                        data={[...model.accounts]}
                        initialSorting={[
                            {
                                desc: false,
                                id: FundedProgressColumn.FundedAccount,
                            },
                        ]}
                        kind={DataTableKind.Comparison}
                        rowId={(row) => row.key}
                    />
                </>
            )}
        </OverviewPanel>
    );
});
