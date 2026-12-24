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
                                textOf: (row) => row.plan,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('columns.fundedInUse'),
                                id: CapUsageCardColumn.FundedInUse,
                                textOf: (row) => row.used,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('caps.cap'),
                                id: CapUsageCardColumn.Cap,
                                textOf: (row) => row.cap,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('columns.freeSlots'),
                                id: CapUsageCardColumn.FreeSlots,
                                textOf: (row) => row.freeSlots,
                            },
                            {
                                header: t('columns.note'),
                                id: CapUsageCardColumn.Note,
                                textOf: (row) => row.note ?? '',
                            },
                        ],
                        model.rows,
                    )}
                    data={[...model.rows]}
                    kind={DataTableKind.Sequence}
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
