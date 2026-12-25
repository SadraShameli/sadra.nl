import { type ReactNode } from 'react';

import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import {
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
} from '~/components/ui/data-table';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { dollars, type Plan, type SimOutputs } from '~/lib/prop-calculator';
import {
    netPerScreenHour,
    noPayoutProbabilityFromDistribution,
} from '~/lib/prop-calculator/economics';
import { shareOfFundedText } from '~/lib/prop-calculator/simulator';

import {
    chanceColumn,
    netColumn,
    passDaysColumn,
    roiColumn,
    SimOutputColumn,
} from './simOutputColumns';
import { type ToolsText } from './ToolsText';
import { ValueOrMissing } from './ValueOrMissing';

export interface ComparisonRow {
    readonly isBest: boolean;
    readonly out: SimOutputs;
    readonly plan: Plan;
}

export interface ScreenTime {
    readonly accountsPerSession: number;
    readonly hoursPerDay: number;
}

const SCREEN_HOUR_COLUMN = 'netPerScreenHour';

export const COMPARISON_HIDDEN_COLUMNS = {
    [SimOutputColumn.NoPayout]: false,
} as const;

export function comparisonFigureColumns<Row extends ComparisonRow>(
    toolsText: ToolsText,
    screenTime: null | ScreenTime,
): DataTableColumn<Row>[] {
    const { format, t } = toolsText;
    return [
        netColumn<Row>(toolsText, SimOutputColumn.MonthlyNet),
        ...(screenTime === null
            ? []
            : [screenHourColumn<Row>(toolsText, screenTime)]),
        netColumn<Row>(toolsText, SimOutputColumn.CycleNet),
        chanceColumn<Row>(toolsText, SimOutputColumn.EvalPass, hasNoEval),
        chanceColumn<Row>(toolsText, SimOutputColumn.FundedSurvive),
        passDaysColumn<Row>(toolsText, hasNoEval),
        {
            accessorFn: (row) => row.out.expectedTotalCost,
            cell: ({ row }) =>
                format.currency(row.original.out.expectedTotalCost),
            header: t('column.cost'),
            id: 'cost',
            meta: {
                cardPriority: DataTableCardPriority.Main,
                kind: DataTableColumnKind.Number,
            },
        },
        roiColumn<Row>(toolsText),
        noPayoutColumn<Row>(toolsText),
    ];
}

export function ComparisonName({
    children,
    isBest,
    name,
    onOpen,
    toolsText: { t },
}: {
    readonly children?: ReactNode;
    readonly isBest: boolean;
    readonly name: ReactNode;
    readonly onOpen: () => void;
    readonly toolsText: ToolsText;
}) {
    return (
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        className="h-auto justify-start p-0 text-left font-medium whitespace-normal text-ink max-md:h-auto"
                        data-row-open
                        onClick={onOpen}
                        type="button"
                        variant="link"
                    >
                        {name}
                    </Button>
                </TooltipTrigger>
                <TooltipContent>{t('openInSimulator')}</TooltipContent>
            </Tooltip>
            {children}
            {isBest && <Badge>{t('comparison.best')}</Badge>}
        </span>
    );
}

function hasNoEval({ plan }: ComparisonRow): boolean {
    return plan.isInstantFunded;
}

function noPayoutColumn<Row extends ComparisonRow>({
    format,
    t,
}: ToolsText): DataTableColumn<Row> {
    const valueOf = (row: Row): null | number =>
        noPayoutProbabilityFromDistribution(
            row.out.fundedPayoutCountDistribution,
        );
    return {
        accessorFn: (row) => valueOf(row) ?? undefined,
        cell: ({ row }) => {
            const value = valueOf(row.original);
            return (
                <ValueOrMissing
                    reason={t('missingReason.noFundedAccount')}
                    value={
                        value === null
                            ? null
                            : shareOfFundedText(format, row.original.out, value)
                    }
                />
            );
        },
        header: t('column.noPayout'),
        id: SimOutputColumn.NoPayout,
        meta: { kind: DataTableColumnKind.Number },
        sortUndefined: 'last',
    };
}

function screenHourColumn<Row extends ComparisonRow>(
    { format, t }: ToolsText,
    { accountsPerSession, hoursPerDay }: ScreenTime,
): DataTableColumn<Row> {
    const valueOf = (row: Row): null | number => {
        const estimate = netPerScreenHour({
            accountsPerSession,
            expectedMonthlyNet: dollars(row.out.expectedMonthlyNet),
            sessionHoursPerDay: hoursPerDay,
        }).value;
        return estimate === null ? null : estimate.value;
    };
    return {
        accessorFn: (row) => valueOf(row) ?? undefined,
        cell: ({ row }) => {
            const value = valueOf(row.original);
            return (
                <ValueOrMissing
                    reason={t('missingReason.noScreenHour')}
                    value={value === null ? null : format.currency(value)}
                />
            );
        },
        header: t('column.netPerScreenHour'),
        id: SCREEN_HOUR_COLUMN,
        meta: {
            cardPriority: DataTableCardPriority.Main,
            kind: DataTableColumnKind.Number,
        },
        sortUndefined: 'last',
    };
}
