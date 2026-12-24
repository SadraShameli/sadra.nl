'use client';

import { ShieldAlert } from 'lucide-react';
import { lazy, useMemo } from 'react';

import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import { MissingValue } from '~/components/MissingValue';
import { NearViewport } from '~/components/NearViewport';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import { type SimInputs, type SimOutputs } from '~/lib/prop-calculator';
import {
    shareOfTrialsText,
    simInputsSizingIssue,
} from '~/lib/prop-calculator/simulator';

import { PlotPlaceholder } from './charts/PlotPlaceholder';
import { ComputationId } from './ComputationId';
import {
    buildStressScenarios,
    type StressScenarioKind,
} from './ruleStressScenarios';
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

const NEAR_PX = 300;

const RuleStressBarChartView = lazy(
    () => import('./charts/RuleStressBarChartView'),
);

export default function RuleStressTestPanel({
    baseInputs,
}: RuleStressTestPanelProperties) {
    const { format, t } = useText('propTools');
    const chartText = useText('propToolPages.chart');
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
                    baseline === null
                        ? undefined
                        : r.out.expectedMonthlyNet -
                          baseline.out.expectedMonthlyNet,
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
                    const pct = pctDelta(
                        row.original.out.expectedMonthlyNet,
                        baseline,
                    );
                    return pct === undefined ? (
                        <MissingValue reason={t('ruleStress.zeroBaseline')} />
                    ) : (
                        formatSignedPercent(format, pct)
                    );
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

    const scenarioCount = useMemo(
        () => buildStressScenarios(baseInputs.plan).length,
        [baseInputs.plan],
    );
    const placeholder = (
        <PlotPlaceholder yAxisLabel={chartText.t('axis.monthlyNet')} />
    );

    return (
        <div className="app-prop-calculator__rule-stress-test flex flex-col gap-4">
            {error === null ? (
                !pending && rows.length === 0 ? (
                    <EmptyState
                        description={t('ruleStress.emptyDescription')}
                        icon={ShieldAlert}
                        size={EmptyStateSize.Compact}
                        title={t('noDataTitle')}
                    />
                ) : (
                    <>
                        <NearViewport fallback={placeholder} margin={NEAR_PX}>
                            {rows.length === 0 ? (
                                placeholder
                            ) : (
                                <RuleStressBarChartView rows={chartRows} />
                            )}
                        </NearViewport>
                        <DataTable<ScenarioRow>
                            className="app-prop-calculator__rule-stress-table tabular-nums"
                            columns={columns}
                            data={rows}
                            isLoading={rows.length === 0}
                            kind={DataTableKind.Comparison}
                            rowId={(r) => r.kind}
                            skeletonRows={scenarioCount}
                        />
                    </>
                )
            ) : (
                <SimulationFailureNotice message={error} />
            )}
        </div>
    );
}

function buildCacheKey(inputs: Omit<SimInputs, 'riskPerTrade'>): string {
    return simInputsCacheKey(inputs);
}

function pctDelta(
    value: number,
    baseline: null | ScenarioRow,
): number | undefined {
    return !baseline || baseline.out.expectedMonthlyNet === 0
        ? undefined
        : (value - baseline.out.expectedMonthlyNet) /
              Math.abs(baseline.out.expectedMonthlyNet);
}
