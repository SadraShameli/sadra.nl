'use client';

import { ShieldAlert } from 'lucide-react';
import { lazy, useMemo } from 'react';

import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import { MissingValue } from '~/components/MissingValue';
import { NearViewport } from '~/components/NearViewport';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';
import { type SimInputs, type SimOutputs } from '~/lib/prop-calculator';
import { simInputsSizingIssue } from '~/lib/prop-calculator/simulator';

import { PlotPlaceholder } from './charts/PlotPlaceholder';
import { ComputationId } from './ComputationId';
import { PRINT_READY_AFTER_MS } from './printReady';
import {
    buildStressScenarios,
    type StressScenarioKind,
} from './ruleStressScenarios';
import { runSimulation } from './runSimulation';
import { simInputsCacheKey } from './simInputsCacheKey';
import { chanceColumn, netColumn, SimOutputColumn } from './simOutputColumns';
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

const DEBOUNCE_MS = 500;
const DELTA_PERCENT_COLUMN = 'deltaPercent';
const HIDDEN_COLUMNS = { [DELTA_PERCENT_COLUMN]: false };

const NEAR_PX = 300;

const RuleStressBarChartView = lazy(
    () => import('./charts/RuleStressBarChartView'),
);

export default function RuleStressTestPanel({
    baseInputs,
}: RuleStressTestPanelProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const chartText = useText('propToolPages.chart');
    const hasEval = !baseInputs.plan.isInstantFunded;
    const key = buildCacheKey(baseInputs);
    const {
        error,
        pending,
        result: rows,
    } = useDebouncedComputation(
        ComputationId.RuleStress,
        key,
        DEBOUNCE_MS,
        (signal) => runSimulation(signal, 'stress', packInputs(baseInputs)),
        [],
        simInputsSizingIssue(baseInputs),
    );

    useSectionComputing(pending);
    const baseline = rows[0] ?? null;

    const chartRows = useMemo(
        () =>
            baseline === null
                ? []
                : rows
                      .filter((row) => row !== baseline && !row.isNoOp)
                      .map((row) => ({
                          difference:
                              Math.round(row.out.expectedMonthlyNet) -
                              Math.round(baseline.out.expectedMonthlyNet),
                          label: t(`ruleStress.scenario.${row.kind}`),
                      })),
        [baseline, rows, t],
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
                            <span className="text-xs font-normal text-muted-foreground">
                                {t('ruleStress.noDailyLossLimit')}
                            </span>
                        )}
                    </div>
                ),
                header: t('column.scenario'),
                id: 'scenario',
                meta: { isLongText: true, isRowHeader: true },
            },
            netColumn<ScenarioRow>(toolsText, SimOutputColumn.MonthlyNet),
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
                        Math.round(row.original.out.expectedMonthlyNet) -
                        Math.round(baseline.out.expectedMonthlyNet);
                    return format.signedCurrency(delta);
                },
                header: t('ruleStress.deltaDollars'),
                id: 'deltaDollars',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Number,
                },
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
                        format.signedPercent(pct)
                    );
                },
                header: t('ruleStress.deltaPercent'),
                id: DELTA_PERCENT_COLUMN,
                meta: { kind: DataTableColumnKind.Number },
            },
            ...(hasEval
                ? [
                      chanceColumn<ScenarioRow>(
                          toolsText,
                          SimOutputColumn.EvalPass,
                      ),
                  ]
                : []),
            chanceColumn<ScenarioRow>(toolsText, SimOutputColumn.FundedSurvive),
            ...(hasEval
                ? [chanceColumn<ScenarioRow>(toolsText, SimOutputColumn.Bust)]
                : []),
        ],
        [baseline, format, hasEval, t, toolsText],
    );

    const scenarioCount = useMemo(
        () => buildStressScenarios(baseInputs.plan).length,
        [baseInputs.plan],
    );
    const placeholder = (
        <PlotPlaceholder xAxisLabel={chartText.t('axis.netDifference')} />
    );

    return (
        <>
            {error === null ? (
                !pending && rows.length === 0 ? (
                    <ChartEmpty
                        description={t('ruleStress.emptyDescription')}
                        icon={ShieldAlert}
                        title={t('noDataTitle')}
                    />
                ) : (
                    <div className="flex flex-col gap-6">
                        <NearViewport
                            fallback={placeholder}
                            idleAfterMs={PRINT_READY_AFTER_MS}
                            margin={NEAR_PX}
                        >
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
                            hasColumnsMenu
                            initialColumnVisibility={HIDDEN_COLUMNS}
                            isLoading={rows.length === 0}
                            kind={DataTableKind.Comparison}
                            rowId={(r) => r.kind}
                            skeletonRows={scenarioCount}
                        />
                    </div>
                )
            ) : (
                <SimulationFailureNotice message={error} />
            )}
        </>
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
