'use client';

import { Target } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';

import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
    DataTableSubject,
} from '~/components/ui/data-table';
import { DataTableColumnsMenuPlace } from '~/components/ui/data-table-columns-menu';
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
    objectiveApplicability,
    RankingSurface,
} from '~/lib/prop-calculator/advisor/actions';
import {
    type BankrollRiskFigures,
    LOSS_RISK_DRAWS,
} from '~/lib/prop-calculator/economics';
import { ToolSectionId } from '~/lib/site/toolSectionIds';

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
    starredRows,
} from './objectiveRanking';
import { riskPercentToDollars } from './riskConversion';
import { runSimulation } from './runSimulation';
import { simInputsCacheKey, SimInputsKeyField } from './simInputsCacheKey';
import {
    chanceColumn,
    netColumn,
    passDaysColumn,
    roiColumn,
    SimOutputColumn,
} from './simOutputColumns';
import { partitionBySizing } from './simulationFailure';
import { SimulationFailureNotice } from './SimulationFailureNotice';
import { ToolSection } from './ToolSection';
import { type ToolsText } from './ToolsText';
import { useDebouncedComputation } from './useDebouncedSimulation';
import { ValueOrMissing } from './ValueOrMissing';

const RISK_LEVELS = [0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 5] as const;
const DEBOUNCE_MS = 500;
const BATCH_LOSS_COLUMN = 'batchLoss';
const STREAK_COLUMN = 'streak';
const HIDDEN_COLUMNS = {
    [BATCH_LOSS_COLUMN]: false,
    [SimOutputColumn.NoPayout]: false,
    [STREAK_COLUMN]: false,
};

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
    plan: Plan;
}

export default function OptimalRiskTable({
    bankroll = null,
    baseInputs,
    currentRiskPercent,
    plan,
}: OptimalRiskTableProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const pagesText = useText('propToolPages');
    const engineText = useText('propEngine');
    const { state } = useCalculatorInputs();
    const { rulebook, rulebookSource } = useBankrollVariant();
    const { effectiveObjective } = objectiveApplicability(
        state.objective,
        RankingSurface.DocumentedRules,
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
        (signal) =>
            runSimulation(signal, 'optimal', {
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
                    }),
                    riskPct,
                })),
            }),
        [],
    );

    const [columnsPlace, setColumnsPlace] = useState<HTMLElement | null>(null);
    const cardReference = useRef<HTMLDivElement>(null);
    const isFirstRun = pending && rows.length === 0;
    const engineOptimumText = (percent: string) =>
        t('optimalRisk.engineOptimum', {
            objective: engineText.t(
                `advisor.objective.label.${effectiveObjective}`,
            ),
            percent,
        });

    const starred = useMemo(
        () =>
            starredRows(rows, effectiveObjective, (row) =>
                riskRowFigures(row.out),
            ),
        [effectiveObjective, rows],
    );
    const bestRow = useMemo(
        () => rows.find((r) => starred.has(r)) ?? null,
        [rows, starred],
    );

    const closestRiskPct = nearestRisk(currentRiskPercent);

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
                        {starred.has(row.original) && (
                            <span className="ml-1">★</span>
                        )}
                    </>
                ),
                header: t('optimalRisk.risk'),
                id: 'risk',
                meta: { isRowHeader: true },
            },
            netColumn<Row>(toolsText, SimOutputColumn.MonthlyNet),
            netColumn<Row>(toolsText, SimOutputColumn.CycleNet),
            ...(plan.isInstantFunded
                ? [chanceColumn<Row>(toolsText, SimOutputColumn.FundedSurvive)]
                : [
                      chanceColumn<Row>(toolsText, SimOutputColumn.EvalPass),
                      chanceColumn<Row>(
                          toolsText,
                          SimOutputColumn.FundedSurvive,
                      ),
                      chanceColumn<Row>(toolsText, SimOutputColumn.Bust),
                      passDaysColumn<Row>(toolsText, () => false),
                  ]),
            roiColumn<Row>(toolsText),
            ...(bankroll === null ? [] : bankrollColumns(toolsText, bankroll)),
            {
                accessorFn: (r) => r.out.maxLosingStreakP95,
                cell: ({ row }) =>
                    format.streak(row.original.out.maxLosingStreakP95),
                header: t('optimalRisk.streak'),
                id: STREAK_COLUMN,
                meta: { kind: DataTableColumnKind.Number },
            },
        ],
        [bankroll, format, plan.isInstantFunded, starred, t, toolsText],
    );

    return (
        <ToolSection
            actions={<DataTableColumnsMenuPlace ref={setColumnsPlace} />}
            description={documentedSizingHeadline(
                toolsText,
                pagesText,
                rulebook,
                rulebookSource,
            )}
            id={ToolSectionId.OptimalRisk}
            info={panelDescription(pagesText, 'optimalRiskSweep')}
            isComputing={pending}
            isPanel
            title={t('optimalRisk.title')}
        >
            <div
                className="app-prop-calculator__optimal-risk flex flex-col gap-4 outline-none"
                ref={cardReference}
                tabIndex={-1}
            >
                <RulebookSourceNotice source={rulebookSource} />
                <CalculatorObjectiveChip
                    surface={RankingSurface.DocumentedRules}
                />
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
                {bestRow === null && !isFirstRun ? null : (
                    <p className="m-0 text-sm font-medium text-ink">
                        {bestRow === null ? (
                            <PendingSentence write={engineOptimumText} />
                        ) : (
                            engineOptimumText(
                                format.exactPercent(bestRow.riskPct / 100),
                            )
                        )}
                    </p>
                )}
            </div>
            <DataTable<Row>
                className="app-prop-calculator__optimal-risk-table"
                columns={columns}
                columnsMenuPlace={columnsPlace}
                data={rows}
                emptyState={
                    <EmptyState
                        description={t('optimalRisk.emptyDescription')}
                        icon={Target}
                        size={EmptyStateSize.Compact}
                        title={t('noDataTitle')}
                    />
                }
                hasBar={false}
                hasColumnsMenu
                initialColumnVisibility={HIDDEN_COLUMNS}
                initialSorting={[{ desc: false, id: 'risk' }]}
                isCurrentRow={(r) => r.riskPct === closestRiskPct}
                isLoading={isFirstRun}
                kind={DataTableKind.Comparison}
                rowId={(r) => String(r.riskPct)}
                searchSubject={DataTableSubject.Risks}
                skeletonRows={levels.accepted.length}
            />
        </ToolSection>
    );
}

function bankrollColumns(
    { format, t }: ToolsText,
    bankroll: Dollars,
): DataTableColumn<Row>[] {
    const budget = { bankroll: format.currency(bankroll) };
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
            header: t('optimalRisk.noPayout', budget),
            id: SimOutputColumn.NoPayout,
            meta: { kind: DataTableColumnKind.Number },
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
            header: t('optimalRisk.batchLoss', budget),
            id: BATCH_LOSS_COLUMN,
            meta: { kind: DataTableColumnKind.Number },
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
        .map((riskPct) => format.exactPercent(riskPct / 100))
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
