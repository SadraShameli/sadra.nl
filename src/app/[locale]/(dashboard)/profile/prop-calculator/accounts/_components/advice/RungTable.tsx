import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { riskAmountText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/riskAmountText';
import { MissingValue } from '~/components/MissingValue';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

enum RungColumn {
    CappedBy = 'capped-by',
    Risk = 'risk',
    RunningLossAfter = 'running-loss-after',
    TakeProfit = 'take-profit',
    Trade = 'trade',
}

export interface RungTableRow {
    readonly cappedByText: readonly string[];
    readonly risk: number;
    readonly runningLossAfter: number;
    readonly takeProfit: number;
}

const PENDING_RUNGS = 2;

export function RungTable({
    label,
    rungs,
}: {
    readonly label: string;
    readonly rungs: readonly RungTableRow[];
}) {
    const text = useText('propAccountDetail');
    return (
        <div className="[&_table]:table-fixed">
            <DataTable
                caption={label}
                columns={rungColumns(
                    text,
                    rungs.some((rung) => rung.cappedByText.length > 0),
                )}
                data={[...rungs]}
                kind={DataTableKind.Sequence}
                skeletonRows={PENDING_RUNGS}
            />
        </div>
    );
}

function rungColumns(
    { format, t }: AccountDetailText,
    isCapped: boolean,
): DataTableColumn<RungTableRow>[] {
    return [
        {
            cell: ({ row }) => row.index + 1,
            header: t('advicePanel.rung.column.trade'),
            id: RungColumn.Trade,
            meta: { isRowHeader: true },
        },
        {
            cell: ({ row: { original: rung } }) =>
                riskAmountText(format, rung.risk),
            header: t('advicePanel.rung.column.risk'),
            id: RungColumn.Risk,
            meta: { kind: DataTableColumnKind.Number },
        },
        {
            cell: ({ row: { original: rung } }) =>
                riskAmountText(format, rung.takeProfit),
            header: t('advicePanel.rung.column.takeProfit'),
            id: RungColumn.TakeProfit,
            meta: { kind: DataTableColumnKind.Number },
        },
        {
            cell: ({ row: { original: rung } }) =>
                riskAmountText(format, rung.runningLossAfter),
            header: t('advicePanel.rung.column.runningLoss'),
            id: RungColumn.RunningLossAfter,
            meta: { kind: DataTableColumnKind.Number },
        },
        ...(isCapped
            ? [
                  {
                      cell: ({ row: { original: rung } }) =>
                          rung.cappedByText.length === 0 ? (
                              <MissingValue />
                          ) : (
                              rung.cappedByText.join(', ')
                          ),
                      header: t('advicePanel.rung.column.cappedBy'),
                      id: RungColumn.CappedBy,
                  } satisfies DataTableColumn<RungTableRow>,
              ]
            : []),
    ];
}
