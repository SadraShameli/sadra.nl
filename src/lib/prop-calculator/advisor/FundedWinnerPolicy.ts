import {
    type FundedCandidate,
    fundedCandidateKey,
    type FundedCandidateLabel,
} from '~/lib/prop-calculator/optimize';

import {
    type FundedWinnerPolicy,
    FundedWinnerPolicyKind,
} from './EngineOptimum';

const PERCENT_PER_FRACTION = 100;
const PERCENT_SIGNIFICANT_DIGITS = 12;

export function fundedWinnerPolicyOf(
    candidates: readonly FundedCandidate[],
    label: FundedCandidateLabel,
): FundedWinnerPolicy {
    const key = fundedCandidateKey(label);
    const overrides = candidates.find(
        (candidate) => fundedCandidateKey(candidate.label) === key,
    )?.overrides;
    if (overrides === undefined) {
        throw new Error(
            `fundedWinnerPolicyOf: the winning candidate "${key}" is not among the built candidates`,
        );
    }
    const { fundedCushionPercent, fundedDayPolicy, fundedRiskPerTrade } =
        overrides;
    if (fundedRiskPerTrade !== undefined) {
        return {
            dollars: fundedRiskPerTrade,
            kind: FundedWinnerPolicyKind.Flat,
        };
    }
    if (fundedCushionPercent !== undefined) {
        return {
            kind: FundedWinnerPolicyKind.PercentOfCushion,
            percent: Number(
                (fundedCushionPercent * PERCENT_PER_FRACTION).toPrecision(
                    PERCENT_SIGNIFICANT_DIGITS,
                ),
            ),
        };
    }
    return {
        kind: FundedWinnerPolicyKind.Ladder,
        rungs: fundedDayPolicy?.ladder ?? [],
    };
}
