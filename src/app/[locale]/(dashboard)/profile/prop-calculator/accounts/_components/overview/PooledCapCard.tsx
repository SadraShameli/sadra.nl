import { Layers } from 'lucide-react';
import { memo } from 'react';

import { figureColumns } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import { type PooledCapCardModel, PooledCapScope } from './overviewModel';
import { InfoStack, OverviewEmptyPanel, OverviewPanel } from './OverviewPanel';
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
    type PooledCapRow = PooledCapCardModel['rows'][number];
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    if (!isPending && model.rows.length === 0) {
        return (
            <OverviewEmptyPanel
                icon={Layers}
                section={OverviewSectionId.PooledCaps}
                title={t('caps.emptyTitle')}
            />
        );
    }
    const isScopeKnown = model.rows.some(
        ({ scope }) => scope !== PooledCapScope.CapScopeUnverified,
    );
    return (
        <OverviewPanel
            info={
                <InfoStack>
                    <p>{model.countingNote}</p>
                    {model.householdNote !== null && (
                        <p>{model.householdNote}</p>
                    )}
                </InfoStack>
            }
            section={OverviewSectionId.PooledCaps}
        >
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
                            align: DataTableAlign.End,
                            header: t('columns.fundedInUse'),
                            id: PooledCapCardColumn.FundedInUse,
                            sortValueOf: (row) => row.sortValues.used,
                            textOf: (row) => row.used,
                        },
                        {
                            align: DataTableAlign.End,
                            header: t('caps.cap'),
                            id: PooledCapCardColumn.PlanCap,
                            sortValueOf: (row) => row.sortValues.cap,
                            textOf: (row) => row.cap,
                        },
                        {
                            align: DataTableAlign.End,
                            header: t('columns.freeSlots'),
                            id: PooledCapCardColumn.FreeSlots,
                            sortValueOf: (row) => row.sortValues.freeSlots,
                            textOf: (row) => row.freeSlots,
                        },
                        ...(isScopeKnown
                            ? [
                                  {
                                      header: t('caps.capScope'),
                                      id: PooledCapCardColumn.CapScope,
                                      sortValueOf: (row: PooledCapRow) =>
                                          t(`caps.scope.${row.scope}`),
                                      textOf: (row: PooledCapRow) =>
                                          t(`caps.scope.${row.scope}`),
                                  },
                                  {
                                      align: DataTableAlign.End,
                                      header: t('caps.poolFreeSlots'),
                                      id: PooledCapCardColumn.PoolFreeSlots,
                                      missingReason: toolsT(
                                          'missingReason.planCap',
                                      ),
                                      sortValueOf: (row: PooledCapRow) =>
                                          row.sortValues.poolFreeSlots,
                                      textOf: (row: PooledCapRow) =>
                                          row.poolFreeSlots,
                                  },
                              ]
                            : []),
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
                initialSorting={[{ desc: false, id: PooledCapCardColumn.Plan }]}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.key}
            />
            {[model.scopeNote, model.leftOutNote].map(
                (note) =>
                    note !== null && (
                        <p className="text-xs text-muted-foreground" key={note}>
                            {note}
                        </p>
                    ),
            )}
        </OverviewPanel>
    );
});
