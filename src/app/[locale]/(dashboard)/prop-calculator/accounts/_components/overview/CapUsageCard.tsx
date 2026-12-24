import { Layers } from 'lucide-react';
import { memo } from 'react';

import { figureColumns } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/FigureText';
import {
    DataTable,
    DataTableAlign,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import { type CapUsageCardModel } from './overviewModel';
import { OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';

enum CapUsageCardColumn {
    Cap = 'cap',
    FreeSlots = 'free-slots',
    FundedInUse = 'funded-in-use',
    Note = 'note',
    Plan = 'plan',
}

export const CapUsageCard = memo(function CapUsageCard({
    model,
}: {
    readonly model: CapUsageCardModel;
}) {
    const { t } = useText('propOverview');
    return (
        <OverviewPanel
            info={model.disclosure}
            section={OverviewSectionId.CapUsage}
        >
            {model.rows.length === 0 ? (
                <EmptyState
                    icon={Layers}
                    size={EmptyStateSize.Compact}
                    title={t('caps.emptyTitle')}
                />
            ) : (
                <DataTable
                    columns={figureColumns(
                        [
                            {
                                header: t('columns.plan'),
                                id: CapUsageCardColumn.Plan,
                                isRowHeader: true,
                                sortValueOf: (row) => row.plan,
                                textOf: (row) => row.plan,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('columns.fundedInUse'),
                                id: CapUsageCardColumn.FundedInUse,
                                sortValueOf: (row) => row.sortValues.used,
                                textOf: (row) => row.used,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('caps.cap'),
                                id: CapUsageCardColumn.Cap,
                                sortValueOf: (row) => row.sortValues.cap,
                                textOf: (row) => row.cap,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('columns.freeSlots'),
                                id: CapUsageCardColumn.FreeSlots,
                                sortValueOf: (row) => row.sortValues.freeSlots,
                                textOf: (row) => row.freeSlots,
                            },
                            {
                                header: t('columns.note'),
                                id: CapUsageCardColumn.Note,
                                sortValueOf: (row) => row.note,
                                textOf: (row) => row.note ?? '',
                            },
                        ],
                        model.rows,
                    )}
                    data={[...model.rows]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            {model.unresolvedNote !== null && (
                <p className="text-xs text-muted-foreground">
                    {model.unresolvedNote}
                </p>
            )}
        </OverviewPanel>
    );
});
