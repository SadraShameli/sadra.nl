'use client';

import { ShieldAlert } from 'lucide-react';
import { useMemo } from 'react';

import { packInputs } from '~/app/[locale]/(dashboard)/prop-calculator/_workers/simulationInputs';
import { ChartSkeleton } from '~/components/ChartSkeleton';
import { MissingValue } from '~/components/MissingValue';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { Skeleton } from '~/components/ui/skeleton';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import { type SimInputs, type SimOutputs } from '~/lib/prop-calculator';
import {
    shareOfTrialsText,
    simInputsSizingIssue,
} from '~/lib/prop-calculator/simulator';

import RuleStressBarChartView from './charts/RuleStressBarChartView';
import { ComputationId } from './ComputationId';
import { type StressScenarioKind } from './ruleStressScenarios';
import { runSimulation } from './runSimulation';
import { formatSignedPercent } from './signedPercent';
import { simInputsCacheKey } from './simInputsCacheKey';
import { SimulationFailureNotice } from './SimulationFailureNotice';
import { useSectionComputing } from './ToolSection';
import { useDebouncedComputation } from './useDebouncedSimulation';

export interface ScenarioRow {
    isNoOp: boolean;
    kind: StressScenarioKind;
    out: SimOutputs;
}

interface RuleStressTestPanelProperties {
    baseInputs: SimInputs;
}

const MAX_TRIALS = 500;

const DEBOUNCE_MS = 500;

export default function RuleStressTestPanel({
    baseInputs,
}: RuleStressTestPanelProperties) {
    const { format, t } = useText('propTools');
    const key = buildCacheKey(baseInputs);
    const {
        error,
        pending,
        result: rows,
    } = useDebouncedComputation(
        ComputationId.RuleStress,
        key,
        DEBOUNCE_MS,
        (signal) => {
            const trials = Math.min(MAX_TRIALS, baseInputs.trials);
            return runSimulation(
                signal,
                'stress',
                packInputs({ ...baseInputs, trials }),
            );
        },
        [],
        simInputsSizingIssue(baseInputs),
    );

    useSectionComputing(pending);
    const baseline = rows[0] ?? null;

    const chartRows = useMemo(
        () =>
            rows.map((r) => ({
                label: t(`ruleStress.scenario.${r.kind}`),
                monthlyNet: r.out.expectedMonthlyNet,
            })),
        [rows, t],
    );

    const columns = useMemo<DataTableColumn<ScenarioRow>[]>(
        () => [
            {
                accessorFn: (r) => t(`ruleStress.scenario.${r.kind}`),
                cell: ({ row }) => (
                    <div className="flex flex-col">
                        <span className="font-medium text-foreground">
                            {t(`ruleStress.scenario.${row.original.kind}`)}
                        </span>
                        {row.original.isNoOp && (
                            <WarningNote className="text-xs">
                                {t('ruleStress.noDailyLossLimit')}
                            </WarningNote>
                        )}
                    </div>
                ),
                header: t('column.scenario'),
                id: 'scenario',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (r) => r.out.expectedMonthlyNet,
                cell: ({ row }) =>
                    format.currency(row.original.out.expectedMonthlyNet),
                header: t('column.monthlyNet'),
                id: 'monthlyNet',
            },
            {
                accessorFn: (r) =>
                    r.out.expectedMonthlyNet -
                    (baseline?.out.expectedMonthlyNet ?? 0),
                cell: ({ row }) => {
                    if (!baseline)
                        return (
                            <MissingValue
                                reason={t('missingReason.baselineRun')}
                            />
                        );
                    const delta =
                        row.original.out.expectedMonthlyNet -
                        baseline.out.expectedMonthlyNet;
                    return `${delta > 0 ? '+' : ''}${format.currency(delta)}`;
                },
                header: t('ruleStress.deltaDollars'),
                id: 'deltaDollars',
            },
            {
                accessorFn: (r) => pctDelta(r.out.expectedMonthlyNet, baseline),
                cell: ({ row }) => {
                    if (!baseline || baseline.out.expectedMonthlyNet === 0) {
                        return (
                            <MissingValue
                                reason={t('ruleStress.zeroBaseline')}
                            />
                        );
                    }
                    const pct = pctDelta(
                        row.original.out.expectedMonthlyNet,
                        baseline,
                    );
                    return formatSignedPercent(format, pct);
                },
                header: t('ruleStress.deltaPercent'),
                id: 'deltaPercent',
            },
            {
                accessorFn: (r) => r.out.evalPassProbability,
                cell: ({ row }) =>
                    shareOfTrialsText(
                        format,
                        row.original.out,
                        row.original.out.evalPassProbability,
                    ),
                header: t('column.evalPass'),
                id: 'evalPass',
            },
            {
                accessorFn: (r) => r.out.fundedSurvivalProbability,
                cell: ({ row }) =>
                    shareOfTrialsText(
                        format,
                        row.original.out,
                        row.original.out.fundedSurvivalProbability,
                    ),
                header: t('column.fundedSurvive'),
                id: 'fundedSurvive',
            },
            {
                accessorFn: (r) => r.out.bustProbability,
                cell: ({ row }) =>
                    shareOfTrialsText(
                        format,
                        row.original.out,
                        row.original.out.bustProbability,
                    ),
                header: t('column.bust'),
                id: 'bust',
            },
        ],
        [baseline, format, t],
    );

    return (
        <div className="app-prop-calculator__rule-stress-test flex flex-col gap-4">
            {rows.length === 0 ? (
                error === null ? (
                    pending ? (
                        <div className="flex flex-col gap-4">
                            <ChartSkeleton />
                            <Skeleton className="h-40 w-full rounded-md" />
                        </div>
                    ) : (
                        <EmptyState
                            description={t('ruleStress.emptyDescription')}
                            icon={ShieldAlert}
                            size={EmptyStateSize.Compact}
                            title={t('noDataTitle')}
                        />
                    )
                ) : (
                    <SimulationFailureNotice message={error} />
                )
            ) : (
                <div className="flex flex-col gap-4">
                    <RuleStressBarChartView rows={chartRows} />
                    <DataTable<ScenarioRow>
                        className="app-prop-calculator__rule-stress-table text-xs tabular-nums"
                        columns={columns}
                        data={rows}
                        kind={DataTableKind.Comparison}
                        rowId={(r) => r.kind}
                    />
                </div>
            )}
        </div>
    );
}

function buildCacheKey(inputs: Omit<SimInputs, 'riskPerTrade'>): string {
    return simInputsCacheKey(inputs);
}

function pctDelta(value: number, baseline: null | ScenarioRow): number {
    return !baseline || baseline.out.expectedMonthlyNet === 0
        ? 0
        : (value - baseline.out.expectedMonthlyNet) /
              Math.abs(baseline.out.expectedMonthlyNet);
}
