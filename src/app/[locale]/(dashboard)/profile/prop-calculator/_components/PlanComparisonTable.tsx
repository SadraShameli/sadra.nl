'use client';

import { Layers } from 'lucide-react';
import { useMemo } from 'react';

import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import { InfoNote } from '~/components/InfoNote';
import { SampledText } from '~/components/SampledText';
import { Badge } from '~/components/ui/badge';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import {
    type Plan,
    type PlanOptIns,
    rankablePlans,
    type SimInputs,
    type SimOutputs,
    type TradingFirm,
    withPlanOptIns,
} from '~/lib/prop-calculator';
import { SizingObjective } from '~/lib/prop-calculator/advisor';
import {
    shareOfTrialsText,
    simInputsSizingIssue,
} from '~/lib/prop-calculator/simulator';

import { PendingCaptionedFigure } from './CaptionedFigure';
import { ComputationId } from './ComputationId';
import {
    ComparisonRankingLabel,
    ComparisonRankingNote,
    ComparisonScreenHourToolbar,
    noPayoutColumn,
    screenHourColumn,
    useComparisonView,
} from './FirmComparisonTable';
import { planComparisonDescription } from './kpiDescriptions';
import { ptddBenchScale } from './ptddBench';
import { formatPtdd, planPtdd, ptddBench } from './ptddBench';
import { outputAt, runSimulation } from './runSimulation';
import {
    bestExpectedMonthlyNet,
    monthlyNetScoreText,
    scoreByExpectedMonthlyNet,
} from './scoring';
import { type ScreenHourFilters } from './ScreenHourFilters';
import { simInputsCacheKey, SimInputsKeyField } from './simInputsCacheKey';
import { passDaysColumn, roiColumn } from './simOutputColumns';
import { SimulationFailureNotice } from './SimulationFailureNotice';
import { useSectionComputing } from './ToolSection';
import { type ToolsText } from './ToolsText';
import { useDebouncedComputation } from './useDebouncedSimulation';
import {
    openInSimulatorColumn,
    useOpenInSimulator,
} from './useOpenInSimulator';

const DEBOUNCE_MS = 600;
const MAX_TRIALS = 500;

export interface Row {
    isBest: boolean;
    out: SimOutputs;
    plan: Plan;
    ptdd: number;
    score: number;
}

interface PlanComparisonTableProperties {
    activePlan: Plan;
    bankrollCents?: null | number;
    baseInputs: Omit<SimInputs, 'plan'>;
    firm: TradingFirm;
    isBankrollPending?: boolean;
    objective?: SizingObjective;
    planOptIns: PlanOptIns;
    screenHourFilters?: ScreenHourFilters;
}

export default function PlanComparisonTable({
    activePlan,
    bankrollCents = null,
    baseInputs,
    firm,
    isBankrollPending = false,
    objective = SizingObjective.MonthlyNet,
    planOptIns,
    screenHourFilters,
}: PlanComparisonTableProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const pagesText = useText('propToolPages');
    const key = buildCacheKey(baseInputs, firm.id, planOptIns);
    const comparedPlans = useMemo(
        () => rankablePlans(firm.plans, false),
        [firm.plans],
    );
    const {
        error,
        pending,
        result: rows,
    } = useDebouncedComputation(
        ComputationId.PlanComparison,
        key,
        DEBOUNCE_MS,
        (signal) => {
            const trials = Math.min(MAX_TRIALS, baseInputs.trials);
            const candidates = comparedPlans.map((plan) => ({
                plan,
                ptdd: planPtdd(plan),
            }));
            if (candidates.length === 0) return [];
            return runSimulation(
                signal,
                'batch',
                candidates.map(({ plan }) =>
                    packInputs({
                        ...baseInputs,
                        plan: withPlanOptIns(plan, planOptIns),
                        trials,
                    }),
                ),
                (outputs) => {
                    const partial = candidates.map((candidate, index) => ({
                        ...candidate,
                        out: outputAt(outputs, index),
                    }));
                    const bestNet = bestExpectedMonthlyNet(partial);
                    return partial.map((r) => ({
                        ...r,
                        isBest:
                            r.out.expectedMonthlyNet === bestNet &&
                            bestNet > -Infinity,
                        score: scoreByExpectedMonthlyNet(
                            r.out.expectedMonthlyNet,
                            bestNet,
                        ),
                    }));
                },
            );
        },
        [],
        simInputsSizingIssue(baseInputs),
    );

    const openInSimulator = useOpenInSimulator(planOptIns);
    useSectionComputing(pending);
    const isFirstRun = pending && rows.length === 0;

    const {
        accountsPerSession,
        hasScreenHourInputs,
        hoursPerDay,
        inputs,
        ranked,
        shownRows,
    } = useComparisonView(
        rows,
        {
            bankrollCents,
            isBankrollPending,
            objective,
            seed: baseInputs.seed,
        },
        screenHourFilters,
    );

    const columns = useMemo<DataTableColumn<Row>[]>(
        () => [
            {
                accessorFn: (r) => r.plan.label,
                cell: ({ row }) => row.original.plan.label,
                header: t('column.plan'),
                id: 'plan',
                meta: {
                    isRowHeader: true,
                    pending: (index) => (
                        <SampledText>{comparedPlans[index]?.label}</SampledText>
                    ),
                },
            },
            {
                accessorFn: (r) => r.ptdd,
                cell: ({ row }) => (
                    <span className="flex flex-col">
                        <span className="font-mono">
                            {formatPtdd(format, row.original.ptdd)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                            {t(`ptddBench.${ptddBench(row.original.ptdd)}`)}
                        </span>
                    </span>
                ),
                header: t('planStats.ptdd'),
                id: 'ptdd',
                meta: { pending: PendingCaptionedFigure },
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
            passDaysColumn<Row>(toolsText),
            {
                accessorFn: (r) => r.out.expectedGrossSpend,
                cell: ({ row }) =>
                    format.currency(row.original.out.expectedGrossSpend),
                header: t('comparison.expectedSpend'),
                id: 'spend',
            },
            {
                accessorFn: (r) => r.out.expectedMonthlyNet,
                cell: ({ row }) =>
                    format.currency(row.original.out.expectedMonthlyNet),
                header: t('column.monthlyNet'),
                id: 'monthlyNet',
            },
            {
                accessorFn: (r) => r.out.expectedNet,
                cell: ({ row }) =>
                    format.currency(row.original.out.expectedNet),
                header: t('column.cycleNet'),
                id: 'cycleNet',
            },
            roiColumn<Row>(toolsText),
            {
                accessorFn: (r) => r.score,
                cell: ({ row }) => {
                    const isActive = row.original.plan === activePlan;
                    return (
                        <span className="flex items-center gap-1.5">
                            {monthlyNetScoreText(toolsText, row.original.score)}
                            {row.original.isBest && !isActive && (
                                <Badge>{t('comparison.best')}</Badge>
                            )}
                        </span>
                    );
                },
                header: t('column.monthlyNetScore'),
                id: 'score',
            },
            noPayoutColumn<Row>(toolsText),
            ...(hasScreenHourInputs && hoursPerDay && accountsPerSession
                ? [
                      screenHourColumn<Row>(
                          toolsText,
                          hoursPerDay,
                          accountsPerSession,
                      ),
                  ]
                : []),
            openInSimulatorColumn<Row>(toolsText, (row) =>
                openInSimulator(firm, row.plan),
            ),
        ],
        [
            accountsPerSession,
            activePlan,
            comparedPlans,
            firm,
            format,
            hasScreenHourInputs,
            hoursPerDay,
            openInSimulator,
            t,
            toolsText,
        ],
    );

    return (
        <div className="app-prop-calculator__plan-comparison flex flex-col gap-4">
            <InfoNote
                info={planComparisonDescription(
                    pagesText,
                    ptddBenchScale(toolsText),
                )}
                infoTitle={t('comparison.planTitle')}
            >
                <ComparisonRankingLabel ranked={ranked} />
            </InfoNote>
            {screenHourFilters === undefined ? (
                <ComparisonScreenHourToolbar
                    filters={inputs}
                    idPrefix="plan-comparison"
                    label={t('comparison.planFilters')}
                />
            ) : null}
            {!isFirstRun && rows.length === 0 ? null : (
                <p className="m-0 text-xs text-muted-foreground">
                    {isFirstRun
                        ? planCountText(
                              toolsText,
                              comparedPlans.length,
                              comparedPlans.length,
                          )
                        : planCountText(
                              toolsText,
                              shownRows.length,
                              rows.length,
                          )}
                </p>
            )}
            {error === null ? (
                <DataTable<Row>
                    className="app-prop-calculator__plan-comparison-table tabular-nums"
                    columns={columns}
                    data={shownRows}
                    emptyState={
                        <EmptyState
                            icon={Layers}
                            size={EmptyStateSize.Compact}
                            title={t('comparison.planEmpty')}
                        />
                    }
                    isCurrentRow={(r) => r.plan === activePlan}
                    isLoading={isFirstRun}
                    kind={DataTableKind.Comparison}
                    rowId={(r) => JSON.stringify(r.plan.id)}
                    skeletonRows={comparedPlans.length}
                />
            ) : (
                <SimulationFailureNotice message={error} />
            )}
            {isFirstRun ? null : <ComparisonRankingNote ranked={ranked} />}
        </div>
    );
}

function buildCacheKey(
    inputs: Omit<SimInputs, 'plan'>,
    firmId: string,
    optIns: PlanOptIns,
): string {
    return simInputsCacheKey(inputs, {
        extra: { firmId, optIns },
        omit: [SimInputsKeyField.PlanId],
    });
}

function planCountText({ t }: ToolsText, shown: number, total: number): string {
    return shown < total
        ? t('comparison.planCountShown', { shown: String(shown), total })
        : t('comparison.planCount', { total });
}
