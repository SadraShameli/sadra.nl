import { useMemo, useState } from 'react';

import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import { useText } from '~/lib/i18n/useText';
import {
    type Plan,
    type PlanOptIns,
    type SimInputs,
    type SimOutputs,
    withPlanOptIns,
} from '~/lib/prop-calculator';
import { type SizingObjective } from '~/lib/prop-calculator/advisor';

import { type ScreenTime } from './comparisonColumns';
import {
    BatchLossCache,
    type PricedComparisonRow,
    rankComparison,
} from './objectiveRanking';
import { outputAt, runSimulation } from './runSimulation';
import {
    parseAccountsPerSession,
    parsePositiveNumber,
    parseTopLimit,
    type ScreenHourFilters,
} from './ScreenHourFilters';

export interface ComparisonRequest {
    readonly bankrollCents: null | number;
    readonly baseInputs: Omit<SimInputs, 'plan'>;
    readonly isBankrollPending: boolean;
    readonly objective: SizingObjective;
    readonly planOptIns: PlanOptIns;
    readonly screenHourFilters: ScreenHourFilters;
}

export function comparePlans<Candidate extends { readonly plan: Plan }>(
    signal: AbortSignal,
    candidates: readonly Candidate[],
    { baseInputs, planOptIns }: ComparisonRequest,
): Promise<
    (Candidate & { readonly isBest: boolean; readonly out: SimOutputs })[]
> {
    if (candidates.length === 0) return Promise.resolve([]);
    return runSimulation(
        signal,
        'batch',
        candidates.map(({ plan }) =>
            packInputs({
                ...baseInputs,
                plan: withPlanOptIns(plan, planOptIns),
            }),
        ),
        (outputs) => {
            const rows = candidates.map((candidate, index) => ({
                ...candidate,
                out: outputAt(outputs, index),
            }));
            const best = Math.max(
                ...rows.map(({ out }) => out.expectedMonthlyNet),
            );
            return rows.map((row) => ({
                ...row,
                isBest: row.out.expectedMonthlyNet === best,
            }));
        },
    );
}

export function useComparisonView<Row extends PricedComparisonRow>(
    rows: readonly Row[],
    {
        bankrollCents,
        baseInputs: { seed },
        isBankrollPending,
        objective,
        screenHourFilters,
    }: ComparisonRequest,
) {
    const engineText = useText('propEngine');
    const [batchLossCache] = useState(() => new BatchLossCache());
    const hoursPerDay = parsePositiveNumber(screenHourFilters.hoursPerDayInput);
    const accountsPerSession = parseAccountsPerSession(
        screenHourFilters.accountsPerSessionInput,
    );
    const screenTime = useMemo<null | ScreenTime>(
        () =>
            hoursPerDay === null || accountsPerSession === null
                ? null
                : { accountsPerSession, hoursPerDay },
        [accountsPerSession, hoursPerDay],
    );
    const ranked = useMemo(
        () =>
            rankComparison(engineText, rows, {
                bankrollCents,
                batchLoss: (row, bankroll) =>
                    batchLossCache.pricing(row.out, bankroll, seed),
                objective,
            }),
        [bankrollCents, batchLossCache, engineText, objective, rows, seed],
    );
    const topLimit =
        screenTime === null
            ? null
            : parseTopLimit(screenHourFilters.topLimitInput);
    return {
        note: isBankrollPending || bankrollCents === null ? null : ranked.note,
        ranked,
        screenTime,
        shownRows:
            topLimit === null ? ranked.rows : ranked.rows.slice(0, topLimit),
    };
}
