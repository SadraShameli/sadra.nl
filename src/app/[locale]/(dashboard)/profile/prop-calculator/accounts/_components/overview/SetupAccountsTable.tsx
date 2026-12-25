'use client';

import { useMemo } from 'react';

import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { MissingValue } from '~/components/MissingValue';
import {
    DataTable,
    type DataTableColumn,
    DataTableFilterFunction,
    DataTableKind,
} from '~/components/ui/data-table';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { DATA_TABLE_SMALLEST_PAGE_SIZE } from '~/components/ui/data-table-page-size';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';

import { type SetupAccountRow } from './overviewModel';
import { type OverviewText } from './OverviewText';

enum SetupAccountColumn {
    Account = 'account',
    Firm = 'firm',
    MissingFee = 'missing-fee',
    Note = 'note',
    Plan = 'plan',
    Purchased = 'purchased',
    Stage = 'stage',
}

export function SetupAccountsTable({
    accounts,
}: {
    readonly accounts: readonly SetupAccountRow[];
}) {
    const text = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    const { t } = text;
    const columns = useMemo(
        () => setupAccountColumns(text, toolsT),
        [text, toolsT],
    );
    return (
        <DataTable<SetupAccountRow>
            columns={columns}
            data={[...accounts]}
            filterPlaceholder={t('setup.table.search')}
            headerActions={
                accounts.length > DATA_TABLE_SMALLEST_PAGE_SIZE
                    ? (table) => (
                          <div className="flex flex-wrap items-center gap-2">
                              <DataTableFacetSelect
                                  column={table.getColumn(
                                      SetupAccountColumn.Firm,
                                  )}
                                  placeholder={t('setup.table.allFirms')}
                              />
                              <DataTableFacetSelect
                                  column={table.getColumn(
                                      SetupAccountColumn.Plan,
                                  )}
                                  placeholder={t('setup.table.allPlans')}
                              />
                              <DataTableFacetSelect
                                  column={table.getColumn(
                                      SetupAccountColumn.Stage,
                                  )}
                                  placeholder={t('setup.table.allStages')}
                              />
                          </div>
                      )
                    : undefined
            }
            initialColumnVisibility={{
                [SetupAccountColumn.MissingFee]: accounts.some(
                    (account) => account.missingFee !== null,
                ),
                [SetupAccountColumn.Note]: accounts.some(
                    (account) => account.note !== null,
                ),
            }}
            initialSorting={[{ desc: false, id: SetupAccountColumn.Account }]}
            kind={DataTableKind.Comparison}
            rowId={(row) => row.key}
        />
    );
}

function setupAccountColumns(
    { format, t }: OverviewText,
    toolsT: ToolsText['t'],
): DataTableColumn<SetupAccountRow>[] {
    return [
        {
            accessorFn: (row) => row.label,
            cell: ({ row }) => (
                <Link
                    className="font-medium underline-offset-4 hover:underline"
                    href={row.original.href}
                >
                    {row.original.label}
                </Link>
            ),
            header: t('columns.account'),
            id: SetupAccountColumn.Account,
            meta: { isRowHeader: true },
        },
        {
            accessorFn: (row) => row.firm,
            filterFn: DataTableFilterFunction.Equals,
            header: t('columns.firm'),
            id: SetupAccountColumn.Firm,
        },
        {
            accessorFn: (row) => row.plan,
            cell: ({ row }) =>
                row.original.plan ?? (
                    <MissingValue
                        reason={toolsT('missingReason.planUnresolved')}
                    />
                ),
            filterFn: DataTableFilterFunction.Equals,
            header: t('columns.plan'),
            id: SetupAccountColumn.Plan,
        },
        {
            accessorFn: (row) => row.stage,
            filterFn: DataTableFilterFunction.Equals,
            header: t('columns.stage'),
            id: SetupAccountColumn.Stage,
        },
        {
            accessorFn: (row) => row.purchasedOn,
            cell: ({ row }) => (
                <span className="tabular-nums">
                    {format.date(row.original.purchasedOn)}
                </span>
            ),
            header: t('setup.table.purchased'),
            id: SetupAccountColumn.Purchased,
        },
        {
            accessorFn: (row) => row.missingFee,
            header: t('setup.table.missingFee'),
            id: SetupAccountColumn.MissingFee,
        },
        {
            accessorFn: (row) => row.note,
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {row.original.note}
                </span>
            ),
            header: t('setup.table.balance'),
            id: SetupAccountColumn.Note,
        },
    ];
}
