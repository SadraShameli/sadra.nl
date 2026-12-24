import { Layers } from 'lucide-react';
import { memo } from 'react';

import { figureColumns } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import { type PooledCapCardModel } from './overviewModel';
import { InfoStack, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum PooledCapCardColumn {
    CapScope = 'cap-scope',
    FreeSlots = 'free-slots',
    FundedInUse = 'funded-in-use',
    Note = 'note',
    Plan = 'plan',
    PlanCap = 'plan-cap',
    PoolFreeSlots = 'pool-free-slots',
}

export const PooledCapCard = memo(function PooledCapCard({
    model,
}: {
    readonly model: PooledCapCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    return (
        <OverviewPanel
            info={
                <InfoStack>
                    <p>{model.disclosure}</p>
                    <p>{model.countingNote}</p>
                    {model.householdNote !== null && (
                        <p>{model.householdNote}</p>
                    )}
                </InfoStack>
            }
            section={OverviewSectionId.PooledCaps}
        >
            {!isPending && model.rows.length === 0 ? (
                <EmptyState
                    icon={Layers}
                    size={EmptyStateSize.Compact}
                    title={t('caps.emptyTitle')}
                />
            ) : (
                <OverviewTable
                    columns={figureColumns(
                        [
                            {
                                header: t('columns.plan'),
                                id: PooledCapCardColumn.Plan,
                                isRowHeader: true,
                                sortValueOf: (row) => row.plan,
                                textOf: (row) => row.plan,
                            },
                            {
                                header: t('caps.capScope'),
                                id: PooledCapCardColumn.CapScope,
                                sortValueOf: (row) =>
                                    t(`caps.scope.${row.scope}`),
                                textOf: (row) => t(`caps.scope.${row.scope}`),
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('columns.fundedInUse'),
                                id: PooledCapCardColumn.FundedInUse,
                                sortValueOf: (row) => row.sortValues.used,
                                textOf: (row) => row.used,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('caps.planCap'),
                                id: PooledCapCardColumn.PlanCap,
                                sortValueOf: (row) => row.sortValues.cap,
                                textOf: (row) => row.cap,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('caps.poolFreeSlots'),
                                id: PooledCapCardColumn.PoolFreeSlots,
                                missingReason: toolsT('missingReason.planCap'),
                                sortValueOf: (row) =>
                                    row.sortValues.poolFreeSlots,
                                textOf: (row) => row.poolFreeSlots,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('columns.freeSlots'),
                                id: PooledCapCardColumn.FreeSlots,
                                sortValueOf: (row) => row.sortValues.freeSlots,
                                textOf: (row) => row.freeSlots,
                            },
                            {
                                header: t('columns.note'),
                                id: PooledCapCardColumn.Note,
                                sortValueOf: (row) => row.note,
                                textOf: (row) => row.note ?? '',
                            },
                        ],
                        model.rows,
                        { isLoading: isPending },
                    )}
                    data={[...model.rows]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            {model.unverifiedFirms.length > 0 && (
                <ul
                    aria-label={t('caps.unverifiedFirmsLabel')}
                    className="flex list-disc flex-col gap-1 pl-5 text-xs text-muted-foreground"
                >
                    {model.unverifiedFirms.map((firm) => (
                        <li key={firm}>{t('caps.unverifiedFirm', { firm })}</li>
                    ))}
                </ul>
            )}
        </OverviewPanel>
    );
});
