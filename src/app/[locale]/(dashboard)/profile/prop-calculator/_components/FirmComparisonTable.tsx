'use client';

import { Building2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import { FilterToolbar } from '~/components/FilterToolbar';
import { InfoNote } from '~/components/InfoNote';
import { SampledText } from '~/components/SampledText';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import InfoPopover from '~/components/ui/info-popover';
import { useText } from '~/lib/i18n/useText';
import {
    dollars,
    type FirmId,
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
    netPerScreenHour,
    noPayoutProbabilityFromDistribution,
} from '~/lib/prop-calculator/economics';
import {
    shareOfFundedText,
    shareOfTrialsText,
    simInputsSizingIssue,
} from '~/lib/prop-calculator/simulator';

import { ComputationId } from './ComputationId';
import { FirmNotes } from './FirmNotes';
import { panelDescription } from './kpiDescriptions';
import {
    BatchLossCache,
    type PricedComparisonRow,
    rankComparison,
    type RankedComparison,
} from './objectiveRanking';
import { outputAt, runSimulation } from './runSimulation';
import {
    bestExpectedMonthlyNet,
    monthlyNetScoreText,
    scoreByExpectedMonthlyNet,
} from './scoring';
import {
    parseAccountsPerSession,
    parsePositiveNumber,
    parseTopLimit,
    type ScreenHourFilters,
    ScreenHourInputs,
    useScreenHourFilters,
} from './ScreenHourFilters';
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
import { ValueOrMissing } from './ValueOrMissing';

const DEBOUNCE_MS = 700;
const MAX_TRIALS = 500;

export interface ComparisonViewRequest {
    bankrollCents: null | number;
    isBankrollPending: boolean;
    objective: SizingObjective;
    seed: number;
}

export interface Row {
    firm: TradingFirm;
    out: SimOutputs;
    plan: Plan;
    score: number;
}

interface FirmComparisonTableProperties {
    activeFirmId: FirmId;
    bankrollCents?: null | number;
    baseInputs: Omit<SimInputs, 'plan'>;
    firms: readonly TradingFirm[];
    isBankrollPending?: boolean;
    objective?: SizingObjective;
    planOptIns: PlanOptIns;
    screenHourFilters?: ScreenHourFilters;
    targetAccountSize: number;
}

export function ComparisonRankingLabel({
    ranked,
}: {
    ranked: Pick<RankedComparison<unknown>, 'label'>;
}) {
    const t = useTranslations('propTools.comparison');
    return t('ranked', { objective: ranked.label });
}

export function ComparisonRankingNote({
    ranked,
}: {
    ranked: Pick<RankedComparison<unknown>, 'note'>;
}) {
    return ranked.note === null ? null : (
        <StatusRow title={ranked.note} tone={StatusTone.Warn} />
    );
}

export function ComparisonScreenHourToolbar({
    filters,
    idPrefix,
    label,
}: {
    filters: ScreenHourFilters;
    idPrefix: string;
    label: string;
}) {
    return (
        <FilterToolbar label={label}>
            <ScreenHourInputs idPrefix={idPrefix} {...filters} />
        </FilterToolbar>
    );
}

export default function FirmComparisonTable({
    activeFirmId,
    bankrollCents = null,
    baseInputs,
    firms,
    isBankrollPending = false,
    objective = SizingObjective.MonthlyNet,
    planOptIns,
    screenHourFilters,
    targetAccountSize,
}: FirmComparisonTableProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const pagesText = useText('propToolPages');
    const key = buildCacheKey(baseInputs, targetAccountSize, planOptIns);
    const candidates = useMemo(
        () =>
            firms.flatMap((firm) => {
                const plan = pickPlan(firm, targetAccountSize);
                return plan ? { firm, plan } : [];
            }),
        [firms, targetAccountSize],
    );
    const {
        error,
        pending,
        result: rows,
    } = useDebouncedComputation(
        ComputationId.FirmComparison,
        key,
        DEBOUNCE_MS,
        (signal) => {
            if (candidates.length === 0) return [];
            const trials = Math.min(MAX_TRIALS, baseInputs.trials);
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
                accessorFn: (r) => r.firm.displayName,
                cell: ({ row }) => {
                    const { firm } = row.original;
                    return (
                        <span className="flex items-center gap-1.5">
                            {firm.displayName}
                            {firm.notes.length > 0 && (
                                <InfoPopover title={firm.displayName}>
                                    <FirmNotes firm={firm} />
                                </InfoPopover>
                            )}
                        </span>
                    );
                },
                header: t('column.firm'),
                id: 'firm',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (r) => r.plan.label,
                cell: ({ row }) => (
                    <span className="text-muted-foreground">
                        {row.original.plan.label}
                    </span>
                ),
                header: t('column.plan'),
                id: 'plan',
                meta: {
                    pending: (index) => (
                        <SampledText>
                            {candidates[index]?.plan.label}
                        </SampledText>
                    ),
                },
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
                accessorFn: (r) => r.out.expectedTotalCost,
                cell: ({ row }) =>
                    format.currency(row.original.out.expectedTotalCost),
                header: t('comparison.cost'),
                id: 'cost',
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
                cell: ({ row }) =>
                    monthlyNetScoreText(toolsText, row.original.score),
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
                openInSimulator(row.firm, row.plan),
            ),
        ],
        [
            accountsPerSession,
            candidates,
            format,
            hasScreenHourInputs,
            hoursPerDay,
            openInSimulator,
            t,
            toolsText,
        ],
    );

    return (
        <div className="app-prop-calculator__firm-comparison flex flex-col gap-4">
            <InfoNote
                info={panelDescription(pagesText, 'firmComparison')}
                infoTitle={t('comparison.firmTitle')}
            >
                <ComparisonRankingLabel ranked={ranked} />
            </InfoNote>
            {screenHourFilters === undefined ? (
                <ComparisonScreenHourToolbar
                    filters={inputs}
                    idPrefix="firm-comparison"
                    label={t('comparison.firmFilters')}
                />
            ) : null}
            {!isFirstRun && rows.length === 0 ? null : (
                <p className="m-0 text-xs text-muted-foreground">
                    {shownRows.length < ranked.rows.length
                        ? t('comparison.firmClosestShown', {
                              shown: String(shownRows.length),
                              size: format.fixed(targetAccountSize / 1000, 0),
                              total: String(ranked.rows.length),
                          })
                        : t('comparison.firmClosest', {
                              size: format.fixed(targetAccountSize / 1000, 0),
                          })}
                </p>
            )}
            {error === null ? (
                <DataTable<Row>
                    className="app-prop-calculator__firm-comparison-table tabular-nums"
                    columns={columns}
                    data={shownRows}
                    emptyState={
                        <EmptyState
                            icon={Building2}
                            size={EmptyStateSize.Compact}
                            title={t('comparison.firmEmpty')}
                        />
                    }
                    isCurrentRow={(r) => r.firm.id === activeFirmId}
                    isLoading={isFirstRun}
                    kind={DataTableKind.Comparison}
                    rowId={(r) => r.firm.id}
                    skeletonRows={candidates.length}
                />
            ) : (
                <SimulationFailureNotice message={error} />
            )}
            {isFirstRun ? null : <ComparisonRankingNote ranked={ranked} />}
        </div>
    );
}

export function limitRows<Row>(
    rows: readonly Row[],
    limit: null | number,
): Row[] {
    return limit === null ? [...rows] : rows.slice(0, limit);
}

export function noPayoutColumn<Row extends { out: SimOutputs }>({
    format,
    t,
}: ToolsText): DataTableColumn<Row> {
    const valueOf = (row: Row): null | number =>
        noPayoutProbabilityFromDistribution(
            row.out.fundedPayoutCountDistribution,
        );
    return {
        accessorFn: (r) => valueOf(r) ?? undefined,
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
        id: 'noPayout',
        sortUndefined: 'last',
    };
}

export function screenHourColumn<Row extends { out: SimOutputs }>(
    { format, t }: ToolsText,
    hoursPerDay: number,
    accountsPerSession: number,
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
        accessorFn: (r) => valueOf(r) ?? undefined,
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
        id: 'netPerScreenHour',
        sortUndefined: 'last',
    };
}

export function useComparisonView<Row extends PricedComparisonRow>(
    rows: readonly Row[],
    request: ComparisonViewRequest,
    sharedFilters?: ScreenHourFilters,
) {
    const engineText = useText('propEngine');
    const { bankrollCents, isBankrollPending, objective, seed } = request;
    const ownFilters = useScreenHourFilters();
    const inputs = sharedFilters ?? ownFilters;
    const [batchLossCache] = useState(() => new BatchLossCache());
    const hoursPerDay = parsePositiveNumber(inputs.hoursPerDayInput);
    const accountsPerSession = parseAccountsPerSession(
        inputs.accountsPerSessionInput,
    );
    const hasScreenHourInputs =
        hoursPerDay !== null && accountsPerSession !== null;
    const ranked = useMemo(() => {
        const result = rankComparison(engineText, rows, {
            bankrollCents,
            batchLoss: (row, bankroll) =>
                batchLossCache.pricing(row.out, bankroll, seed),
            objective,
        });
        return isBankrollPending ? { ...result, note: null } : result;
    }, [
        bankrollCents,
        batchLossCache,
        engineText,
        isBankrollPending,
        objective,
        rows,
        seed,
    ]);
    const shownRows = limitRows(
        ranked.rows,
        hasScreenHourInputs ? parseTopLimit(inputs.topLimitInput) : null,
    );
    return {
        accountsPerSession,
        hasScreenHourInputs,
        hoursPerDay,
        inputs,
        ranked,
        shownRows,
    };
}

function buildCacheKey(
    inputs: Omit<SimInputs, 'plan'>,
    accountSize: number,
    optIns: PlanOptIns,
): string {
    return simInputsCacheKey(inputs, {
        extra: { accountSize, optIns },
        omit: [SimInputsKeyField.PlanId],
    });
}

function pickPlan(firm: TradingFirm, targetSize: number): null | Plan {
    const candidates = rankablePlans(firm.plans, false);
    const sameSize = candidates.filter((p) => p.accountSize === targetSize);
    if (sameSize.length > 0) {
        return sameSize.reduce<null | Plan>((best, p) => {
            if (!best) return p;
            return p.profitTarget < best.profitTarget ? p : best;
        }, null);
    }
    let closest: null | Plan = null;
    let closestDiff = Infinity;
    for (const p of candidates) {
        const diff = Math.abs(p.accountSize - targetSize);
        if (!(diff < closestDiff)) {
            continue;
        }

        closest = p;
        closestDiff = diff;
    }
    return closest;
}
