import {
    AssumptionKind,
    SizingAssumption,
} from '~/lib/prop-calculator/advisor';

import {
    type AssumptionView,
    type ReadyAdviceViewModel,
} from './adviceViewModel';

const ABOUT_THE_SIMULATION: ReadonlySet<AssumptionView['kind']> = new Set([
    AssumptionKind.CumulativePayoutTriggerPriced,
    AssumptionKind.LadderStepWidened,
    AssumptionKind.LiveTransferHazard,
    AssumptionKind.LiveTransferHazardNotPriced,
    AssumptionKind.LiveTriggersNotChecked,
    AssumptionKind.PercentCandidatesLeftOut,
    AssumptionKind.PositionSizingUnspecified,
    AssumptionKind.RebuyLagAssumed,
]);

const SAID_ELSEWHERE: ReadonlySet<AssumptionView['kind']> = new Set([
    AssumptionKind.ContractCapInstrumentAssumed,
    AssumptionKind.CumulativeQualifyingDaysAssumed,
    AssumptionKind.PendingPayoutDeducted,
    AssumptionKind.SizingRule,
]);

export function simulationAssumptionsOf(
    assumptions: readonly AssumptionView[],
): readonly AssumptionView[] {
    return assumptions.filter(({ kind }) => ABOUT_THE_SIMULATION.has(kind));
}

export function todayAssumptionsOf(
    assumptions: readonly AssumptionView[],
): readonly AssumptionView[] {
    return assumptions.filter(
        ({ kind }) =>
            !ABOUT_THE_SIMULATION.has(kind) && !SAID_ELSEWHERE.has(kind),
    );
}

export function todaySizingNotesOf({
    dailyPlanCard,
    documented,
}: Pick<
    ReadyAdviceViewModel,
    'dailyPlanCard' | 'documented'
>): readonly SizingAssumption[] {
    const hasCeiling =
        dailyPlanCard !== null &&
        (dailyPlanCard.dailyProfitCeiling ?? dailyPlanCard.profitCeiling) !==
            null;
    return (documented?.assumptions ?? []).filter(
        (assumption) =>
            !hasCeiling || assumption !== SizingAssumption.NoProfitCeiling,
    );
}
