'use client';

import { Target } from 'lucide-react';
import { useMemo, useRef } from 'react';

import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { InfoNote } from '~/components/InfoNote';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useText } from '~/lib/i18n/useText';
import {
    type Dollars,
    type Plan,
    type SimInputs,
    type SimOutputs,
} from '~/lib/prop-calculator';
import {
    type BankrollRiskFigures,
    LOSS_RISK_DRAWS,
} from '~/lib/prop-calculator/economics';
import { shareOfTrialsText } from '~/lib/prop-calculator/simulator';

import {
    AppliedEvalLadderNotice,
    EvalLadderScope,
} from './AppliedEvalLadderNotice';
import { RulebookSourceNotice } from './bankroll/RulebookSourceNotice';
import { useBankrollVariant } from './bankroll/useBankrollVariant';
import { useCalculatorInputs } from './CalculatorProvider';
import { ComputationId } from './ComputationId';
import { panelDescription } from './kpiDescriptions';
import { CalculatorObjectiveChip } from './ObjectiveChip';
import {
    documentedSizingHeadline,
    riskRowFigures,
    riskTableObjective,
    starredRows,
} from './objectiveRanking';
import { riskPercentToDollars } from './riskConversion';
import { runSimulation } from './runSimulation';
import { simInputsCacheKey, SimInputsKeyField } from './simInputsCacheKey';
import { passDaysColumn, roiColumn } from './simOutputColumns';
import { partitionBySizing } from './simulationFailure';
import { SimulationFailureNotice } from './SimulationFailureNotice';
import { useSectionComputing } from './ToolSection';
import { type ToolsText } from './ToolsText';
import { useDebouncedComputation } from './useDebouncedSimulation';
import { ValueOrMissing } from './ValueOrMissing';

const RISK_LEVELS = [0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 5] as const;
const DEBOUNCE_MS = 500;
const MAX_TRIALS = 500;

export interface Row {
    accountSize: number;
    bankroll: BankrollRiskFigures | null;
    out: SimOutputs;
    riskPct: number;
}

interface OptimalRiskTableProperties {
    bankroll?: Dollars | null;
    baseInputs: Omit<SimInputs, 'riskPerTrade'>;
    currentRiskPercent: number;
    isBankrollPending?: boolean;
    plan: Plan;
}

export default function OptimalRiskTable({
    bankroll = null,
    baseInputs,
    currentRiskPercent,
    isBankrollPending = false,
    plan,
}: OptimalRiskTableProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const pagesText = useText('propToolPages');
    const engineText = useText('propEngine');
    const { state } = useCalculatorInputs();
    const { rulebook, rulebookSource } = useBankrollVariant();
    const objectiveView = riskTableObjective(
        toolsText,
        engineText,
        state.objective,
    );
    const key = buildCacheKey(baseInputs, bankroll);
    const accountSize = plan.accountSize;
    const levels = partitionBySizing(RISK_LEVELS, (riskPct) => ({
        ...baseInputs,
        riskPerTrade: riskPercentToDollars(riskPct, accountSize),
    }));
    const {
        error,
        pending,
        result: rows,
    } = useDebouncedComputation(
        ComputationId.OptimalRisk,
        key,
        DEBOUNCE_MS,
        (signal) => {
            const trials = Math.min(MAX_TRIALS, baseInputs.trials);
            return runSimulation(signal, 'optimal', {
                accountSize,
                bankroll,
                levels: levels.accepted.map((riskPct) => ({
                    input: packInputs({
                        ...baseInputs,
                        evalDayPolicy: undefined,
                        riskPerTrade: riskPercentToDollars(
                            riskPct,
                            accountSize,
                        ),
                        trials,
                    }),
                    riskPct,
                })),
            });
        },
        [],
    );

    const cardReference = useRef<HTMLDivElement>(null);
    useSectionComputing(pending);
    const isFirstRun = pending && rows.length === 0;
    const engineOptimumText = (percent: string) =>
        t('optimalRisk.engineOptimum', {
            objective: engineText.t(
                `advisor.objective.label.${objectiveView.effective}`,
            ),
            percent,
        });

    const starred = useMemo(
        () =>
            starredRows(rows, objectiveView.effective, (row) =>
                riskRowFigures(row.out),
            ),
        [objectiveView.effective, rows],
    );
    const bestRow = useMemo(
        () => rows.find((r) => starred.has(r)) ?? null,
        [rows, starred],
    );

    const closestRiskPct = nearestRisk(currentRiskPercent);
    const hasBankrollColumns =
        bankroll !== null || (isBankrollPending && isFirstRun);

    const columns = useMemo<DataTableColumn<Row>[]>(
        () => [
            {
                accessorFn: (r) => r.riskPct,
                cell: ({ row }) => (
                    <>
                        {format.currency(
                            (row.original.accountSize * row.original.riskPct) /
                                100,
                        )}
                        <span className="ml-1 text-muted-foreground">
                            ({format.exact(row.original.riskPct)}%)
                        </span>
                        {starred.has(row.original) &&
                            row.original.riskPct !== closestRiskPct && (
                                <span className="ml-1">★</span>
                            )}
                    </>
                ),
                header: t('optimalRisk.risk'),
                id: 'risk',
                meta: { isRowHeader: true },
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
            passDaysColumn<Row>(toolsText, t('column.daysP50')),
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
            ...(hasBankrollColumns ? bankrollColumns(toolsText) : []),
            roiColumn<Row>(toolsText),
            {
                accessorFn: (r) => r.out.maxLosingStreakP95,
                cell: ({ row }) =>
                    format.streak(row.original.out.maxLosingStreakP95),
                header: t('optimalRisk.streak'),
                id: 'streak',
            },
        ],
        [closestRiskPct, format, hasBankrollColumns, starred, t, toolsText],
    );

    return (
        <div
            className="app-prop-calculator__optimal-risk flex flex-col gap-4 outline-none"
            ref={cardReference}
            tabIndex={-1}
        >
            <InfoNote
                info={
                    <>
                        <p>{panelDescription(pagesText, 'optimalRiskSweep')}</p>
                        <p>{t('objective.engineOptimum')}</p>
                        {bankroll !== null && (
                            <p>
                                {t('optimalRisk.bankrollInfo', {
                                    bankroll: format.currency(bankroll),
                                })}
                            </p>
                        )}
                    </>
                }
                infoTitle={t('optimalRisk.title')}
            >
                {documentedSizingHeadline(
                    toolsText,
                    pagesText,
                    rulebook,
                    rulebookSource,
                )}
            </InfoNote>
            <RulebookSourceNotice source={rulebookSource} />
            <CalculatorObjectiveChip />
            {bestRow === null && !isFirstRun ? null : (
                <p className="m-0 text-xs text-muted-foreground">
                    {bestRow === null ? (
                        <PendingSentence write={engineOptimumText} />
                    ) : (
                        engineOptimumText(
                            format.percent(bestRow.riskPct / 100, 2),
                        )
                    )}
                </p>
            )}
            <AppliedEvalLadderNotice
                onCleared={() => cardReference.current?.focus()}
                scope={EvalLadderScope.NotUsedHere}
            />
            <SimulationFailureNotice
                message={describeRefusedLevels(
                    toolsText,
                    levels.refused.map((refusal) => refusal.item),
                )}
            />
            <SimulationFailureNotice message={error} />
            <DataTable<Row>
                className="app-prop-calculator__optimal-risk-table tabular-nums"
                columns={columns}
                data={rows}
                emptyState={
                    <EmptyState
                        description={t('optimalRisk.emptyDescription')}
                        icon={Target}
                        size={EmptyStateSize.Compact}
                        title={t('noDataTitle')}
                    />
                }
                initialSorting={[{ desc: false, id: 'risk' }]}
                isCurrentRow={(r) => r.riskPct === closestRiskPct}
                isLoading={isFirstRun}
                kind={DataTableKind.Comparison}
                rowId={(r) => String(r.riskPct)}
                skeletonRows={levels.accepted.length}
            />
        </div>
    );
}

function bankrollColumns({ format, t }: ToolsText): DataTableColumn<Row>[] {
    return [
        {
            accessorFn: (r) => r.bankroll?.noPayoutProbability ?? undefined,
            cell: ({ row }) => (
                <ValueOrMissing
                    reason={t('missingReason.bankroll')}
                    value={optionalShareText(
                        format,
                        row.original.bankroll?.noPayoutProbability ?? null,
                        row.original.bankroll?.noPayoutTrials ?? null,
                    )}
                />
            ),
            header: t('column.noPayout'),
            id: 'noPayout',
            sortUndefined: 'last',
        },
        {
            accessorFn: (r) => r.bankroll?.lossProbability ?? undefined,
            cell: ({ row }) => (
                <ValueOrMissing
                    reason={t('missingReason.bankroll')}
                    value={optionalShareText(
                        format,
                        row.original.bankroll?.lossProbability ?? null,
                        LOSS_RISK_DRAWS,
                    )}
                />
            ),
            header: t('optimalRisk.batchLoss'),
            id: 'batchLoss',
            sortUndefined: 'last',
        },
    ];
}

function buildCacheKey(
    inputs: Omit<SimInputs, 'riskPerTrade'>,
    bankroll: Dollars | null,
): string {
    return `${simInputsCacheKey(inputs, {
        omit: [SimInputsKeyField.EvalDayPolicy, SimInputsKeyField.RiskPerTrade],
    })}|bankroll=${bankroll?.toString() ?? ''}`;
}

function describeRefusedLevels(
    { format, t }: ToolsText,
    riskPercents: readonly number[],
): null | string {
    if (riskPercents.length === 0) return null;
    const levels = riskPercents
        .map((riskPct) => `${format.exact(riskPct)}%`)
        .join(', ');
    return t('optimalRisk.refused', { levels });
}

function nearestRisk(target: number): number {
    return RISK_LEVELS.reduce((best, v) =>
        Math.abs(v - target) < Math.abs(best - target) ? v : best,
    );
}

function optionalShareText(
    format: LocaleFormat,
    share: null | number,
    trials: null | number,
): null | string {
    return share === null ? null : format.simulatedShare(share, trials);
}
