import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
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

const CURRENCY_DECIMALS = 2;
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
        <DataTable
            caption={label}
            columns={rungColumns(text)}
            data={[...rungs]}
            kind={DataTableKind.Sequence}
            skeletonRows={PENDING_RUNGS}
        />
    );
}

function rungColumns({
    format,
    t,
}: AccountDetailText): DataTableColumn<RungTableRow>[] {
    return [
        {
            cell: ({ row }) => row.index + 1,
            header: t('advicePanel.rung.column.trade'),
            id: RungColumn.Trade,
            meta: { isRowHeader: true },
        },
        {
            cell: ({ row: { original: rung } }) =>
                format.currency(rung.risk, CURRENCY_DECIMALS),
            header: t('advicePanel.rung.column.risk'),
            id: RungColumn.Risk,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: ({ row: { original: rung } }) =>
                format.currency(rung.takeProfit, CURRENCY_DECIMALS),
            header: t('advicePanel.rung.column.takeProfit'),
            id: RungColumn.TakeProfit,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: ({ row: { original: rung } }) =>
                format.currency(rung.runningLossAfter, CURRENCY_DECIMALS),
            header: t('advicePanel.rung.column.runningLoss'),
            id: RungColumn.RunningLossAfter,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: ({ row: { original: rung } }) => rung.cappedByText.join(', '),
            header: t('advicePanel.rung.column.cappedBy'),
            id: RungColumn.CappedBy,
        },
    ];
}
