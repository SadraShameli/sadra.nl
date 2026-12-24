import { SizingObjective } from '~/lib/prop-calculator/advisor/SizingObjective';
import { ReplayTally } from '~/lib/prop-calculator/replay';
import {
    type ReplaySimInputs,
    type SimOutputs,
    simulate,
} from '~/lib/prop-calculator/simulator';

import { type FundedCandidate } from './FundedCandidate';

export enum FundedSortKey {
    Cycle = 'cycle',
    Monthly = 'monthly',
}

export type FundedSortObjective =
    SizingObjective.CycleCash | SizingObjective.MonthlyNet;

export interface FundedSweepRow {
    candidate: FundedCandidate;
    out: SimOutputs;
    replayTally?: ReplayTally;
}

export const FUNDED_SORT_KEYS: readonly FundedSortKey[] = [
    FundedSortKey.Monthly,
    FundedSortKey.Cycle,
];

export function fundedSortOfObjective(
    objective: FundedSortObjective,
): FundedSortKey {
    switch (objective) {
        case SizingObjective.CycleCash: {
            return FundedSortKey.Cycle;
        }
        case SizingObjective.MonthlyNet: {
            return FundedSortKey.Monthly;
        }
    }
}

export function objectiveOfFundedSort(
    sort: FundedSortKey,
): FundedSortObjective {
    switch (sort) {
        case FundedSortKey.Cycle: {
            return SizingObjective.CycleCash;
        }
        case FundedSortKey.Monthly: {
            return SizingObjective.MonthlyNet;
        }
    }
}

export function runFundedCandidateSweep(
    base: ReplaySimInputs,
    candidates: readonly FundedCandidate[],
    sort: FundedSortKey,
): FundedSweepRow[] {
    return sortFundedResults(
        candidates.map((candidate): FundedSweepRow => {
            const inputs = { ...base, ...candidate.overrides };
            if (base.replay === undefined) {
                return { candidate, out: simulate(inputs) };
            }
            const replayTally = new ReplayTally();
            return {
                candidate,
                out: simulate({ ...inputs, replayTally }),
                replayTally,
            };
        }),
        sort,
    );
}

export function sortFundedResults<
    Row extends {
        out: Pick<SimOutputs, 'expectedMonthlyNet' | 'expectedNet'>;
    },
>(rows: readonly Row[], sort: FundedSortKey): Row[] {
    return rows.toSorted((a, b) => {
        switch (sort) {
            case FundedSortKey.Cycle: {
                return b.out.expectedNet - a.out.expectedNet;
            }
            case FundedSortKey.Monthly: {
                return b.out.expectedMonthlyNet - a.out.expectedMonthlyNet;
            }
        }
    });
}

export function survivorCount(
    out: Pick<SimOutputs, 'fundedSurvivalProbability'>,
    trials: number,
): number {
    return Math.round(out.fundedSurvivalProbability * trials);
}
