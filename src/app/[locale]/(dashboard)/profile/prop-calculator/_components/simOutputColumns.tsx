import {
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
} from '~/components/ui/data-table';
import { type SimOutputs } from '~/lib/prop-calculator';
import { shareOfTrialsText } from '~/lib/prop-calculator/simulator';

import { type ToolsText } from './ToolsText';
import { ValueOrMissing } from './ValueOrMissing';

export enum SimOutputColumn {
    Bust = 'bust',
    CycleNet = 'cycleNet',
    Days = 'days',
    EvalPass = 'evalPass',
    FundedSurvive = 'fundedSurvive',
    MonthlyNet = 'monthlyNet',
    NoPayout = 'noPayout',
    Roi = 'roi',
}

type ChanceColumn =
    | SimOutputColumn.Bust
    | SimOutputColumn.EvalPass
    | SimOutputColumn.FundedSurvive;

type NetColumn = SimOutputColumn.CycleNet | SimOutputColumn.MonthlyNet;

interface OutputRow {
    readonly out: SimOutputs;
}

const CHANCE_FIELD = {
    [SimOutputColumn.Bust]: 'bustProbability',
    [SimOutputColumn.EvalPass]: 'evalPassProbability',
    [SimOutputColumn.FundedSurvive]: 'fundedSurvivalProbability',
} as const satisfies Record<ChanceColumn, keyof SimOutputs>;

const NET_FIELD = {
    [SimOutputColumn.CycleNet]: 'expectedNet',
    [SimOutputColumn.MonthlyNet]: 'expectedMonthlyNet',
} as const satisfies Record<NetColumn, keyof SimOutputs>;

export function chanceColumn<Row extends OutputRow>(
    { format, t }: ToolsText,
    id: ChanceColumn,
    hasNoEval: (row: Row) => boolean = () => false,
): DataTableColumn<Row> {
    const field = CHANCE_FIELD[id];
    const isMissing = (row: Row) =>
        id !== SimOutputColumn.FundedSurvive && hasNoEval(row);
    return {
        accessorFn: (row) => (isMissing(row) ? undefined : row.out[field]),
        cell: ({ row }) =>
            isMissing(row.original)
                ? t('column.noEval')
                : shareOfTrialsText(
                      format,
                      row.original.out,
                      row.original.out[field],
                  ),
        header: t(`column.${id}`),
        id,
        meta: {
            cardPriority:
                id === SimOutputColumn.EvalPass
                    ? DataTableCardPriority.Main
                    : undefined,
            kind: DataTableColumnKind.Number,
        },
        sortUndefined: 'last',
    };
}

export function measuredPassDays({
    daysToPassP50,
}: Pick<SimOutputs, 'daysToPassP50'>): number | undefined {
    return Number.isFinite(daysToPassP50) && daysToPassP50 > 0
        ? daysToPassP50
        : undefined;
}

export function netColumn<Row extends OutputRow>(
    { format, t }: ToolsText,
    id: NetColumn,
): DataTableColumn<Row> {
    const field = NET_FIELD[id];
    return {
        accessorFn: (row) => row.out[field],
        cell: ({ row }) => format.currency(row.original.out[field]),
        header: t(`column.${id}`),
        id,
        meta: {
            cardPriority:
                id === SimOutputColumn.MonthlyNet
                    ? DataTableCardPriority.Main
                    : undefined,
            kind: DataTableColumnKind.Number,
        },
    };
}

export function passDaysColumn<Row extends OutputRow>(
    { format, t }: ToolsText,
    hasNoEval: (row: Row) => boolean,
): DataTableColumn<Row> {
    return {
        accessorFn: (row) => measuredPassDays(row.out),
        cell: ({ row }) =>
            hasNoEval(row.original) ? (
                t('column.noEval')
            ) : (
                <ValueOrMissing
                    reason={t('missingReason.noPassDays')}
                    value={format.days(row.original.out.daysToPassP50)}
                />
            ),
        header: t('column.days'),
        id: SimOutputColumn.Days,
        meta: { kind: DataTableColumnKind.Number },
        sortUndefined: 'last',
    };
}

export function roiColumn<Row extends OutputRow>({
    format,
    t,
}: ToolsText): DataTableColumn<Row> {
    return {
        accessorFn: (row) => row.out.roiOnCost.value ?? undefined,
        cell: ({ row }) => (
            <ValueOrMissing
                reason={t('missingReason.noCostRoi')}
                value={format.optionalPercent(row.original.out.roiOnCost.value)}
            />
        ),
        header: t('column.roi'),
        id: SimOutputColumn.Roi,
        meta: { kind: DataTableColumnKind.Number },
        sortUndefined: 'last',
    };
}
